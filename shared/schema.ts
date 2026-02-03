import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, real, bigint } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type Category = "men" | "women" | "free";
export type SubCategory = "pants" | "tshirts" | "shirts" | "jackets" | "dresses" | "skirts" | "blouses" | "khaleeji" | "accessories";

export type ForGender = "men" | "women";

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  brand: text("brand"),
  description: text("description").notNull(),
  descriptionAr: text("description_ar").notNull(),
  price: real("price").notNull().default(0),
  originalPrice: real("original_price"),
  category: text("category").notNull(),
  subCategory: text("sub_category").notNull(),
  forGender: text("for_gender"),
  size: text("size").notNull(),
  color: text("color").notNull(),
  colorAr: text("color_ar").notNull(),
  availableSizes: text("available_sizes"), // JSON array of available sizes
  availableColors: text("available_colors"), // JSON array of available colors [{hex, ar, en}]
  isNew: boolean("is_new").notNull().default(false), // true = new, false = used
  imageUrl: text("image_url").notNull(),
  images: text("images"), // JSON array of additional image URLs
  inStock: boolean("in_stock").notNull().default(true),
  condition: text("condition").notNull().default("good"),
  createdAt: bigint("created_at", { mode: "number" }).notNull().default(sql`EXTRACT(EPOCH FROM NOW()) * 1000`),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
});

// Free codes table
export const freeCodes = pgTable("free_codes", {
  code: varchar("code").primaryKey(),
  createdAt: integer("created_at").notNull(),
  used: boolean("used").notNull().default(false),
});

export type FreeCode = typeof freeCodes.$inferSelect;
export type InsertFreeCode = typeof freeCodes.$inferInsert;

// Order types
export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  id: string;
  name: string;
  nameAr: string;
  price: number;
  image?: string; // Product image URL for order history
}

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: varchar("order_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull(),
  notes: text("notes"),
  items: text("items").notNull(), // JSON string of OrderItem[]
  subtotal: real("subtotal").notNull(),
  shippingCost: real("shipping_cost").notNull(),
  total: real("total").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

// Helper interface for Order with parsed items
export interface OrderWithItems extends Omit<Order, 'items'> {
  items: OrderItem[];
}

// Verification codes table (for email verification during checkout)
export const verificationCodes = pgTable("verification_codes", {
  email: varchar("email").primaryKey(),
  code: varchar("code").notNull(),
  orderData: text("order_data").notNull(), // JSON string of order data
  expiresAt: bigint("expires_at", { mode: "number" }).notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

export type VerificationCode = typeof verificationCodes.$inferSelect;
export type InsertVerificationCode = typeof verificationCodes.$inferInsert;
