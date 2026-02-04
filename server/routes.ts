import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import multer, { FileFilterCallback } from "multer";
import { randomUUID } from "crypto";
import sharp from "sharp";
import type { OrderStatus, OrderItem, OrderWithItems } from "@shared/schema";
import { openai } from "./replit_integrations/image/client";
import { trackPurchase } from "./meta-conversions";

// Brevo email configuration
const BREVO_API_KEY = process.env.BREVO_API_KEY;
const BREVO_SENDER_EMAIL = "admin@asadst.com";
const BREVO_SENDER_NAME = "ASAD Store";

async function sendBrevoEmail(to: string, subject: string, htmlContent: string) {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "accept": "application/json",
      "api-key": BREVO_API_KEY || "",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: BREVO_SENDER_NAME, email: BREVO_SENDER_EMAIL },
      to: [{ email: to }],
      subject,
      htmlContent,
    }),
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Brevo API error: ${error}`);
  }
  
  return response.json();
}

// Add contact to Brevo list
async function addBrevoContact(email: string, name: string, phone: string, city: string) {
  try {
    // First, create or update the contact
    const createResponse = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": BREVO_API_KEY || "",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        attributes: {
          FIRSTNAME: name,
          SMS: phone,
          CITY: city,
        },
        listIds: [2], // List ID 2 as specified
        updateEnabled: true, // Update if contact already exists
      }),
    });
    
    if (!createResponse.ok) {
      const error = await createResponse.text();
      console.log("Brevo contact response:", error);
      // If contact exists, try to update it
      if (createResponse.status === 400) {
        // Update existing contact's list
        const updateResponse = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`, {
          method: "PUT",
          headers: {
            "accept": "application/json",
            "api-key": BREVO_API_KEY || "",
            "content-type": "application/json",
          },
          body: JSON.stringify({
            attributes: {
              FIRSTNAME: name,
              SMS: phone,
              CITY: city,
            },
            listIds: [2],
          }),
        });
        if (updateResponse.ok) {
          console.log("Brevo contact updated:", email);
          return true;
        }
      }
      return false;
    }
    
    console.log("Brevo contact created:", email);
    return true;
  } catch (error) {
    console.error("Error adding Brevo contact:", error);
    return false;
  }
}

// Status translations and email content
const statusInfo: Record<OrderStatus, { ar: string; en: string; color: string; message: string }> = {
  pending: { ar: "قيد الانتظار", en: "Pending", color: "#f59e0b", message: "طلبك قيد المراجعة وسيتم تأكيده قريباً" },
  confirmed: { ar: "مؤكد", en: "Confirmed", color: "#22c55e", message: "تم تأكيد طلبك وسيتم تجهيزه قريباً" },
  processing: { ar: "قيد التجهيز", en: "Processing", color: "#a855f7", message: "طلبك قيد التجهيز والتحضير للشحن" },
  shipped: { ar: "تم الشحن", en: "Shipped", color: "#3b82f6", message: "طلبك في الطريق إليك! توقع وصوله قريباً" },
  delivered: { ar: "تم التوصيل", en: "Delivered", color: "#10b981", message: "تم توصيل طلبك بنجاح. شكراً لتسوقك معنا!" },
  cancelled: { ar: "ملغي", en: "Cancelled", color: "#ef4444", message: "تم إلغاء طلبك. للاستفسار تواصل معنا" },
};

async function sendOrderStatusEmail(email: string, customerName: string, orderNumber: string, status: OrderStatus) {
  const info = statusInfo[status];
  
  await sendBrevoEmail(
    email,
    `تحديث حالة الطلب ${orderNumber} - ASAD Store`,
    `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; direction: rtl; text-align: right;">
        <h1 style="color: #7c3aed;">أسد ستور - ASAD Store</h1>
        <h2>تحديث حالة الطلب</h2>
        <p>مرحباً ${customerName}،</p>
        <p>تم تحديث حالة طلبك رقم <strong>${orderNumber}</strong></p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="margin: 0 0 10px 0; color: #666;">الحالة الجديدة:</p>
          <span style="font-size: 24px; font-weight: bold; color: ${info.color}; background: white; padding: 10px 20px; border-radius: 20px; display: inline-block;">
            ${info.ar}
          </span>
        </div>
        
        <p style="font-size: 16px; color: #333; background: #faf5ff; padding: 15px; border-radius: 8px; border-right: 4px solid #7c3aed;">
          ${info.message}
        </p>
        
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="color: #999; font-size: 12px; text-align: center;">ASAD Store - أسد ستور</p>
        <p style="color: #999; font-size: 12px; text-align: center;">للاستفسارات: admin@asadst.com</p>
      </div>
    `
  );
}

// Verification codes are now stored in the database (see storage.ts)

// Rate limiting for screenshot uploads (IP-based)
const screenshotRateLimits = new Map<string, { count: number; resetAt: number }>();
const SCREENSHOT_RATE_LIMIT = 3; // Max 3 uploads per hour
const SCREENSHOT_RATE_WINDOW = 60 * 60 * 1000; // 1 hour in milliseconds

