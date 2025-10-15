import {
  users,
  products,
  suppliers,
  transactions,
  type User,
  type UpsertUser,
  type Product,
  type InsertProduct,
  type Supplier,
  type InsertSupplier,
  type Transaction,
  type InsertTransaction,
  type ProductWithSupplier,
  type TransactionWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, lte } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserRole(id: string, role: string): Promise<User | undefined>;

  // Product operations
  getAllProducts(): Promise<ProductWithSupplier[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<void>;
  getProductsBySupplier(supplierId: string): Promise<Product[]>;
  getLowStockProducts(): Promise<ProductWithSupplier[]>;
  getProductCategories(): Promise<string[]>;
  importProductsFromCsv(products: InsertProduct[]): Promise<void>;

  // Supplier operations
  getAllSuppliers(): Promise<(Supplier & { productCount: number })[]>;
  getSupplier(id: string): Promise<Supplier | undefined>;
  createSupplier(supplier: InsertSupplier): Promise<Supplier>;
  updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<Supplier | undefined>;
  deleteSupplier(id: string): Promise<void>;

  // Transaction operations
  getAllTransactions(): Promise<TransactionWithDetails[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getRecentTransactions(limit: number): Promise<TransactionWithDetails[]>;
  getTransactionsByProduct(productId: string): Promise<Transaction[]>;

  // Dashboard & Reports
  getDashboardStats(): Promise<{
    totalProducts: number;
    lowStockCount: number;
    totalSuppliers: number;
    recentTransactions: number;
  }>;
  getCategoryDistribution(): Promise<{ category: string; count: number }[]>;
  getCategoryReport(): Promise<{ category: string; totalProducts: number; totalValue: number; avgPrice: number }[]>;
  getSupplierReport(): Promise<{ supplierId: string; supplierName: string; productCount: number; totalValue: number }[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.createdAt);
  }

  async updateUserRole(id: string, role: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ role: role as "admin" | "manager" | "staff", updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Product operations
  async getAllProducts(): Promise<ProductWithSupplier[]> {
    return await db
      .select({
        id: products.id,
        productCode: products.productCode,
        name: products.name,
        category: products.category,
        description: products.description,
        quantity: products.quantity,
        price: products.price,
        lowStockThreshold: products.lowStockThreshold,
        supplierId: products.supplierId,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
        supplier: suppliers,
      })
      .from(products)
      .leftJoin(suppliers, eq(products.supplierId, suppliers.id))
      .orderBy(products.createdAt);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const [updated] = await db
      .update(products)
      .set({ ...product, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async getProductsBySupplier(supplierId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.supplierId, supplierId));
  }

  async getLowStockProducts(): Promise<ProductWithSupplier[]> {
    return await db
      .select({
        id: products.id,
        productCode: products.productCode,
        name: products.name,
        category: products.category,
        description: products.description,
        quantity: products.quantity,
        price: products.price,
        lowStockThreshold: products.lowStockThreshold,
        supplierId: products.supplierId,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
        supplier: suppliers,
      })
      .from(products)
      .leftJoin(suppliers, eq(products.supplierId, suppliers.id))
      .where(lte(products.quantity, sql`${products.lowStockThreshold}`))
      .orderBy(products.quantity);
  }

  async getProductCategories(): Promise<string[]> {
    const result = await db
      .selectDistinct({ category: products.category })
      .from(products)
      .orderBy(products.category);
    return result.map((r) => r.category);
  }

  async importProductsFromCsv(productsData: InsertProduct[]): Promise<void> {
    for (const product of productsData) {
      try {
        await db.insert(products).values(product).onConflictDoNothing();
      } catch (error) {
        console.error(`Failed to import product ${product.productCode}:`, error);
      }
    }
  }

  // Supplier operations
  async getAllSuppliers(): Promise<(Supplier & { productCount: number })[]> {
    const result = await db
      .select({
        id: suppliers.id,
        name: suppliers.name,
        contactPerson: suppliers.contactPerson,
        email: suppliers.email,
        phone: suppliers.phone,
        address: suppliers.address,
        createdAt: suppliers.createdAt,
        updatedAt: suppliers.updatedAt,
        productCount: sql<number>`count(${products.id})::int`,
      })
      .from(suppliers)
      .leftJoin(products, eq(suppliers.id, products.supplierId))
      .groupBy(suppliers.id)
      .orderBy(suppliers.name);
    return result;
  }

  async getSupplier(id: string): Promise<Supplier | undefined> {
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id));
    return supplier;
  }

  async createSupplier(supplier: InsertSupplier): Promise<Supplier> {
    const [newSupplier] = await db.insert(suppliers).values(supplier).returning();
    return newSupplier;
  }

  async updateSupplier(id: string, supplier: Partial<InsertSupplier>): Promise<Supplier | undefined> {
    const [updated] = await db
      .update(suppliers)
      .set({ ...supplier, updatedAt: new Date() })
      .where(eq(suppliers.id, id))
      .returning();
    return updated;
  }

  async deleteSupplier(id: string): Promise<void> {
    await db.delete(suppliers).where(eq(suppliers.id, id));
  }

  // Transaction operations
  async getAllTransactions(): Promise<TransactionWithDetails[]> {
    return await db
      .select({
        id: transactions.id,
        productId: transactions.productId,
        type: transactions.type,
        quantity: transactions.quantity,
        notes: transactions.notes,
        performedBy: transactions.performedBy,
        createdAt: transactions.createdAt,
        product: products,
        user: users,
      })
      .from(transactions)
      .innerJoin(products, eq(transactions.productId, products.id))
      .innerJoin(users, eq(transactions.performedBy, users.id))
      .orderBy(desc(transactions.createdAt));
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    return await db.transaction(async (tx) => {
      const [newTransaction] = await tx.insert(transactions).values(transaction).returning();

      const product = await tx.select().from(products).where(eq(products.id, transaction.productId)).limit(1);
      if (product.length === 0) {
        throw new Error("Product not found");
      }

      const currentQuantity = product[0].quantity;
      const adjustment = transaction.type === "in" ? transaction.quantity : -transaction.quantity;
      const newQuantity = currentQuantity + adjustment;

      if (newQuantity < 0) {
        throw new Error("Insufficient stock for this transaction");
      }

      await tx
        .update(products)
        .set({ quantity: newQuantity, updatedAt: new Date() })
        .where(eq(products.id, transaction.productId));

      return newTransaction;
    });
  }

  async getRecentTransactions(limit: number): Promise<TransactionWithDetails[]> {
    return await db
      .select({
        id: transactions.id,
        productId: transactions.productId,
        type: transactions.type,
        quantity: transactions.quantity,
        notes: transactions.notes,
        performedBy: transactions.performedBy,
        createdAt: transactions.createdAt,
        product: products,
        user: users,
      })
      .from(transactions)
      .innerJoin(products, eq(transactions.productId, products.id))
      .innerJoin(users, eq(transactions.performedBy, users.id))
      .orderBy(desc(transactions.createdAt))
      .limit(limit);
  }

  async getTransactionsByProduct(productId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.productId, productId))
      .orderBy(desc(transactions.createdAt));
  }

  // Dashboard & Reports
  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalProducts] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(products);

    const [lowStockCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .where(lte(products.quantity, sql`${products.lowStockThreshold}`));

    const [totalSuppliers] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(suppliers);

    const [recentTransactions] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(transactions)
      .where(sql`${transactions.createdAt} >= ${today}`);

    return {
      totalProducts: totalProducts.count,
      lowStockCount: lowStockCount.count,
      totalSuppliers: totalSuppliers.count,
      recentTransactions: recentTransactions.count,
    };
  }

  async getCategoryDistribution() {
    return await db
      .select({
        category: products.category,
        count: sql<number>`count(*)::int`,
      })
      .from(products)
      .groupBy(products.category)
      .orderBy(products.category);
  }

  async getCategoryReport() {
    return await db
      .select({
        category: products.category,
        totalProducts: sql<number>`count(*)::int`,
        totalValue: sql<number>`sum(${products.price}::numeric * ${products.quantity})::numeric`,
        avgPrice: sql<number>`avg(${products.price}::numeric)::numeric`,
      })
      .from(products)
      .groupBy(products.category)
      .orderBy(products.category);
  }

  async getSupplierReport() {
    return await db
      .select({
        supplierId: suppliers.id,
        supplierName: suppliers.name,
        productCount: sql<number>`count(${products.id})::int`,
        totalValue: sql<number>`sum(${products.price}::numeric * ${products.quantity})::numeric`,
      })
      .from(suppliers)
      .leftJoin(products, eq(suppliers.id, products.supplierId))
      .groupBy(suppliers.id, suppliers.name)
      .orderBy(suppliers.name);
  }
}

export const storage = new DatabaseStorage();
