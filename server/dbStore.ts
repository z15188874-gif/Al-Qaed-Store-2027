import fs from "fs/promises";
import { existsSync, mkdirSync } from "fs";
import path from "path";
import { Product, Order, User } from "../src/types/store";
import { INITIAL_PRODUCTS } from "../src/data/mockData";

const DATA_DIR = path.join(process.cwd(), "data");

// Ensure the data directory exists
if (!existsSync(DATA_DIR)) {
  mkdirSync(DATA_DIR, { recursive: true });
}

const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");

// Helper to write file atomically
async function writeJsonAtomic(filePath: string, data: any) {
  const tempPath = `${filePath}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tempPath, filePath);
}

// Read Json or default to array
async function readJsonOrDefault<T>(filePath: string, defaultValue: T): Promise<T> {
  try {
    if (!existsSync(filePath)) {
      return defaultValue;
    }
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`Error reading database file ${filePath}:`, error);
    return defaultValue;
  }
}

export async function getProducts(): Promise<Product[]> {
  const products = await readJsonOrDefault<Product[]>(PRODUCTS_FILE, []);
  if (products.length === 0) {
    // Seed with initial products
    await writeJsonAtomic(PRODUCTS_FILE, INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  }
  return products;
}

export async function saveProducts(products: Product[]): Promise<void> {
  await writeJsonAtomic(PRODUCTS_FILE, products);
}

export async function getOrders(): Promise<Order[]> {
  return readJsonOrDefault<Order[]>(ORDERS_FILE, []);
}

export async function saveOrders(orders: Order[]): Promise<void> {
  await writeJsonAtomic(ORDERS_FILE, orders);
}

export async function getUsers(): Promise<User[]> {
  return readJsonOrDefault<User[]>(USERS_FILE, []);
}

export async function saveUsers(users: User[]): Promise<void> {
  await writeJsonAtomic(USERS_FILE, users);
}