async function generateOrderNumber(): Promise<string> {
  const count = await storage.getOrderCount();
  return `BL${1000 + count + 1}`;
}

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

      const normalizedEmail = email.trim().toLowerCase();
      const code = generateVerificationCode();
      const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

      // Save to database (persists across server restarts)
      await storage.saveVerificationCode({
        email: normalizedEmail,
        code,
        orderData: JSON.stringify(orderData),
        expiresAt,
        createdAt: Date.now(),
      });
      console.log("Verification code saved to DB for:", normalizedEmail, "Code:", code);

      await sendBrevoEmail(
        email,
        "رمز تأكيد الطلب - ASAD Store Order Verification",
        `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; direction: rtl; text-align: right;">
            <h1 style="color: #7c3aed;">أسد ستور - ASAD Store</h1>
            <h2>رمز تأكيد الطلب</h2>
            <p>مرحباً ${orderData.name}،</p>
            <p>رمز التأكيد الخاص بك هو:</p>
            <div style="background: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
              <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #7c3aed;">${code}</span>
            </div>
            <p>هذا الرمز صالح لمدة 10 دقائق.</p>
            <p style="color: #666; font-size: 14px;">إذا لم تقم بطلب هذا الرمز، يرجى تجاهل هذا البريد.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="color: #999; font-size: 12px; text-align: center;">ASAD Store - أسد ستور</p>
          </div>
        `
      );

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

      const trimmedEmail = email.trim().toLowerCase();
      const trimmedCode = code.trim();

      // Get from database
      const stored = await storage.getVerificationCode(trimmedEmail);
      
      if (!stored) {
        console.log("No verification code found in DB for email:", trimmedEmail);
        return res.status(400).json({ error: "No verification code found. Please request a new code." });
      }

      if (Date.now() > stored.expiresAt) {
        await storage.deleteVerificationCode(trimmedEmail);
        return res.status(400).json({ error: "Verification code expired. Please request a new code." });
      }

      if (stored.code !== trimmedCode) {
        console.log("Code mismatch - expected:", stored.code, "received:", trimmedCode);
        return res.status(400).json({ error: "Invalid verification code" });
      }

      // Code is valid - save order to storage first
      const orderNumber = await generateOrderNumber();
      const orderData = JSON.parse(stored.orderData);
      
      const newOrder = await storage.createOrder({
        orderNumber,
        customerName: orderData.name,
        customerEmail: trimmedEmail,
        customerPhone: orderData.phone,
        city: orderData.city,
        address: orderData.address,
        notes: orderData.notes,
        items: JSON.stringify(orderData.items as OrderItem[]),
        subtotal: orderData.total - orderData.shippingCost,
        shippingCost: orderData.shippingCost,
        total: orderData.total,
        status: "confirmed",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      
      // Mark products as sold (remove from display)
      const productIds = (orderData.items as OrderItem[]).map((item: OrderItem) => item.id);
      await storage.markProductsSold(productIds);
      
      // Only delete verification code after order is successfully created
      await storage.deleteVerificationCode(trimmedEmail);
      
      // Add customer to Brevo contact list
      try {
        await addBrevoContact(trimmedEmail, orderData.name, orderData.phone, orderData.city);
      } catch (contactError) {
        console.error("Failed to add Brevo contact:", contactError);
        // Don't fail the order if contact creation fails
      }
      
      // Track purchase with Meta Conversions API (server-side)
      try {
        const items = (orderData.items as OrderItem[]).map((item: OrderItem) => ({
          id: item.id.toString(),
          quantity: 1,
        }));
        await trackPurchase(
          orderNumber,
          trimmedEmail,
          orderData.phone,
          orderData.total,
          items,
          { ip: req.ip, headers: { 'user-agent': req.get('user-agent') } }
        );
      } catch (trackError) {
        console.error("Failed to track purchase with Meta:", trackError);
        // Don't fail the order if tracking fails
      }
      
      res.json({ success: true, message: "Order confirmed", orderData: stored.orderData, orderNumber });
    } catch (error) {
      console.error("Error verifying code:", error);
      res.status(500).json({ error: "Failed to verify code" });
    }
  });

  // Fix old orders by adding product images
  app.post("/api/orders/fix-images", async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      const products = await storage.getAllProducts();
      
      let fixedCount = 0;
      
      for (const order of orders) {
        const items = JSON.parse(order.items) as OrderItem[];
        let needsUpdate = false;
        
        const updatedItems = items.map(item => {
          if (!item.image) {
            const product = products.find(p => p.id === item.id);
            if (product) {
              needsUpdate = true;
              return {
                ...item,
                image: product.images?.[0] || product.imageUrl
              };
            }
          }
          return item;
        });
        
        if (needsUpdate) {
          await storage.updateOrderItems(order.id, JSON.stringify(updatedItems));
          fixedCount++;
        }
      }
      
      res.json({ success: true, message: `Fixed ${fixedCount} orders` });
    } catch (error) {
      console.error("Error fixing order images:", error);
      res.status(500).json({ error: "Failed to fix order images" });
    }
  });

