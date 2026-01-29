import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean } from "drizzle-orm/pg-core";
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
export type SubCategory = "pants" | "tshirts" | "shirts" | "jackets" | "dresses" | "skirts" | "blouses" | "accessories";

export type ForGender = "men" | "women";

export interface Product {
  id: string;
  name: string;
  nameAr: string;
  brand?: string;
  description: string;
  descriptionAr: string;
  price: number;
  originalPrice?: number;
  category: Category;
  subCategory: SubCategory;
  forGender?: ForGender;
  size: string;
  color: string;
  colorAr: string;
  imageUrl: string;
  inStock: boolean;
  condition: "excellent" | "good" | "fair";
}

export interface InsertProduct {
  name: string;
  nameAr: string;
  brand?: string;
  description: string;
  descriptionAr: string;
  price: number;
  originalPrice?: number;
  category: Category;
  subCategory: SubCategory;
  forGender?: ForGender;
  size: string;
  color: string;
  colorAr: string;
  imageUrl: string;
  inStock: boolean;
  condition: "excellent" | "good" | "fair";
}

export const insertProductSchema = z.object({
  name: z.string().min(1),
  nameAr: z.string().min(1),
  brand: z.string().optional(),
  description: z.string().min(1),
  descriptionAr: z.string().min(1),
  price: z.number().min(0),
  originalPrice: z.number().optional(),
  category: z.enum(["men", "women", "free"]),
  subCategory: z.enum(["pants", "tshirts", "shirts", "jackets", "dresses", "skirts", "blouses", "accessories"]),
  forGender: z.enum(["men", "women"]).optional(),
  size: z.string().min(1),
  color: z.string().min(1),
  colorAr: z.string().min(1),
  imageUrl: z.string().url(),
  inStock: z.boolean(),
  condition: z.enum(["excellent", "good", "fair"]),
});

// Order types
export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  id: string;
  name: string;
  nameAr: string;
  price: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  createdAt: number;
  updatedAt: number;
}
