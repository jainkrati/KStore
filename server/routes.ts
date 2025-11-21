import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCartItemSchema, applyDiscountSchema } from "@shared/schema";
import { z } from "zod";

const NTH_ORDER = 3;
const DISCOUNT_PERCENTAGE = 10;

function generateDiscountCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function getSessionId(req: any): string {
  if (!req.session.id) {
    req.session.id = Math.random().toString(36).substring(7);
  }
  return req.session.id;
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/products", async (_req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/cart", async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const cartItems = await storage.getCartItems(sessionId);
      res.json(cartItems);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cart items" });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const data = insertCartItemSchema.parse({
        ...req.body,
        sessionId,
      });

      const product = await storage.getProduct(data.productId);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      const cartItem = await storage.addToCart(data);
      res.json(cartItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to add item to cart" });
    }
  });

  app.patch("/api/cart/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { quantity } = req.body;

      if (typeof quantity !== "number" || quantity < 0) {
        return res.status(400).json({ error: "Invalid quantity" });
      }

      const updatedItem = await storage.updateCartItem(id, quantity);
      if (!updatedItem) {
        return res.status(404).json({ error: "Cart item not found" });
      }

      res.json(updatedItem);
    } catch (error) {
      res.status(500).json({ error: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.removeCartItem(id);

      if (!deleted) {
        return res.status(404).json({ error: "Cart item not found" });
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to remove cart item" });
    }
  });

  app.post("/api/discount/verify", async (req, res) => {
    try {
      const { code } = applyDiscountSchema.parse(req.body);

      const discountCode = await storage.getDiscountCode(code);

      if (!discountCode) {
        return res.json({ valid: false });
      }

      if (discountCode.isUsed || !discountCode.isActive) {
        return res.json({ valid: false });
      }

      res.json({ valid: true, discount: DISCOUNT_PERCENTAGE });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to verify discount code" });
    }
  });

  app.post("/api/checkout", async (req, res) => {
    try {
      const sessionId = getSessionId(req);
      const { discountCode } = req.body;

      const cartItems = await storage.getCartItems(sessionId);
      if (cartItems.length === 0) {
        return res.status(400).json({ error: "Cart is empty" });
      }

      let subtotal = 0;
      const orderItemsList = cartItems.map((item) => {
        const itemTotal = parseFloat(item.product.price) * item.quantity;
        subtotal += itemTotal;
        return {
          productName: item.product.name,
          quantity: item.quantity,
          price: item.product.price,
        };
      });

      let discountAmount = 0;
      let validDiscountCode: string | undefined;

      if (discountCode) {
        const discount = await storage.getDiscountCode(discountCode);
        if (discount && discount.isActive && !discount.isUsed) {
          discountAmount = subtotal * (DISCOUNT_PERCENTAGE / 100);
          validDiscountCode = discountCode;
        }
      }

      const total = subtotal - discountAmount;
      const itemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

      const order = await storage.createOrder({
        sessionId,
        subtotal: subtotal.toFixed(2),
        discountAmount: discountAmount.toFixed(2),
        total: total.toFixed(2),
        discountCodeUsed: validDiscountCode || null,
        itemsCount,
      });

      storage.setOrderItems(order.id, orderItemsList);

      if (validDiscountCode) {
        await storage.markDiscountAsUsed(validDiscountCode, order.id);
      }

      await storage.clearCart(sessionId);

      if (order.orderNumber % NTH_ORDER === 0) {
        const newCode = generateDiscountCode();
        await storage.createDiscountCode({
          code: newCode,
          isActive: true,
          isUsed: false,
          generatedForOrderNumber: order.orderNumber,
          usedInOrderId: null,
        });
      }

      res.json({
        orderId: order.id,
        orderNumber: order.orderNumber,
        total: order.total,
      });
    } catch (error) {
      console.error("Checkout error:", error);
      res.status(500).json({ error: "Failed to complete checkout" });
    }
  });

  app.get("/api/admin/analytics", async (_req, res) => {
    try {
      const orders = await storage.getOrders();
      const ordersWithItems = await storage.getOrdersWithItems();
      const discountCodes = await storage.getDiscountCodes();

      const totalOrders = orders.length;
      const totalItemsPurchased = orders.reduce(
        (sum, order) => sum + order.itemsCount,
        0
      );
      const totalRevenue = orders
        .reduce((sum, order) => sum + parseFloat(order.total), 0)
        .toFixed(2);
      const totalDiscountAmount = orders
        .reduce((sum, order) => sum + parseFloat(order.discountAmount), 0)
        .toFixed(2);

      const recentOrders = ordersWithItems.slice(0, 10);

      res.json({
        totalOrders,
        totalItemsPurchased,
        totalRevenue,
        totalDiscountAmount,
        discountCodes,
        recentOrders,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  app.post("/api/admin/discount", async (_req, res) => {
    try {
      const nextOrderNumber = await storage.getNextOrderNumber();

      if (nextOrderNumber % NTH_ORDER !== 0) {
        return res.json({
          message: `Discount codes are only generated for every ${NTH_ORDER}${getOrdinalSuffix(NTH_ORDER)} order. Next discount at order #${Math.ceil(nextOrderNumber / NTH_ORDER) * NTH_ORDER}.`,
        });
      }

      const code = generateDiscountCode();
      await storage.createDiscountCode({
        code,
        isActive: true,
        isUsed: false,
        generatedForOrderNumber: nextOrderNumber,
        usedInOrderId: null,
      });

      res.json({
        code,
        message: `Discount code ${code} generated for order #${nextOrderNumber}`,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate discount code" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function getOrdinalSuffix(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}