// Facebook Product Feed (XML format for Commerce Manager)
  app.get("/feed/facebook.xml", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      const baseUrl = `https://${req.get('host')}`;
      
      // Escape XML special characters
      const escapeXml = (str: string) => {
        return str
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&apos;');
      };
      
      // Category mapping for Facebook
      const getCategoryId = (category: string) => {
        switch (category) {
          case 'men': return '1604'; // Apparel & Accessories > Clothing > Men
          case 'women': return '2271'; // Apparel & Accessories > Clothing > Women
          case 'free': return '166'; // Apparel & Accessories
          default: return '166';
        }
      };
      
      const categoryNames: Record<string, string> = {
        'men': "ملابس رجالية - Men's Clothing",
        'women': "ملابس نسائية - Women's Clothing",
        'free': "منتجات مجانية - Free Items"
      };
      
      let xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>ASAD Store - أسد ستور</title>
<link>${baseUrl}</link>
<description>ثريفت مختارة بعناية - Carefully Selected Thrift</description>
`;
      
      for (const product of products) {
        // Get first image or placeholder
        let images: string[] = [];
        try {
          if (product.images && product.images.trim()) {
            images = JSON.parse(product.images);
          }
        } catch (e) {
          // JSON parse failed, ignore
        }
        // Fallback to imageUrl if no images array
        if (images.length === 0 && product.imageUrl) {
          images = [product.imageUrl];
        }
        const mainImage = images[0] || '';
        
        // Get available sizes
        let sizes: string[] = [];
        try {
          sizes = product.availableSizes ? JSON.parse(product.availableSizes) : [];
        } catch (e) {
          sizes = [];
        }
        
        // Condition based on isNew flag
        const condition = product.isNew ? 'new' : 'used';
        const availability = product.inStock ? 'in stock' : 'out of stock';
        
        // Combine Arabic and English names
        const combinedName = product.nameAr 
          ? `${product.nameAr} | ${product.name}` 
          : product.name;
        const combinedDescription = product.descriptionAr 
          ? `${product.descriptionAr}\n\n${product.description || product.name}` 
          : (product.description || product.name);
        
        xml += `
<item>
  <g:id>${product.id}</g:id>
  <g:title>${escapeXml(combinedName)}</g:title>
  <g:description>${escapeXml(combinedDescription)}</g:description>
  <g:link>${baseUrl}/product/${product.id}</g:link>
  <g:image_link>${escapeXml(mainImage)}</g:image_link>
  <g:brand>${escapeXml(product.brand || 'ASAD Store')}</g:brand>
  <g:condition>${condition}</g:condition>
  <g:availability>${availability}</g:availability>
  <g:price>${product.price.toFixed(2)} JOD</g:price>
  <g:google_product_category>${getCategoryId(product.category)}</g:google_product_category>
  <g:product_type>${escapeXml(categoryNames[product.category] || product.category)}</g:product_type>
  <g:color>${escapeXml(product.color || '')}</g:color>
  ${sizes.length > 0 ? `<g:size>${escapeXml(sizes.join(', '))}</g:size>` : ''}
</item>`;
      }
      
      xml += `
</channel>
</rss>`;
      
      res.set('Content-Type', 'application/xml');
      res.send(xml);
    } catch (error) {
      console.error("Error generating Facebook feed:", error);
      res.status(500).send("Error generating feed");
    }
  });

  app.get("/api/products", async (req, res) => {
    try {
      const { category } = req.query;
      
      if (category && typeof category === "string") {
        const products = await storage.getInStockProductsByCategory(category);
        return res.json(products);
      }
      
      const products = await storage.getInStockProducts();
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

      // Convert image to AVIF format using sharp (optimized for speed)
      const avifBuffer = await sharp(file.buffer)
        .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
        .avif({ quality: 75, effort: 2 })
        .toBuffer();

      const fileName = `products/${randomUUID()}.avif`;

      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: fileName,
        Body: avifBuffer,
        ContentType: "image/avif",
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

  // Screenshot upload for free product codes (public endpoint)
  const screenshotUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
      const ext = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf("."));
      if (ALLOWED_IMAGE_TYPES.includes(file.mimetype) && ALLOWED_EXTENSIONS.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error("Only image files (JPEG, PNG, GIF, WEBP) are allowed"));
      }
    },
  });

  app.post("/api/upload-screenshot", screenshotUpload.single("screenshot"), async (req: Request & { file?: Express.Multer.File }, res) => {
    try {
      // Rate limiting by IP
      const clientIp = req.ip || req.headers["x-forwarded-for"]?.toString() || "unknown";
      const now = Date.now();
      
      const rateLimit = screenshotRateLimits.get(clientIp);
      if (rateLimit) {
        if (now < rateLimit.resetAt) {
          if (rateLimit.count >= SCREENSHOT_RATE_LIMIT) {
            return res.status(429).json({ 
              error: "Too many requests. Please try again later.",
              errorAr: "طلبات كثيرة جداً. حاول مرة أخرى لاحقاً." 
            });
          }
          rateLimit.count++;
        } else {
          // Reset the window
          rateLimit.count = 1;
          rateLimit.resetAt = now + SCREENSHOT_RATE_WINDOW;
        }
      } else {
        screenshotRateLimits.set(clientIp, { count: 1, resetAt: now + SCREENSHOT_RATE_WINDOW });
      }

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
        return res.status(400).json({ error: "No screenshot file provided" });
      }

      const fileExtension = file.originalname.toLowerCase().split(".").pop() || "jpg";
      const fileName = `screenshots/${randomUUID()}.${fileExtension}`;

      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: fileName,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: "public-read",
      });

      await s3Client.send(command);

      const imageUrl = `https://${cdnEndpoint}/${fileName}`;

      // Generate a free code for this user
      const code = generateFreeCode();
      await storage.createFreeCode(code);

      res.json({ 
        imageUrl, 
        code,
        message: "Screenshot uploaded successfully"
      });
    } catch (error) {
      console.error("Error uploading screenshot:", error);
      res.status(500).json({ error: "Failed to upload screenshot" });
    }
  });

  // AI Image Analysis endpoint
  app.post("/api/analyze-image", requireAdmin, async (req, res) => {
    try {
      const { imageUrl } = req.body;
      
      if (!imageUrl) {
        return res.status(400).json({ error: "Image URL is required" });
      }

      // Valid values for validation
      const validCategories = ["men", "women"];
      const validSubCategories = ["pants", "tshirts", "shirts", "jackets", "dresses", "blouses", "skirts", "khaleeji", "accessories"];
      const validConditions = ["excellent", "good", "fair"];
      const colorMap: Record<string, { hex: string; ar: string }> = {
        "black": { hex: "#000000", ar: "أسود" },
        "white": { hex: "#FFFFFF", ar: "أبيض" },
        "navy": { hex: "#1E3A5F", ar: "كحلي" },
        "gray": { hex: "#808080", ar: "رمادي" },
        "grey": { hex: "#808080", ar: "رمادي" },
        "brown": { hex: "#8B4513", ar: "بني" },
        "pink": { hex: "#FF69B4", ar: "وردي" },
        "red": { hex: "#FF0000", ar: "أحمر" },
        "green": { hex: "#00FF00", ar: "أخضر" },
        "blue": { hex: "#0000FF", ar: "أزرق" },
        "yellow": { hex: "#FFFF00", ar: "أصفر" },
      };

      // Convert AVIF image to base64 PNG for OpenAI compatibility
      let processedImageUrl = imageUrl;
      try {
        const imgResponse = await fetch(imageUrl);
        const arrayBuffer = await imgResponse.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const pngBuffer = await sharp(buffer).png().toBuffer();
        const base64 = pngBuffer.toString("base64");
        processedImageUrl = `data:image/png;base64,${base64}`;
      } catch (err) {
        console.error("Error converting image:", err);
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          {
            role: "system",
            content: `You are an expert fashion analyst. Analyze the clothing item in the image and return ONLY a valid JSON object with these exact keys:
{
  "brand": "Brand name if visible, otherwise empty string",
  "color": "Primary color in lowercase English: black, white, navy, gray, brown, pink, red, green, blue, or yellow",
  "category": "men or women",
  "subCategory": "pants, tshirts, shirts, jackets, dresses, blouses, skirts, khaleeji, or accessories",
  "descriptionEn": "Brief description in English (2-3 sentences)",
  "descriptionAr": "Brief description in Arabic (2-3 sentences)",
  "suggestedNameEn": "Catchy product name in English",
  "suggestedNameAr": "Catchy product name in Arabic",
  "condition": "excellent, good, or fair"
}
IMPORTANT: Return ONLY the JSON object. No explanations, no markdown, no extra text.`
          },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: processedImageUrl }
              },
              {
                type: "text",
                text: "Analyze this clothing item. Return ONLY valid JSON."
              }
            ]
          }
        ],
        max_completion_tokens: 600
      });

      const content = response.choices[0]?.message?.content || "{}";
      
      // Robust JSON extraction
      let analysis: Record<string, unknown> = {};
      try {
        // Try to find JSON object in the response
        let jsonStr = content;
        
        // Remove markdown code blocks
        jsonStr = jsonStr.replace(/```json\s*/gi, "").replace(/```\s*/g, "");
        
        // Try to find JSON object boundaries
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          jsonStr = jsonMatch[0];
        }
        
        analysis = JSON.parse(jsonStr.trim());
      } catch (parseError) {
        console.error("Failed to parse AI response:", content);
        // Return partial/empty result instead of error
        analysis = {};
      }

      // Validate and normalize the response
      const validatedAnalysis: Record<string, unknown> = {};
      
      // Brand - just pass through
      if (typeof analysis.brand === "string") {
        validatedAnalysis.brand = analysis.brand;
      }
      
      // Color - normalize and add hex/Arabic
      const colorLower = String(analysis.color || "").toLowerCase();
      if (colorMap[colorLower]) {
        validatedAnalysis.color = colorLower.charAt(0).toUpperCase() + colorLower.slice(1);
        validatedAnalysis.colorHex = colorMap[colorLower].hex;
        validatedAnalysis.colorAr = colorMap[colorLower].ar;
      }
      
      // Category - validate
      const category = String(analysis.category || "").toLowerCase();
      if (validCategories.includes(category)) {
        validatedAnalysis.category = category;
      }
      
      // SubCategory - validate based on category
      const subCategory = String(analysis.subCategory || "").toLowerCase();
      if (validSubCategories.includes(subCategory)) {
        validatedAnalysis.subCategory = subCategory;
      }
      
      // Condition - validate
      const condition = String(analysis.condition || "").toLowerCase();
      if (validConditions.includes(condition)) {
        validatedAnalysis.condition = condition;
      }
      
      // Descriptions and names - pass through if strings
      if (typeof analysis.descriptionEn === "string") {
        validatedAnalysis.descriptionEn = analysis.descriptionEn;
      }
      if (typeof analysis.descriptionAr === "string") {
        validatedAnalysis.descriptionAr = analysis.descriptionAr;
      }
      if (typeof analysis.suggestedNameEn === "string") {
        validatedAnalysis.suggestedNameEn = analysis.suggestedNameEn;
      }
      if (typeof analysis.suggestedNameAr === "string") {
        validatedAnalysis.suggestedNameAr = analysis.suggestedNameAr;
      }

      res.json(validatedAnalysis);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : "";
      console.error("Error analyzing image:", errorMessage, errorStack);
      res.status(500).json({ error: "Failed to analyze image", details: errorMessage });
    }
  });

  // AI Multi-Image Analysis endpoint
  app.post("/api/analyze-images", requireAdmin, async (req, res) => {
    try {
      const { imageUrls } = req.body;
      
      if (!imageUrls || !Array.isArray(imageUrls) || imageUrls.length === 0) {
        return res.status(400).json({ error: "Image URLs array is required" });
      }

      // Valid values for validation
      const validCategories = ["men", "women"];
      const validSubCategories = ["pants", "tshirts", "shirts", "jackets", "dresses", "blouses", "skirts", "khaleeji", "accessories"];
      const validConditions = ["excellent", "good", "fair"];
      const colorMap: Record<string, { hex: string; ar: string }> = {
        "black": { hex: "#000000", ar: "أسود" },
        "white": { hex: "#FFFFFF", ar: "أبيض" },
        "navy": { hex: "#1E3A5F", ar: "كحلي" },
        "gray": { hex: "#808080", ar: "رمادي" },
        "grey": { hex: "#808080", ar: "رمادي" },
        "brown": { hex: "#8B4513", ar: "بني" },
        "beige": { hex: "#F5DEB3", ar: "بيج" },
        "tan": { hex: "#DEB887", ar: "بني رملي" },
        "cream": { hex: "#FFE4C4", ar: "كريمي" },
        "pink": { hex: "#FF69B4", ar: "وردي" },
        "red": { hex: "#FF0000", ar: "أحمر" },
        "burgundy": { hex: "#8B0000", ar: "خمري" },
        "maroon": { hex: "#800000", ar: "كستنائي" },
        "green": { hex: "#008000", ar: "أخضر" },
        "olive": { hex: "#BDB76B", ar: "زيتوني" },
        "teal": { hex: "#008080", ar: "تيل" },
        "blue": { hex: "#0000FF", ar: "أزرق" },
        "light blue": { hex: "#87CEEB", ar: "أزرق فاتح" },
        "dark blue": { hex: "#00008B", ar: "أزرق داكن" },
        "purple": { hex: "#800080", ar: "بنفسجي" },
        "lavender": { hex: "#E6E6FA", ar: "لافندر" },
        "orange": { hex: "#FFA500", ar: "برتقالي" },
        "yellow": { hex: "#FFFF00", ar: "أصفر" },
        "gold": { hex: "#FFD700", ar: "ذهبي" },
        "silver": { hex: "#C0C0C0", ar: "فضي" },
        "khaki": { hex: "#F0E68C", ar: "كاكي" },
        "multicolor": { hex: "#MULTI", ar: "متعدد الألوان" },
      };

      // Process all images in parallel for speed (resize + convert to JPEG)
      const imagePromises = imageUrls.map(async (url) => {
        try {
          console.log("Processing image:", url);
          const fetchResponse = await fetch(url);
          if (!fetchResponse.ok) {
            console.error("Failed to fetch image:", url, fetchResponse.status);
            return null;
          }
          const arrayBuffer = await fetchResponse.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          
          // Resize smaller and convert to JPEG for faster AI processing
          const jpegBuffer = await sharp(buffer)
            .resize(800, 800, { fit: "inside", withoutEnlargement: true })
            .jpeg({ quality: 70 })
            .toBuffer();
          const base64 = jpegBuffer.toString("base64");
          
          console.log("Successfully converted image to base64 JPEG");
          return {
            type: "image_url" as const,
            image_url: { url: `data:image/jpeg;base64,${base64}` }
          };
        } catch (err) {
          console.error("Error converting image:", url, err);
          return null;
        }
      });
      
      const results = await Promise.all(imagePromises);
      const imageContent = results.filter((r): r is { type: "image_url"; image_url: { url: string } } => r !== null);
      
      if (imageContent.length === 0) {
        return res.status(400).json({ error: "Failed to process any images" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          {
            role: "system",
            content: `You are an expert fashion analyst for a thrift store. Analyze ALL the clothing images provided (they are the same product from different angles). 
Look at every image carefully and return ONLY a valid JSON object with these exact keys:
{
  "brand": "Brand name if visible in ANY image, otherwise empty string",
  "color": "Choose the SINGLE most dominant/primary color. Must be ONE of: black, white, navy, gray, brown, beige, tan, cream, pink, red, burgundy, maroon, green, olive, teal, blue, light blue, dark blue, purple, lavender, orange, yellow, gold, silver, khaki. Use 'multicolor' ONLY if the item has 3+ distinct colors with no single dominant color",
  "category": "men or women (based on the style of the clothing)",
  "subCategory": "Choose ONE: pants, tshirts, shirts, jackets, dresses, blouses, skirts, khaleeji, or accessories. For women: shirts = button-up/formal shirts with collar, blouses = casual/loose tops without collar",
  "size": "IMPORTANT: Size format depends on clothing type. 
    FOR PANTS/JEANS/TROUSERS: READ THE SIZE LABEL CAREFULLY! Look for waist x length format. Common formats are:
      - '34X29' or '34x29' -> Return 'W34 L29'
      - 'W33 L32' or 'W33/L32' -> Return 'W33 L32'
      - '32/30' or '32-30' -> Return 'W32 L30'
      - Just a waist number like '34' or 'W34' -> Return 'W34'
    ALWAYS return pants sizes in format 'W## L##' or 'W##' if length not visible.
    FOR ALL OTHER ITEMS (shirts, jackets, dresses, etc.): Convert to LETTER SIZE only using this conversion: UK 4-6/US 0-2/EU 32-34 = XS, UK 8/US 4/EU 36 = S, UK 10-12/US 6-8/EU 38-40 = M, UK 14/US 10/EU 42 = L, UK 16/US 12/EU 44 = XL, UK 18/US 14/EU 46 = XXL, UK 20+/US 16+/EU 48+ = 3XL or 4XL. Return one of: XS, S, M, L, XL, XXL, 3XL, 4XL. If unclear, return empty string",
  "price": "Number between 1-10 (thrift store price in JOD)",
  "originalPrice": "Number between 15-40 (original retail price, must be higher than price)",
  "descriptionEn": "Detailed description in English (3-4 sentences)",
  "descriptionAr": "Detailed description in Arabic (3-4 sentences)",
  "suggestedNameEn": "Catchy product name in English",
  "suggestedNameAr": "Catchy product name in Arabic",
  "condition": "excellent, good, or fair (based on visible wear)"
}
CRITICAL: 
- Look at size labels in EVERY image - they are usually on the collar, inside seam, or back of item
- FOR PANTS: Look for size labels like '34X29', 'W33 L32', '32/30'. Return in format 'W## L##' (e.g., 'W34 L29')
- Read BOTH waist AND length numbers from pants labels when visible
- FOR OTHER CLOTHES: Return letter size (XS, S, M, L, XL, XXL, 3XL, 4XL)
- Choose the SINGLE most dominant color, not multicolor unless truly mixed
- Return ONLY valid JSON. No explanations, no markdown.`
          },
          {
            role: "user",
            content: [
              ...imageContent,
              {
                type: "text",
                text: `Analyze these ${imageUrls.length} images of the same clothing item from different angles. Return ONLY valid JSON.`
              }
            ]
          }
        ],
        max_completion_tokens: 800
      });

      const content = response.choices[0]?.message?.content || "{}";
      
      // Robust JSON extraction
      let analysis: Record<string, unknown> = {};
      try {
        let jsonStr = content;
        jsonStr = jsonStr.replace(/```json\s*/gi, "").replace(/```\s*/g, "");
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          jsonStr = jsonMatch[0];
        }
        analysis = JSON.parse(jsonStr.trim());
      } catch (parseError) {
        console.error("Failed to parse AI response:", content);
        analysis = {};
      }

      // Validate and normalize the response
      const validatedAnalysis: Record<string, unknown> = {};
      
      if (typeof analysis.brand === "string") {
        validatedAnalysis.brand = analysis.brand;
      }
      
      const colorLower = String(analysis.color || "").toLowerCase();
      if (colorMap[colorLower]) {
        validatedAnalysis.colorHex = colorMap[colorLower].hex;
        validatedAnalysis.colorAr = colorMap[colorLower].ar;
      }
      
      const category = String(analysis.category || "").toLowerCase();
      if (validCategories.includes(category)) {
        validatedAnalysis.category = category;
      }
      
      const subCategory = String(analysis.subCategory || "").toLowerCase();
      if (validSubCategories.includes(subCategory)) {
        validatedAnalysis.subCategory = subCategory;
      }
      
      const condition = String(analysis.condition || "").toLowerCase();
      if (validConditions.includes(condition)) {
        validatedAnalysis.condition = condition;
      }
      
      if (typeof analysis.descriptionEn === "string") {
        validatedAnalysis.descriptionEn = analysis.descriptionEn;
      }
      if (typeof analysis.descriptionAr === "string") {
        validatedAnalysis.descriptionAr = analysis.descriptionAr;
      }
      if (typeof analysis.suggestedNameEn === "string") {
        validatedAnalysis.suggestedNameEn = analysis.suggestedNameEn;
      }
      if (typeof analysis.suggestedNameAr === "string") {
        validatedAnalysis.suggestedNameAr = analysis.suggestedNameAr;
      }
      
      // Validate size against allowed values (letter sizes only)
      const validSizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];
      const sizeInput = analysis.size as string | undefined;
      if (typeof sizeInput === "string" && sizeInput.trim() !== "") {
        const sizeValue = sizeInput.trim().toUpperCase();
        // Check for exact match or close match
        const matchedSize = validSizes.find(s => s.toUpperCase() === sizeValue || s === sizeInput.trim());
        if (matchedSize) {
          validatedAnalysis.size = matchedSize;
        }
      }
      
      // Pass through price (1-10 JOD range)
      if (analysis.price) {
        const price = typeof analysis.price === "number" ? analysis.price : parseInt(String(analysis.price));
        if (!isNaN(price) && price >= 1 && price <= 10) {
          validatedAnalysis.price = price;
        }
      }
      
      // Pass through original price (higher than sale price)
      if (analysis.originalPrice) {
        const originalPrice = typeof analysis.originalPrice === "number" ? analysis.originalPrice : parseInt(String(analysis.originalPrice));
        if (!isNaN(originalPrice) && originalPrice > 10) {
          validatedAnalysis.originalPrice = originalPrice;
        }
      }

      console.log("AI Analysis result:", JSON.stringify(validatedAnalysis));
      res.json(validatedAnalysis);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : "";
      console.error("Error analyzing images:", errorMessage, errorStack);
      res.status(500).json({ error: "Failed to analyze images", details: errorMessage });
    }
  });

  // Verify free product code (public endpoint) - just validates, doesn't mark as used
  app.post("/api/verify-free-code", async (req, res) => {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ valid: false, error: "Code is required" });
    }
    
    const upperCode = code.toUpperCase().trim();
    const freeCode = await storage.getFreeCode(upperCode);
    
    if (freeCode && !freeCode.used) {
      // Just validate - don't mark as used yet
      return res.json({ valid: true, code: upperCode });
    }
    
    return res.json({ valid: false });
  });

  // Mark free code as used when order is completed
  app.post("/api/use-free-code", async (req, res) => {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ success: false, error: "Code is required" });
    }
    
    const upperCode = code.toUpperCase().trim();
    const freeCode = await storage.getFreeCode(upperCode);
    
    if (freeCode && !freeCode.used) {
      await storage.markFreeCodeUsed(upperCode);
      return res.json({ success: true });
    }
    
    return res.json({ success: false, error: "Code already used or invalid" });
  });

  // Admin: Generate new free code
  app.post("/api/admin/free-codes", requireAdmin, async (req, res) => {
    const code = generateFreeCode();
    const freeCode = await storage.createFreeCode(code);
    res.json(freeCode);
  });

  // Admin: Generate batch of free codes (50 at once)
  app.post("/api/admin/free-codes/batch", requireAdmin, async (req, res) => {
    const count = req.body.count || 50;
    const newCodes = [];
    const existingCodes = await storage.getAllFreeCodes();
    const existingSet = new Set(existingCodes.map(c => c.code));
    
    for (let i = 0; i < count; i++) {
      let code = generateFreeCode();
      // Ensure unique code
      while (existingSet.has(code)) {
        code = generateFreeCode();
      }
      existingSet.add(code);
      const freeCode = await storage.createFreeCode(code);
      newCodes.push(freeCode);
    }
    
    res.json({ count: newCodes.length, codes: newCodes });
  });

  // Admin: List all free codes
  app.get("/api/admin/free-codes", requireAdmin, async (req, res) => {
    const codes = await storage.getAllFreeCodes();
    res.json(codes);
  });

  // Admin: Delete a free code
  app.delete("/api/admin/free-codes/:code", requireAdmin, async (req, res) => {
    const code = req.params.code as string;
    const deleted = await storage.deleteFreeCode(code);
    if (deleted) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Code not found" });
    }
  });

  // Admin: Get all orders
  app.get("/api/admin/orders", requireAdmin, async (req, res) => {
    const allOrders = await storage.getAllOrders();
    // Parse items JSON for each order
    const ordersWithItems: OrderWithItems[] = allOrders.map(order => ({
      ...order,
      items: JSON.parse(order.items) as OrderItem[]
    }));
    res.json(ordersWithItems);
  });

  // Admin: Get order by ID
  app.get("/api/admin/orders/:id", requireAdmin, async (req, res) => {
    const orderId = req.params.id as string;
    const order = await storage.getOrder(orderId);
    if (order) {
      const orderWithItems: OrderWithItems = {
        ...order,
        items: JSON.parse(order.items) as OrderItem[]
      };
      res.json(orderWithItems);
    } else {
      res.status(404).json({ error: "Order not found" });
    }
  });

  // Admin: Update order status
  app.patch("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
    const orderId = req.params.id as string;
    const { status } = req.body;
    const validStatuses: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    
    // Get current order to check previous status
    const currentOrder = await storage.getOrder(orderId);
    if (!currentOrder) {
      return res.status(404).json({ error: "Order not found" });
    }
    
    const previousStatus = currentOrder.status;
    const order = await storage.updateOrderStatus(orderId, status);
    
    if (order) {
      const parsedItems = JSON.parse(order.items) as OrderItem[];
      const productIds = parsedItems.map(item => item.id);
      
      // Mark products as sold when status changes to confirmed
      if (status === "confirmed" && previousStatus !== "confirmed") {
        await storage.markProductsSold(productIds);
      }
      
      // Restore products when order is cancelled (make them available again)
      if (status === "cancelled" && previousStatus !== "cancelled") {
        for (const id of productIds) {
          await storage.updateProduct(id, { inStock: true });
        }
      }
      
      // Send email notification if status changed
      if (previousStatus !== status) {
        try {
          await sendOrderStatusEmail(order.customerEmail, order.customerName, order.orderNumber, status as OrderStatus);
          console.log(`Status email sent to ${order.customerEmail} for order ${order.orderNumber}: ${status}`);
        } catch (emailError) {
          console.error("Failed to send status email:", emailError);
          // Don't fail the request if email fails
        }
      }
      
      const orderWithItems: OrderWithItems = {
        ...order,
        items: parsedItems
      };
      res.json(orderWithItems);
    } else {
      res.status(404).json({ error: "Order not found" });
    }
  });

  // Admin: Delete order (soft delete by setting status to cancelled)
  app.delete("/api/admin/orders/:id", requireAdmin, async (req, res) => {
    const orderId = req.params.id as string;
    const order = await storage.getOrder(orderId);
    if (order) {
      await storage.updateOrderStatus(orderId, "cancelled");
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Order not found" });
    }
  });

  // Admin: Get sales statistics
  app.get("/api/admin/sales/stats", requireAdmin, async (req, res) => {
    const dbOrders = await storage.getAllOrders();
    // Parse items for each order
    const allOrders: OrderWithItems[] = dbOrders.map(order => ({
      ...order,
      items: JSON.parse(order.items) as OrderItem[]
    }));
    
    const now = Date.now();
    const todayStart = new Date().setHours(0, 0, 0, 0);
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000;
    
    const completedStatuses: OrderStatus[] = ["confirmed", "processing", "shipped", "delivered"];
    const completedOrders = allOrders.filter(o => completedStatuses.includes(o.status as OrderStatus));
    
    const todayOrders = completedOrders.filter(o => o.createdAt >= todayStart);
    const weekOrders = completedOrders.filter(o => o.createdAt >= weekAgo);
    const monthOrders = completedOrders.filter(o => o.createdAt >= monthAgo);
    
    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const weekRevenue = weekOrders.reduce((sum, o) => sum + o.total, 0);
    const monthRevenue = monthOrders.reduce((sum, o) => sum + o.total, 0);
    
    // Count by status
    const statusCounts = {
      pending: allOrders.filter(o => o.status === "pending").length,
      confirmed: allOrders.filter(o => o.status === "confirmed").length,
      processing: allOrders.filter(o => o.status === "processing").length,
      shipped: allOrders.filter(o => o.status === "shipped").length,
      delivered: allOrders.filter(o => o.status === "delivered").length,
      cancelled: allOrders.filter(o => o.status === "cancelled").length,
    };
    
    // Daily sales for last 7 days
    const dailySales: { date: string; orders: number; revenue: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date();
      dayStart.setDate(dayStart.getDate() - i);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      
      const dayOrders = completedOrders.filter(o => 
        o.createdAt >= dayStart.getTime() && o.createdAt < dayEnd.getTime()
      );
      
      dailySales.push({
        date: dayStart.toISOString().split('T')[0],
        orders: dayOrders.length,
        revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
      });
    }
    
    // Top selling products
    const productSales = new Map<string, { name: string; nameAr: string; count: number; revenue: number }>();
    completedOrders.forEach(order => {
      order.items.forEach((item: OrderItem) => {
        const existing = productSales.get(item.id) || { name: item.name, nameAr: item.nameAr, count: 0, revenue: 0 };
        existing.count++;
        existing.revenue += item.price;
        productSales.set(item.id, existing);
      });
    });
    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    // Top cities
    const cityCounts = new Map<string, number>();
    completedOrders.forEach(order => {
      cityCounts.set(order.city, (cityCounts.get(order.city) || 0) + 1);
    });
    const topCities = Array.from(cityCounts.entries())
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    res.json({
      totalOrders: allOrders.length,
      completedOrders: completedOrders.length,
      cancelledOrders: statusCounts.cancelled,
      totalRevenue,
      todayRevenue,
      weekRevenue,
      monthRevenue,
      todayOrdersCount: todayOrders.length,
      weekOrdersCount: weekOrders.length,
      monthOrdersCount: monthOrders.length,
      averageOrderValue: completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0,
      statusCounts,
      dailySales,
      topProducts,
      topCities,
    });
  });

  return httpServer;
}
