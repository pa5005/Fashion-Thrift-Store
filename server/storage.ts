import { 
  type User, type InsertUser, 
  type Product, type InsertProduct, 
  type FreeCode, type InsertFreeCode,
  type Order, type InsertOrder,
  type VerificationCode, type InsertVerificationCode,
  users, products, freeCodes, orders, verificationCodes 
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, lt, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllProducts(): Promise<Product[]>;
  getInStockProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product | undefined>;
  getProductsByCategory(category: string): Promise<Product[]>;
  getInStockProductsByCategory(category: string): Promise<Product[]>;
  markProductsSold(productIds: string[]): Promise<void>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<Product>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  // Free codes
  getFreeCode(code: string): Promise<FreeCode | undefined>;
  getAllFreeCodes(): Promise<FreeCode[]>;
  createFreeCode(code: string): Promise<FreeCode>;
  markFreeCodeUsed(code: string): Promise<FreeCode | undefined>;
  deleteFreeCode(code: string): Promise<boolean>;
  // Orders
  getOrder(id: string): Promise<Order | undefined>;
  getOrderByNumber(orderNumber: string): Promise<Order | undefined>;
  getAllOrders(): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  updateOrderItems(id: string, items: string): Promise<Order | undefined>;
  getOrderCount(): Promise<number>;
  // Verification codes
  getVerificationCode(email: string): Promise<VerificationCode | undefined>;
  saveVerificationCode(data: InsertVerificationCode): Promise<VerificationCode>;
  deleteVerificationCode(email: string): Promise<boolean>;
  cleanupExpiredCodes(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllProducts(): Promise<Product[]> {
    return db.select().from(products);
  }

  async getInStockProducts(): Promise<Product[]> {
    return db.select().from(products).where(eq(products.inStock, true));
  }

  async getProductById(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return db.select().from(products).where(eq(products.category, category));
  }

  async getInStockProductsByCategory(category: string): Promise<Product[]> {
    return db.select().from(products).where(
      and(eq(products.category, category), eq(products.inStock, true))
    );
  }

  async markProductsSold(productIds: string[]): Promise<void> {
    for (const id of productIds) {
      await db.update(products).set({ inStock: false }).where(eq(products.id, id));
    }
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(insertProduct).returning();
    return product;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const [product] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }

  // Free codes methods
  async getFreeCode(code: string): Promise<FreeCode | undefined> {
    const [freeCode] = await db.select().from(freeCodes).where(eq(freeCodes.code, code));
    return freeCode;
  }

  async getAllFreeCodes(): Promise<FreeCode[]> {
    return db.select().from(freeCodes).orderBy(desc(freeCodes.createdAt));
  }

  async createFreeCode(code: string): Promise<FreeCode> {
    const [freeCode] = await db.insert(freeCodes).values({
      code,
      createdAt: Date.now(),
      used: false,
    }).returning();
    return freeCode;
  }

  async markFreeCodeUsed(code: string): Promise<FreeCode | undefined> {
    const [freeCode] = await db
      .update(freeCodes)
      .set({ used: true })
      .where(eq(freeCodes.code, code))
      .returning();
    return freeCode;
  }

  async deleteFreeCode(code: string): Promise<boolean> {
    const result = await db.delete(freeCodes).where(eq(freeCodes.code, code)).returning();
    return result.length > 0;
  }

  // Orders methods
  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber));
    return order;
  }

  async getAllOrders(): Promise<Order[]> {
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(insertOrder).returning();
    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const [order] = await db
      .update(orders)
      .set({ status, updatedAt: Date.now() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  async updateOrderItems(id: string, items: string): Promise<Order | undefined> {
    const [order] = await db
      .update(orders)
      .set({ items, updatedAt: Date.now() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  async getOrderCount(): Promise<number> {
    const allOrders = await db.select().from(orders);
    return allOrders.length;
  }

  // Verification codes
  async getVerificationCode(email: string): Promise<VerificationCode | undefined> {
    const [code] = await db.select().from(verificationCodes).where(eq(verificationCodes.email, email));
    return code;
  }

  async saveVerificationCode(data: InsertVerificationCode): Promise<VerificationCode> {
    // Delete any existing code for this email first
    await db.delete(verificationCodes).where(eq(verificationCodes.email, data.email));
    // Insert new code
    const [code] = await db.insert(verificationCodes).values(data).returning();
    return code;
  }

  async deleteVerificationCode(email: string): Promise<boolean> {
    const result = await db.delete(verificationCodes).where(eq(verificationCodes.email, email));
    return true;
  }

  async cleanupExpiredCodes(): Promise<void> {
    await db.delete(verificationCodes).where(lt(verificationCodes.expiresAt, Date.now()));
  }
}

export const storage = new DatabaseStorage();
