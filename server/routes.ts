import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import multer, { FileFilterCallback } from "multer";
import { randomUUID } from "crypto";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

// Store verification codes temporarily (in production, use Redis or database)
const verificationCodes = new Map<string, { code: string; expires: number; orderData: any }>();

// Store free product codes (admin generates these for customers)
const freeCodes = new Map<string, { code: string; createdAt: number; used: boolean }>();

function generateFreeCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const s3Client = new S3Client({
  endpoint: `https://${process.env.DO_SPACES_ENDPOINT}`,
  region: "nyc3",
  credentials: {
    accessKeyId: process.env.DO_SPACES_KEY || "",
    secretAccessKey: process.env.DO_SPACES_SECRET || "",
  },
  forcePathStyle: false,
});

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const ext = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf("."));
    if (ALLOWED_IMAGE_TYPES.includes(file.mimetype) && ALLOWED_EXTENSIONS.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files (JPEG, PNG, GIF, WEBP) are allowed"));
    }
  },
});

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Yazana12@@";

interface SessionData {
  isAdmin?: boolean;
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = (req as any).session as SessionData;
  if (session?.isAdmin) {
    next();
  } else {
    res.status(401).json({ error: "Unauthorized" });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    const session = (req as any).session as SessionData;
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      (req as any).session.isAdmin = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.post("/api/admin/logout", (req, res) => {
    const session = (req as any).session;
    if (session && session.destroy) {
      session.destroy((err: Error | null) => {
        if (err) {
          res.status(500).json({ error: "Failed to logout" });
        } else {
          res.json({ success: true });
        }
      });
    } else {
      res.json({ success: true });
    }
  });

  app.get("/api/admin/session", (req, res) => {
    const session = (req as any).session as SessionData;
    res.json({ isAdmin: !!session?.isAdmin });
  });

  // Send verification code to email
  app.post("/api/orders/send-code", async (req, res) => {
    try {
      const { email, orderData } = req.body;
      
      if (!email || !orderData) {
        return res.status(400).json({ error: "Email and order data required" });
      }

      const code = generateVerificationCode();
      const expires = Date.now() + 10 * 60 * 1000; // 10 minutes

      verificationCodes.set(email, { code, expires, orderData });

      await resend.emails.send({
        from: "Bale Store <onboarding@resend.dev>",
        to: email,
        subject: "رمز تأكيد الطلب - Bale Store Order Verification",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; direction: rtl; text-align: right;">
            <h1 style="color: #7c3aed;">بالة ستور - Bale Store</h1>
            <h2>رمز تأكيد الطلب</h2>
            <p>مرحباً ${orderData.name}،</p>
            <p>رمز التأكيد الخاص بك هو:</p>
            <div style="background: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
              <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #7c3aed;">${code}</span>
            </div>
            <p>هذا الرمز صالح لمدة 10 دقائق.</p>
            <p style="color: #666; font-size: 14px;">إذا لم تقم بطلب هذا الرمز، يرجى تجاهل هذا البريد.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="color: #999; font-size: 12px; text-align: center;">Bale Store - بالة ستور</p>
          </div>
        `,
      });

      res.json({ success: true, message: "Verification code sent" });
    } catch (error) {
      console.error("Error sending verification code:", error);
      res.status(500).json({ error: "Failed to send verification code" });
    }
  });

  // Verify code and complete order
  app.post("/api/orders/verify-code", async (req, res) => {
    try {
      const { email, code } = req.body;
      
      if (!email || !code) {
        return res.status(400).json({ error: "Email and code required" });
      }

      const stored = verificationCodes.get(email);
      
      if (!stored) {
        return res.status(400).json({ error: "No verification code found" });
      }

      if (Date.now() > stored.expires) {
        verificationCodes.delete(email);
        return res.status(400).json({ error: "Verification code expired" });
      }

      if (stored.code !== code) {
        return res.status(400).json({ error: "Invalid verification code" });
      }

      // Code is valid - complete the order
      verificationCodes.delete(email);
      
      // Here you would save the order to the database
      // For now, just return success
      res.json({ success: true, message: "Order confirmed", orderData: stored.orderData });
    } catch (error) {
      console.error("Error verifying code:", error);
      res.status(500).json({ error: "Failed to verify code" });
    }
  });

  app.get("/api/products", async (req, res) => {
    try {
      const { category } = req.query;
      
      if (category && typeof category === "string") {
        const products = await storage.getProductsByCategory(category);
        return res.json(products);
      }
      
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const product = await storage.getProductById(id);
      
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  app.post("/api/products", requireAdmin, async (req, res) => {
    try {
      const productData = { ...req.body };
      if (productData.price === 0 || productData.category === "free") {
        productData.category = "free";
        productData.price = 0;
      }
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  app.put("/api/products/:id", requireAdmin, async (req, res) => {
    try {
      const id = req.params.id as string;
      const productData = { ...req.body };
      if (productData.price === 0 || productData.category === "free") {
        productData.category = "free";
        productData.price = 0;
      }
      const product = await storage.updateProduct(id, productData);
      
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", requireAdmin, async (req, res) => {
    try {
      const id = req.params.id as string;
      const deleted = await storage.deleteProduct(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  app.post("/api/upload", requireAdmin, upload.single("image"), async (req: Request & { file?: Express.Multer.File }, res) => {
    try {
      const bucket = process.env.DO_SPACES_BUCKET;
      const cdnEndpoint = process.env.DO_SPACES_CDN_ENDPOINT;
      const spacesKey = process.env.DO_SPACES_KEY;
      const spacesSecret = process.env.DO_SPACES_SECRET;

      if (!bucket || !cdnEndpoint || !spacesKey || !spacesSecret) {
        console.error("Missing DigitalOcean Spaces configuration");
        return res.status(500).json({ error: "Image upload not configured" });
      }

      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      const fileExtension = file.originalname.toLowerCase().split(".").pop() || "jpg";
      const fileName = `products/${randomUUID()}.${fileExtension}`;

      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: fileName,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: "public-read",
      });

      await s3Client.send(command);

      const imageUrl = `https://${cdnEndpoint}/${fileName}`;

      res.json({ url: imageUrl });
    } catch (error) {
      console.error("Error uploading image:", error);
      res.status(500).json({ error: "Failed to upload image" });
    }
  });

  // Verify free product code (public endpoint) - just validates, doesn't mark as used
  app.post("/api/verify-free-code", (req, res) => {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ valid: false, error: "Code is required" });
    }
    
    const upperCode = code.toUpperCase().trim();
    const freeCode = freeCodes.get(upperCode);
    
    if (freeCode && !freeCode.used) {
      // Just validate - don't mark as used yet
      return res.json({ valid: true, code: upperCode });
    }
    
    return res.json({ valid: false });
  });

