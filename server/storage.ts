import { type User, type InsertUser, type Product, type InsertProduct } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product | undefined>;
  getProductsByCategory(category: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<Product>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
}

const sampleProducts: Product[] = [
  {
    id: "1",
    name: "Classic Jeans",
    nameAr: "بنطلون جينز كلاسيكي",
    brand: "Levi's",
    description: "High quality denim jeans",
    descriptionAr: "بنطلون جينز دنيم عالي الجودة بقصة كلاسيكية",
    price: 45,
    originalPrice: 80,
    category: "men",
    subCategory: "pants",
    size: "L",
    color: "#1e3a5f",
    colorAr: "أزرق داكن",
    imageUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=500&fit=crop",
    inStock: true,
    condition: "excellent",
  },
  {
    id: "2",
    name: "Casual T-Shirt",
    nameAr: "تيشيرت كاجوال",
    brand: "H&M",
    description: "Comfortable cotton t-shirt",
    descriptionAr: "تيشيرت قطني مريح للاستخدام اليومي",
    price: 25,
    category: "men",
    subCategory: "tshirts",
    size: "M",
    color: "#2d3748",
    colorAr: "رمادي داكن",
    imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=500&fit=crop",
    inStock: true,
    condition: "good",
  },
  {
    id: "3",
    name: "Formal Shirt",
    nameAr: "قميص رسمي",
    brand: "Zara",
    description: "Elegant formal shirt",
    descriptionAr: "قميص رسمي أنيق للمناسبات",
    price: 55,
    originalPrice: 90,
    category: "men",
    subCategory: "shirts",
    size: "XL",
    color: "#ffffff",
    colorAr: "أبيض",
    imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400&h=500&fit=crop",
    inStock: true,
    condition: "excellent",
  },
  {
    id: "4",
    name: "Leather Jacket",
    nameAr: "جاكيت جلد",
    brand: "Tommy Hilfiger",
    description: "Stylish leather jacket",
    descriptionAr: "جاكيت جلد أنيق وعصري",
    price: 120,
    originalPrice: 200,
    category: "men",
    subCategory: "jackets",
    size: "L",
    color: "#1a1a1a",
    colorAr: "أسود",
    imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=500&fit=crop",
    inStock: true,
    condition: "good",
  },
  {
    id: "5",
    name: "Summer Dress",
    nameAr: "فستان صيفي",
    brand: "Mango",
    description: "Light summer dress",
    descriptionAr: "فستان صيفي خفيف ومريح",
    price: 65,
    originalPrice: 110,
    category: "women",
    subCategory: "dresses",
    size: "M",
    color: "#f687b3",
    colorAr: "وردي",
    imageUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&h=500&fit=crop",
    inStock: true,
    condition: "excellent",
  },
  {
    id: "6",
    name: "Elegant Blouse",
    nameAr: "بلوزة أنيقة",
    brand: "Forever 21",
    description: "Stylish elegant blouse",
    descriptionAr: "بلوزة أنيقة للمناسبات والعمل",
    price: 40,
    category: "women",
    subCategory: "blouses",
    size: "S",
    color: "#9f7aea",
    colorAr: "بنفسجي",
    imageUrl: "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400&h=500&fit=crop",
    inStock: true,
    condition: "good",
  },
  {
    id: "7",
    name: "Midi Skirt",
    nameAr: "تنورة ميدي",
    brand: "Zara",
    description: "Classic midi skirt",
    descriptionAr: "تنورة ميدي كلاسيكية",
    price: 35,
    category: "women",
    subCategory: "skirts",
    size: "M",
    color: "#1a365d",
    colorAr: "كحلي",
    imageUrl: "https://images.unsplash.com/photo-1583496661160-fb5886a0uj9?w=400&h=500&fit=crop",
    inStock: true,
    condition: "excellent",
  },
  {
    id: "8",
    name: "Women's Jacket",
    nameAr: "جاكيت نسائي",
    brand: "Pull & Bear",
    description: "Trendy women's jacket",
    descriptionAr: "جاكيت نسائي عصري ودافئ",
    price: 85,
    originalPrice: 150,
    category: "women",
    subCategory: "jackets",
    size: "L",
    color: "#c53030",
    colorAr: "أحمر",
    imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=500&fit=crop",
    inStock: true,
    condition: "good",
  },
  {
    id: "9",
    name: "Free T-Shirt",
    nameAr: "تيشيرت مجاني",
    description: "Free casual t-shirt",
    descriptionAr: "تيشيرت كاجوال مجاني",
    price: 0,
    category: "free",
    subCategory: "tshirts",
    forGender: "men",
    size: "XL",
    color: "#48bb78",
    colorAr: "أخضر",
    imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=500&fit=crop",
    inStock: true,
    condition: "fair",
  },
  {
    id: "10",
    name: "Free Dress",
    nameAr: "فستان مجاني",
    description: "Free casual dress",
    descriptionAr: "فستان كاجوال مجاني",
    price: 0,
    category: "free",
    subCategory: "dresses",
    forGender: "women",
    size: "M",
    color: "#ed8936",
    colorAr: "برتقالي",
    imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=500&fit=crop",
    inStock: true,
    condition: "fair",
  },
  {
    id: "11",
    name: "Free Pants",
    nameAr: "بنطلون مجاني",
    description: "Free casual pants",
    descriptionAr: "بنطلون كاجوال مجاني",
    price: 0,
    category: "free",
    subCategory: "pants",
    forGender: "men",
    size: "L",
    color: "#718096",
    colorAr: "رمادي",
    imageUrl: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=500&fit=crop",
    inStock: true,
    condition: "good",
  },
  {
    id: "12",
    name: "Sport T-Shirt",
    nameAr: "تيشيرت رياضي",
    description: "Athletic sport t-shirt",
    descriptionAr: "تيشيرت رياضي مريح",
    price: 30,
    category: "men",
    subCategory: "tshirts",
    size: "M",
    color: "#3182ce",
    colorAr: "أزرق",
    imageUrl: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400&h=500&fit=crop",
    inStock: true,
    condition: "excellent",
  },
  {
    id: "13",
    name: "Slim Fit Pants",
    nameAr: "بنطلون سليم فيت",
    description: "Modern slim fit pants",
    descriptionAr: "بنطلون سليم فيت عصري",
    price: 50,
    originalPrice: 85,
    category: "women",
    subCategory: "pants",
    size: "S",
    color: "#1a202c",
    colorAr: "أسود",
    imageUrl: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=500&fit=crop",
    inStock: true,
    condition: "excellent",
  },
  {
    id: "14",
    name: "Casual Shirt",
    nameAr: "قميص كاجوال",
    description: "Relaxed casual shirt",
    descriptionAr: "قميص كاجوال مريح للاستخدام اليومي",
    price: 35,
    category: "men",
    subCategory: "shirts",
    size: "L",
    color: "#2b6cb0",
    colorAr: "أزرق",
    imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=500&fit=crop",
    inStock: true,
    condition: "good",
  },
  {
    id: "15",
    name: "Evening Dress",
    nameAr: "فستان سهرة",
    description: "Elegant evening dress",
    descriptionAr: "فستان سهرة أنيق للمناسبات",
    price: 95,
    originalPrice: 180,
    category: "women",
    subCategory: "dresses",
    size: "M",
    color: "#2d3748",
    colorAr: "رمادي داكن",
    imageUrl: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400&h=500&fit=crop",
    inStock: true,
    condition: "excellent",
  },
  {
    id: "16",
    name: "Free Blouse",
    nameAr: "بلوزة مجانية",
    description: "Free casual blouse",
    descriptionAr: "بلوزة كاجوال مجانية",
    price: 0,
    category: "free",
    subCategory: "blouses",
    size: "L",
    color: "#38b2ac",
    colorAr: "تركواز",
    imageUrl: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=400&h=500&fit=crop",
    inStock: true,
    condition: "fair",
  },
];

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private products: Map<string, Product>;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    
    sampleProducts.forEach((product) => {
      this.products.set(product.id, product);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProductById(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.category === category
    );
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { ...insertProduct, id };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const existing = this.products.get(id);
    if (!existing) return undefined;
    const updated: Product = { ...existing, ...updates, id };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }
}

export const storage = new MemStorage();
