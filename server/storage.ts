import {
  type Product,
  type InsertProduct,
  type CartItem,
  type CartItemWithProduct,
  type InsertCartItem,
  type Order,
  type OrderWithItems,
  type InsertOrder,
  type DiscountCode,
  type InsertDiscountCode,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  
  getCartItems(sessionId: string): Promise<CartItemWithProduct[]>;
  getCartItem(id: string): Promise<CartItem | undefined>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, quantity: number): Promise<CartItem | undefined>;
  removeCartItem(id: string): Promise<boolean>;
  clearCart(sessionId: string): Promise<void>;
  
  getOrders(): Promise<Order[]>;
  getOrdersWithItems(): Promise<OrderWithItems[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  getNextOrderNumber(): Promise<number>;
  
  getDiscountCodes(): Promise<DiscountCode[]>;
  getDiscountCode(code: string): Promise<DiscountCode | undefined>;
  createDiscountCode(discount: InsertDiscountCode): Promise<DiscountCode>;
  markDiscountAsUsed(code: string, orderId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private products: Map<string, Product>;
  private cartItems: Map<string, CartItem>;
  private orders: Map<string, Order>;
  private discountCodes: Map<string, DiscountCode>;
  private orderItems: Map<string, Array<{ productName: string; quantity: number; price: string }>>;
  private orderCounter: number;

  constructor() {
    this.products = new Map();
    this.cartItems = new Map();
    this.orders = new Map();
    this.discountCodes = new Map();
    this.orderItems = new Map();
    this.orderCounter = 0;
    this.seedProducts();
  }

  private seedProducts() {
    const productData: InsertProduct[] = [
      {
        name: "Premium Wireless Speaker",
        description: "High-quality Bluetooth speaker with 360° sound and 12-hour battery life",
        price: "149.99",
        imageUrl: "/generated_images/wireless_bluetooth_speaker_product.png",
        stock: 50,
      },
      {
        name: "Noise-Canceling Headphones",
        description: "Premium over-ear headphones with active noise cancellation and studio-quality audio",
        price: "299.99",
        imageUrl: "/generated_images/premium_headphones_product_photo.png",
        stock: 30,
      },
      {
        name: "Smart Watch Pro",
        description: "Advanced fitness tracking, heart rate monitor, and smartphone notifications",
        price: "399.99",
        imageUrl: "/generated_images/luxury_smartwatch_product_image.png",
        stock: 25,
      },
      {
        name: "Ultra-Thin Laptop",
        description: "Powerful performance in a sleek design with 16GB RAM and 512GB SSD",
        price: "1299.99",
        imageUrl: "/generated_images/premium_laptop_product_photo.png",
        stock: 15,
      },
      {
        name: "Mechanical Gaming Keyboard",
        description: "RGB backlit mechanical keyboard with premium switches and aluminum frame",
        price: "179.99",
        imageUrl: "/generated_images/mechanical_keyboard_product_image.png",
        stock: 40,
      },
      {
        name: "Wireless Charging Pad",
        description: "Fast wireless charging for all Qi-enabled devices with sleek modern design",
        price: "49.99",
        imageUrl: "/generated_images/wireless_charger_product_photo.png",
        stock: 100,
      },
    ];

    productData.forEach((product) => {
      const id = randomUUID();
      this.products.set(id, { ...product, id });
    });
  }

  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { ...insertProduct, id };
    this.products.set(id, product);
    return product;
  }

  async getCartItems(sessionId: string): Promise<CartItemWithProduct[]> {
    const items = Array.from(this.cartItems.values()).filter(
      (item) => item.sessionId === sessionId
    );

    const itemsWithProducts: CartItemWithProduct[] = [];
    for (const item of items) {
      const product = await this.getProduct(item.productId);
      if (product) {
        itemsWithProducts.push({ ...item, product });
      }
    }

    return itemsWithProducts;
  }

  async getCartItem(id: string): Promise<CartItem | undefined> {
    return this.cartItems.get(id);
  }

  async addToCart(insertItem: InsertCartItem): Promise<CartItem> {
    const existingItems = Array.from(this.cartItems.values()).filter(
      (item) =>
        item.sessionId === insertItem.sessionId &&
        item.productId === insertItem.productId
    );

    if (existingItems.length > 0) {
      const existingItem = existingItems[0];
      existingItem.quantity += insertItem.quantity;
      this.cartItems.set(existingItem.id, existingItem);
      return existingItem;
    }

    const id = randomUUID();
    const cartItem: CartItem = { ...insertItem, id };
    this.cartItems.set(id, cartItem);
    return cartItem;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem | undefined> {
    const item = this.cartItems.get(id);
    if (!item) return undefined;

    if (quantity <= 0) {
      this.cartItems.delete(id);
      return undefined;
    }

    item.quantity = quantity;
    this.cartItems.set(id, item);
    return item;
  }

  async removeCartItem(id: string): Promise<boolean> {
    return this.cartItems.delete(id);
  }

  async clearCart(sessionId: string): Promise<void> {
    const items = Array.from(this.cartItems.entries()).filter(
      ([_, item]) => item.sessionId === sessionId
    );
    items.forEach(([id]) => this.cartItems.delete(id));
  }

  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort(
      (a, b) => b.orderNumber - a.orderNumber
    );
  }

  async getOrdersWithItems(): Promise<OrderWithItems[]> {
    const orders = await this.getOrders();
    return orders.map((order) => ({
      ...order,
      items: this.orderItems.get(order.id) || [],
    }));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    this.orderCounter += 1;
    const order: Order = {
      ...insertOrder,
      id,
      orderNumber: this.orderCounter,
      createdAt: new Date(),
    };
    this.orders.set(id, order);
    return order;
  }

  async getNextOrderNumber(): Promise<number> {
    return this.orderCounter + 1;
  }

  async getDiscountCodes(): Promise<DiscountCode[]> {
    return Array.from(this.discountCodes.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async getDiscountCode(code: string): Promise<DiscountCode | undefined> {
    return Array.from(this.discountCodes.values()).find(
      (dc) => dc.code === code.toUpperCase()
    );
  }

  async createDiscountCode(insertDiscount: InsertDiscountCode): Promise<DiscountCode> {
    const id = randomUUID();
    const discountCode: DiscountCode = {
      ...insertDiscount,
      id,
      createdAt: new Date(),
      usedAt: null,
    };
    this.discountCodes.set(id, discountCode);
    return discountCode;
  }

  async markDiscountAsUsed(code: string, orderId: string): Promise<void> {
    const discount = await this.getDiscountCode(code);
    if (discount) {
      discount.isUsed = true;
      discount.isActive = false;
      discount.usedInOrderId = orderId;
      discount.usedAt = new Date();
      this.discountCodes.set(discount.id, discount);
    }
  }

  setOrderItems(orderId: string, items: Array<{ productName: string; quantity: number; price: string }>) {
    this.orderItems.set(orderId, items);
  }
}

export const storage = new MemStorage();