  // Mark free code as used when order is completed
  app.post("/api/use-free-code", (req, res) => {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ success: false, error: "Code is required" });
    }
    
    const upperCode = code.toUpperCase().trim();
    const freeCode = freeCodes.get(upperCode);
    
    if (freeCode && !freeCode.used) {
      freeCodes.set(upperCode, { ...freeCode, used: true });
      return res.json({ success: true });
    }
    
    return res.json({ success: false, error: "Code already used or invalid" });
  });

  // Admin: Generate new free code
  app.post("/api/admin/free-codes", requireAdmin, (req, res) => {
    const code = generateFreeCode();
    freeCodes.set(code, { code, createdAt: Date.now(), used: false });
    res.json({ code, createdAt: Date.now(), used: false });
  });

  // Admin: Generate batch of free codes (50 at once)
  app.post("/api/admin/free-codes/batch", requireAdmin, (req, res) => {
    const count = req.body.count || 50;
    const newCodes = [];
    
    for (let i = 0; i < count; i++) {
      let code = generateFreeCode();
      // Ensure unique code
      while (freeCodes.has(code)) {
        code = generateFreeCode();
      }
      const codeData = { code, createdAt: Date.now(), used: false };
      freeCodes.set(code, codeData);
      newCodes.push(codeData);
    }
    
    res.json({ count: newCodes.length, codes: newCodes });
  });

  // Admin: List all free codes
  app.get("/api/admin/free-codes", requireAdmin, (req, res) => {
    const codes = Array.from(freeCodes.values()).sort((a, b) => b.createdAt - a.createdAt);
    res.json(codes);
  });

  // Admin: Delete a free code
  app.delete("/api/admin/free-codes/:code", requireAdmin, (req, res) => {
    const code = req.params.code as string;
    if (freeCodes.has(code)) {
      freeCodes.delete(code);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Code not found" });
    }
  });

  return httpServer;
}
