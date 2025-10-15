import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import Stripe from "stripe";
import { insertCartItemSchema, insertDishSchema } from "@shared/schema";

// Initialize Stripe if keys are available
const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2023-10-16" })
  : null;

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

  // Dish routes
  app.get("/api/dishes", async (req, res) => {
    try {
      const dishes = await storage.getAllDishes();
      res.json(dishes);
    } catch (error) {
      console.error("Error fetching dishes:", error);
      res.status(500).json({ message: "Failed to fetch dishes" });
    }
  });

  app.post("/api/dishes", async (req, res) => {
    try {
      const dishData = insertDishSchema.parse(req.body);
      const dish = await storage.createDish(dishData);
      res.json(dish);
    } catch (error: any) {
      console.error("Error creating dish:", error);
      res.status(400).json({ message: error.message || "Failed to create dish" });
    }
  });

  // Cart routes
  app.get("/api/cart", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cart = await storage.getCartByUserId(userId);
      res.json(cart);
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post("/api/cart", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const itemData = insertCartItemSchema.parse({
        ...req.body,
        userId,
      });
      const item = await storage.addToCart(itemData);
      res.json(item);
    } catch (error: any) {
      console.error("Error adding to cart:", error);
      res.status(400).json({ message: error.message || "Failed to add to cart" });
    }
  });

  app.patch("/api/cart/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { quantity } = req.body;
      await storage.updateCartItemQuantity(id, quantity);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.removeFromCart(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  // Order routes
  app.get("/api/orders", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orders = await storage.getOrdersByUserId(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post("/api/orders", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { items, totalAmount, tokensUsed, discountAmount } = req.body;
      
      const order = await storage.createOrder({
        userId,
        items,
        totalAmount,
        tokensUsed: tokensUsed || 0,
        discountAmount: discountAmount || "0",
        paymentStatus: "completed",
      });

      // Award tokens (10% of order value)
      const tokensEarned = Math.floor(parseFloat(totalAmount) * 0.1);
      const user = await storage.getUser(userId);
      if (user) {
        const newTokenBalance = (user.tokens || 0) + tokensEarned - (tokensUsed || 0);
        await storage.updateUserTokens(userId, newTokenBalance);
      }

      // Clear cart
      await storage.clearCart(userId);

      res.json(order);
    } catch (error: any) {
      console.error("Error creating order:", error);
      res.status(400).json({ message: error.message || "Failed to create order" });
    }
  });

  // Spin routes
  app.get("/api/spin/can-spin", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const canSpin = await storage.canUserSpin(userId);
      
      let nextSpinTime = null;
      if (!canSpin) {
        const lastSpin = await storage.getLastSpin(userId);
        if (lastSpin) {
          const tomorrow = new Date(lastSpin.spinDate);
          tomorrow.setDate(tomorrow.getDate() + 1);
          const now = new Date();
          const diff = tomorrow.getTime() - now.getTime();
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          nextSpinTime = `${hours}h ${minutes}m`;
        }
      }

      res.json({ canSpin, nextSpinTime });
    } catch (error) {
      console.error("Error checking spin:", error);
      res.status(500).json({ message: "Failed to check spin status" });
    }
  });

  app.post("/api/spin", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const canSpin = await storage.canUserSpin(userId);

      if (!canSpin) {
        return res.status(400).json({ message: "You've already spun today" });
      }

      // Random prize selection
      const prizes = [
        { prize: "tokens-5", value: 5 },
        { prize: "tokens-10", value: 10 },
        { prize: "tokens-25", value: 25 },
        { prize: "tokens-50", value: 50 },
        { prize: "discount-5", value: 5 },
        { prize: "discount-10", value: 10 },
        { prize: "discount-15", value: 15 },
        { prize: "discount-20", value: 20 },
      ];

      const randomPrize = prizes[Math.floor(Math.random() * prizes.length)];

      // Create spin record
      await storage.createSpin({
        userId,
        prize: randomPrize.prize,
        prizeValue: randomPrize.value,
      });

      // Award tokens if applicable
      if (randomPrize.prize.startsWith("tokens-")) {
        const user = await storage.getUser(userId);
        if (user) {
          await storage.updateUserTokens(userId, (user.tokens || 0) + randomPrize.value);
        }
      }

      res.json(randomPrize);
    } catch (error) {
      console.error("Error spinning:", error);
      res.status(500).json({ message: "Failed to spin" });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", isAuthenticated, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe is not configured" });
    }

    try {
      const { amount, tokensUsed = 0 } = req.body;
      const userId = req.user.claims.sub;

      // Get cart items for order
      const cart = await storage.getCartByUserId(userId);
      const items = cart.map(item => ({
        dishId: item.dishId,
        dishName: item.dish.name,
        quantity: item.quantity,
        price: item.dish.price,
      }));

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          userId,
          tokensUsed: tokensUsed.toString(),
          items: JSON.stringify(items),
        },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
