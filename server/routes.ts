import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, requireRole } from "./replitAuth";
import { insertProductSchema, insertSupplierSchema, insertTransactionSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User management routes (admin only)
  app.get("/api/users", isAuthenticated, requireRole(["admin"]), async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch("/api/users/:id/role", isAuthenticated, requireRole(["admin"]), async (req, res) => {
    try {
      const { id } = req.params;
      const { role } = req.body;
      const user = await storage.updateUserRole(id, role);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Product routes
  app.get("/api/products", isAuthenticated, async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/categories", isAuthenticated, async (req, res) => {
    try {
      const categories = await storage.getProductCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/products/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post("/api/products", isAuthenticated, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error: any) {
      console.error("Error creating product:", error);
      res.status(400).json({ message: error.message || "Failed to create product" });
    }
  });

  app.patch("/api/products/:id", isAuthenticated, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      const { id } = req.params;
      const productData = req.body;
      const product = await storage.updateProduct(id, productData);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      console.error("Error updating product:", error);
      res.status(400).json({ message: error.message || "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", isAuthenticated, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteProduct(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  app.post("/api/products/import-csv", isAuthenticated, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      const { csvData } = req.body;
      if (!csvData) {
        return res.status(400).json({ message: "CSV data is required" });
      }

      const lines = csvData.trim().split('\n');
      const headers = lines[0].split(',').map((h: string) => h.trim());
      
      const products = lines.slice(1).map((line: string) => {
        const values = line.split(',').map((v: string) => v.trim());
        const product: any = {};
        
        headers.forEach((header: string, index: number) => {
          const value = values[index];
          if (header === 'quantity' || header === 'lowStockThreshold') {
            product[header] = parseInt(value) || 0;
          } else if (header === 'price') {
            product[header] = value;
          } else if (header === 'supplierId' && value) {
            product[header] = value;
          } else if (value) {
            product[header] = value;
          }
        });
        
        return product;
      });

      await storage.importProductsFromCsv(products);
      res.json({ message: "Products imported successfully", count: products.length });
    } catch (error: any) {
      console.error("Error importing CSV:", error);
      res.status(400).json({ message: error.message || "Failed to import CSV" });
    }
  });

  // Supplier routes
  app.get("/api/suppliers", isAuthenticated, async (req, res) => {
    try {
      const suppliers = await storage.getAllSuppliers();
      res.json(suppliers);
    } catch (error) {
      console.error("Error fetching suppliers:", error);
      res.status(500).json({ message: "Failed to fetch suppliers" });
    }
  });

  app.get("/api/suppliers/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const supplier = await storage.getSupplier(id);
      if (!supplier) {
        return res.status(404).json({ message: "Supplier not found" });
      }
      res.json(supplier);
    } catch (error) {
      console.error("Error fetching supplier:", error);
      res.status(500).json({ message: "Failed to fetch supplier" });
    }
  });

  app.post("/api/suppliers", isAuthenticated, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      const supplierData = insertSupplierSchema.parse(req.body);
      const supplier = await storage.createSupplier(supplierData);
      res.status(201).json(supplier);
    } catch (error: any) {
      console.error("Error creating supplier:", error);
      res.status(400).json({ message: error.message || "Failed to create supplier" });
    }
  });

  app.patch("/api/suppliers/:id", isAuthenticated, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      const { id } = req.params;
      const supplierData = req.body;
      const supplier = await storage.updateSupplier(id, supplierData);
      if (!supplier) {
        return res.status(404).json({ message: "Supplier not found" });
      }
      res.json(supplier);
    } catch (error: any) {
      console.error("Error updating supplier:", error);
      res.status(400).json({ message: error.message || "Failed to update supplier" });
    }
  });

  app.delete("/api/suppliers/:id", isAuthenticated, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteSupplier(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting supplier:", error);
      res.status(500).json({ message: "Failed to delete supplier" });
    }
  });

  // Transaction routes
  app.get("/api/transactions", isAuthenticated, async (req, res) => {
    try {
      const transactions = await storage.getAllTransactions();
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", isAuthenticated, async (req, res) => {
    try {
      const transactionData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction(transactionData);
      res.status(201).json(transaction);
    } catch (error: any) {
      console.error("Error creating transaction:", error);
      res.status(400).json({ message: error.message || "Failed to create transaction" });
    }
  });

  // Dashboard routes
  app.get("/api/dashboard/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/dashboard/low-stock", isAuthenticated, async (req, res) => {
    try {
      const products = await storage.getLowStockProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching low stock products:", error);
      res.status(500).json({ message: "Failed to fetch low stock products" });
    }
  });

  app.get("/api/dashboard/category-distribution", isAuthenticated, async (req, res) => {
    try {
      const distribution = await storage.getCategoryDistribution();
      res.json(distribution);
    } catch (error) {
      console.error("Error fetching category distribution:", error);
      res.status(500).json({ message: "Failed to fetch category distribution" });
    }
  });

  app.get("/api/dashboard/recent-activity", isAuthenticated, async (req, res) => {
    try {
      const transactions = await storage.getRecentTransactions(10);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ message: "Failed to fetch recent activity" });
    }
  });

  // Reports routes
  app.get("/api/reports/category", isAuthenticated, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      const report = await storage.getCategoryReport();
      res.json(report);
    } catch (error) {
      console.error("Error fetching category report:", error);
      res.status(500).json({ message: "Failed to fetch category report" });
    }
  });

  app.get("/api/reports/supplier", isAuthenticated, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      const report = await storage.getSupplierReport();
      res.json(report);
    } catch (error) {
      console.error("Error fetching supplier report:", error);
      res.status(500).json({ message: "Failed to fetch supplier report" });
    }
  });

  app.get("/api/reports/stock-trend", isAuthenticated, requireRole(["admin", "manager"]), async (req, res) => {
    try {
      // Mock stock trend data for now (in real app, this would be from historical data)
      const trend = [
        { date: "2025-01-10", totalStock: 450 },
        { date: "2025-01-11", totalStock: 520 },
        { date: "2025-01-12", totalStock: 480 },
        { date: "2025-01-13", totalStock: 610 },
        { date: "2025-01-14", totalStock: 590 },
        { date: "2025-01-15", totalStock: 650 },
      ];
      res.json(trend);
    } catch (error) {
      console.error("Error fetching stock trend:", error);
      res.status(500).json({ message: "Failed to fetch stock trend" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
