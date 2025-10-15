import {
  users,
  dishes,
  cartItems,
  orders,
  dailySpins,
  favorites,
  deliveryAddresses,
  reviews,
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
  type Favorite,
  type InsertFavorite,
  type DeliveryAddress,
  type InsertDeliveryAddress,
  type Review,
  type InsertReview,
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
  updateDish(id: string, dish: Partial<InsertDish>): Promise<Dish>;
  deleteDish(id: string): Promise<void>;

  // Cart operations
  getCartByUserId(userId: string): Promise<(CartItem & { dish: Dish })[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItemQuantity(itemId: string, quantity: number): Promise<void>;
  removeFromCart(itemId: string): Promise<void>;
  clearCart(userId: string): Promise<void>;

  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrdersByUserId(userId: string): Promise<Order[]>;
  updateOrderStatus(orderId: string, status: string): Promise<Order>;
  getAllOrders(): Promise<Order[]>;

  // Daily spin operations
  canUserSpin(userId: string): Promise<boolean>;
  createSpin(spin: InsertDailySpin): Promise<DailySpin>;
  getLastSpin(userId: string): Promise<DailySpin | undefined>;

  // Favorite operations
  getUserFavorites(userId: string): Promise<string[]>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(userId: string, dishId: string): Promise<void>;
  isFavorite(userId: string, dishId: string): Promise<boolean>;

  // Delivery address operations
  getUserAddresses(userId: string): Promise<DeliveryAddress[]>;
  createAddress(address: InsertDeliveryAddress): Promise<DeliveryAddress>;
  updateAddress(id: string, address: Partial<InsertDeliveryAddress>): Promise<DeliveryAddress>;
  deleteAddress(id: string): Promise<void>;
  setDefaultAddress(userId: string, addressId: string): Promise<void>;

  // Review operations
  getDishReviews(dishId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  getDishAverageRating(dishId: string): Promise<number>;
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

  async updateDish(id: string, dishData: Partial<InsertDish>): Promise<Dish> {
    const [updated] = await db
      .update(dishes)
      .set(dishData)
      .where(eq(dishes.id, id))
      .returning();
    return updated;
  }

  async deleteDish(id: string): Promise<void> {
    await db.delete(dishes).where(eq(dishes.id, id));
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

  async updateOrderStatus(orderId: string, status: string): Promise<Order> {
    const [updated] = await db
      .update(orders)
      .set({ orderStatus: status, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning();
    return updated;
  }

  async getAllOrders(): Promise<Order[]> {
    return db
      .select()
      .from(orders)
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

  // Favorite operations
  async getUserFavorites(userId: string): Promise<string[]> {
    const userFavorites = await db
      .select({ dishId: favorites.dishId })
      .from(favorites)
      .where(eq(favorites.userId, userId));
    return userFavorites.map(f => f.dishId);
  }

  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const [fav] = await db.insert(favorites).values(favorite).returning();
    return fav;
  }

  async removeFavorite(userId: string, dishId: string): Promise<void> {
    await db
      .delete(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.dishId, dishId)));
  }

  async isFavorite(userId: string, dishId: string): Promise<boolean> {
    const [fav] = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.dishId, dishId)))
      .limit(1);
    return !!fav;
  }

  // Delivery address operations
  async getUserAddresses(userId: string): Promise<DeliveryAddress[]> {
    return await db
      .select()
      .from(deliveryAddresses)
      .where(eq(deliveryAddresses.userId, userId))
      .orderBy(desc(deliveryAddresses.isDefault));
  }

  async createAddress(address: InsertDeliveryAddress): Promise<DeliveryAddress> {
    const [newAddress] = await db.insert(deliveryAddresses).values(address).returning();
    return newAddress;
  }

  async updateAddress(id: string, address: Partial<InsertDeliveryAddress>): Promise<DeliveryAddress> {
    const [updated] = await db
      .update(deliveryAddresses)
      .set(address)
      .where(eq(deliveryAddresses.id, id))
      .returning();
    return updated;
  }

  async deleteAddress(id: string): Promise<void> {
    await db.delete(deliveryAddresses).where(eq(deliveryAddresses.id, id));
  }

  async setDefaultAddress(userId: string, addressId: string): Promise<void> {
    await db
      .update(deliveryAddresses)
      .set({ isDefault: false })
      .where(eq(deliveryAddresses.userId, userId));
    
    await db
      .update(deliveryAddresses)
      .set({ isDefault: true })
      .where(and(eq(deliveryAddresses.id, addressId), eq(deliveryAddresses.userId, userId)));
  }

  // Review operations
  async getDishReviews(dishId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.dishId, dishId))
      .orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getDishAverageRating(dishId: string): Promise<number> {
    const dishReviews = await this.getDishReviews(dishId);
    if (dishReviews.length === 0) return 0;
    const sum = dishReviews.reduce((acc, review) => acc + review.rating, 0);
    return Math.round((sum / dishReviews.length) * 10) / 10; // round to 1 decimal
  }
}

export const storage = new DatabaseStorage();
