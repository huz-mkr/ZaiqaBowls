import { storage } from "./storage";

const dishes = [
  {
    name: "Chicken Biryani",
    description: "Aromatic basmati rice layered with tender chicken, fragrant spices, and saffron. A classic favorite.",
    price: "14.99",
    category: "biryani",
    imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&h=600&fit=crop",
    isPopular: true,
    isRecommended: true,
  },
  {
    name: "Mutton Biryani",
    description: "Rich and flavorful biryani with succulent mutton pieces, slow-cooked to perfection.",
    price: "16.99",
    category: "biryani",
    imageUrl: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&h=600&fit=crop",
    isPopular: true,
    isRecommended: false,
  },
  {
    name: "Vegetable Biryani",
    description: "Colorful medley of fresh vegetables with aromatic rice and authentic spices.",
    price: "11.99",
    category: "biryani",
    imageUrl: "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=600&h=600&fit=crop",
    isPopular: false,
    isRecommended: true,
  },
  {
    name: "Chicken Pulao",
    description: "Light and fragrant rice dish with tender chicken and whole spices.",
    price: "12.99",
    category: "pulao",
    imageUrl: "https://images.unsplash.com/photo-1599043513900-ed6fe01d3833?w=600&h=600&fit=crop",
    isPopular: false,
    isRecommended: false,
  },
  {
    name: "Vegetable Pulao",
    description: "Aromatic rice with seasonal vegetables, perfect for a lighter meal.",
    price: "9.99",
    category: "pulao",
    imageUrl: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?w=600&h=600&fit=crop",
    isPopular: false,
    isRecommended: false,
  },
  {
    name: "Egg Fried Rice",
    description: "Classic fried rice with scrambled eggs, vegetables, and soy sauce.",
    price: "10.99",
    category: "fried-rice",
    imageUrl: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&h=600&fit=crop",
    isPopular: true,
    isRecommended: false,
  },
  {
    name: "Chicken Fried Rice",
    description: "Wok-tossed rice with chicken, vegetables, and Asian spices.",
    price: "12.99",
    category: "fried-rice",
    imageUrl: "https://images.unsplash.com/photo-1516684732162-798a0062be99?w=600&h=600&fit=crop",
    isPopular: false,
    isRecommended: true,
  },
  {
    name: "Shrimp Fried Rice",
    description: "Succulent shrimp with perfectly fried rice and crisp vegetables.",
    price: "15.99",
    category: "fried-rice",
    imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&h=600&fit=crop",
    isPopular: false,
    isRecommended: false,
  },
  {
    name: "Prawn Biryani",
    description: "Delicate prawns layered with aromatic basmati rice and coastal spices.",
    price: "17.99",
    category: "biryani",
    imageUrl: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&h=600&fit=crop",
    isPopular: false,
    isRecommended: true,
  },
  {
    name: "Hyderabadi Dum Biryani",
    description: "Authentic Hyderabadi style biryani cooked in dum with aromatic spices.",
    price: "15.99",
    category: "biryani",
    imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&h=600&fit=crop",
    isPopular: true,
    isRecommended: false,
  },
  {
    name: "Paneer Tikka Bowl",
    description: "Grilled paneer tikka served over fragrant rice with vegetables.",
    price: "13.99",
    category: "bowls",
    imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&h=600&fit=crop",
    isPopular: false,
    isRecommended: true,
  },
  {
    name: "Chicken Tikka Rice Bowl",
    description: "Tender chicken tikka pieces over basmati rice with mint chutney.",
    price: "14.99",
    category: "bowls",
    imageUrl: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&h=600&fit=crop",
    isPopular: true,
    isRecommended: true,
  },
];

async function seed() {
  console.log("Starting database seed...");
  
  try {
    for (const dish of dishes) {
      await storage.createDish(dish);
      console.log(`Created dish: ${dish.name}`);
    }
    
    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
  
  process.exit(0);
}

seed();
