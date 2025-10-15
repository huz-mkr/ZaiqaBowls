import {
  users,
  dishes,
  cartItems,
  orders,
  dailySpins,
  type User,
  type UpsertUser,
  type Dish,
  type InsertDish,
  type CartItem,
  type InsertCartItem,
  type Order,
  type InsertOrder,
  type DailySpin,
  type InsertDailySpin,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, gte } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserTokens(userId: string, tokens: number): Promise<void>;

  // Dish operations
  getAllDishes(): Promise<Dish[]>;
  getDishById(id: string): Promise<Dish | undefined>;
  createDish(dish: InsertDish): Promise<Dish>;

  // Cart operations
  getCartByUserId(userId: string): Promise<(CartItem & { dish: Dish })[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItemQuantity(itemId: string, quantity: number): Promise<void>;
  removeFromCart(itemId: string): Promise<void>;
  clearCart(userId: string): Promise<void>;

  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrdersByUserId(userId: string): Promise<Order[]>;

  // Daily spin operations
  canUserSpin(userId: string): Promise<boolean>;
  createSpin(spin: InsertDailySpin): Promise<DailySpin>;
  getLastSpin(userId: string): Promise<DailySpin | undefined>;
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

  async updateUserTokens(userId: string, tokens: number): Promise<void> {
    await db
      .update(users)
      .set({ tokens, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  // Dish operations
  async getAllDishes(): Promise<Dish[]> {
    return db.select().from(dishes).orderBy(desc(dishes.isPopular), desc(dishes.isRecommended));
  }

  async getDishById(id: string): Promise<Dish | undefined> {
    const [dish] = await db.select().from(dishes).where(eq(dishes.id, id));
    return dish;
  }

  async createDish(dishData: InsertDish): Promise<Dish> {
    const [dish] = await db.insert(dishes).values(dishData).returning();
    return dish;
  }

  // Cart operations
  async getCartByUserId(userId: string): Promise<(CartItem & { dish: Dish })[]> {
    const items = await db
      .select({
        id: cartItems.id,
        userId: cartItems.userId,
        dishId: cartItems.dishId,
        quantity: cartItems.quantity,
        createdAt: cartItems.createdAt,
        dish: dishes,
      })
      .from(cartItems)
      .innerJoin(dishes, eq(cartItems.dishId, dishes.id))
      .where(eq(cartItems.userId, userId));
    
    return items;
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const [existingItem] = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.userId, item.userId), eq(cartItems.dishId, item.dishId)));

    if (existingItem) {
      // Update quantity
      const [updated] = await db
        .update(cartItems)
        .set({ quantity: existingItem.quantity + item.quantity })
        .where(eq(cartItems.id, existingItem.id))
        .returning();
      return updated;
    }

    const [cartItem] = await db.insert(cartItems).values(item).returning();
    return cartItem;
  }

  async updateCartItemQuantity(itemId: string, quantity: number): Promise<void> {
    await db
      .update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, itemId));
  }

  async removeFromCart(itemId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, itemId));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Order operations
  async createOrder(orderData: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(orderData).returning();
    return order;
  }

  async getOrdersByUserId(userId: string): Promise<Order[]> {
    return db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));
  }

  // Daily spin operations
  async canUserSpin(userId: string): Promise<boolean> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [lastSpin] = await db
      .select()
      .from(dailySpins)
      .where(and(eq(dailySpins.userId, userId), gte(dailySpins.spinDate, today)))
      .limit(1);

    return !lastSpin;
  }

  async createSpin(spinData: InsertDailySpin): Promise<DailySpin> {
    const [spin] = await db.insert(dailySpins).values(spinData).returning();
    return spin;
  }

  async getLastSpin(userId: string): Promise<DailySpin | undefined> {
    const [spin] = await db
      .select()
      .from(dailySpins)
      .where(eq(dailySpins.userId, userId))
      .orderBy(desc(dailySpins.spinDate))
      .limit(1);
    return spin;
  }
}

export const storage = new DatabaseStorage();
