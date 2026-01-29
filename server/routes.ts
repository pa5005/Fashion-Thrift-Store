import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import multer, { FileFilterCallback } from "multer";
import { randomUUID } from "crypto";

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

  return httpServer;
}
