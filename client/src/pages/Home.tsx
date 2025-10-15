import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import DishCard from "@/components/DishCard";
import SpinWheel from "@/components/SpinWheel";
import Navbar from "@/components/Navbar";
import CartSidebar from "@/components/CartSidebar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Gift, Loader2, Heart } from "lucide-react";
import type { Dish } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const [spinWheelOpen, setSpinWheelOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: dishes = [], isLoading } = useQuery<Dish[]>({
    queryKey: ["/api/dishes"],
  });

  const { data: favoriteDishIds = [] } = useQuery<string[]>({
    queryKey: ["/api/favorites"],
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: async (dishId: string) => {
      const isFavorite = favoriteDishIds.includes(dishId);
      if (isFavorite) {
        return apiRequest("DELETE", `/api/favorites/${dishId}`, {});
      } else {
        return apiRequest("POST", "/api/favorites", { dishId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: async (dish: Dish) => {
      return apiRequest("POST", "/api/cart", { dishId: dish.id, quantity: 1 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Added to cart",
        description: "Item added successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const categories = [
    { value: "all", label: "All Dishes" },
    { value: "biryani", label: "Biryani" },
    { value: "pulao", label: "Pulao" },
    { value: "fried-rice", label: "Fried Rice" },
    { value: "bowls", label: "Rice Bowls" },
  ];

  const filteredDishes = selectedCategory === "all" 
    ? dishes 
    : dishes.filter(dish => dish.category === selectedCategory);

  const favoriteDishes = dishes.filter(dish => favoriteDishIds.includes(dish.id));

  return (
    <>
      <Navbar onCartOpen={() => setCartOpen(true)} />
      
      <div className="pt-16 min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative min-h-[500px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 to-background z-10"></div>
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: 'url(https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=1200&h=600&fit=crop)',
            }}
          ></div>

          <div className="relative z-20 max-w-4xl mx-auto px-6 text-center space-y-6">
            <h1 className="text-5xl lg:text-6xl font-bold text-white">
              Welcome to <span className="text-primary">Zaiqa Bowls</span>
            </h1>
            <p className="text-xl text-white/90">
              Authentic rice bowls delivered fresh to your door
            </p>
            <Button 
              onClick={() => setSpinWheelOpen(true)}
              size="lg"
              className="gap-2 px-8 py-6 text-lg rounded-full animate-pulse-glow"
              data-testid="button-daily-spin"
            >
              <Gift className="w-5 h-5" />
              Daily Spin for Rewards
            </Button>
          </div>
        </section>

        {/* Favorites Section */}
        {favoriteDishes.length > 0 && (
          <section className="py-16 px-6 bg-card/30">
            <div className="max-w-7xl mx-auto space-y-8">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold flex items-center gap-2">
                    <Heart className="w-8 h-8 text-primary fill-primary" />
                    Your Favorites
                  </h2>
                  <p className="text-muted-foreground">Quick access to your favorite dishes</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteDishes.slice(0, 3).map((dish) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    onAddToCart={(dish) => addToCartMutation.mutate(dish)}
                    isFavorite={true}
                    onToggleFavorite={(dishId) => toggleFavoriteMutation.mutate(dishId)}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Menu Section */}
        <section className="py-16 lg:py-24 px-6">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-4xl lg:text-5xl font-bold">Our Menu</h2>
              <p className="text-xl text-muted-foreground">
                Explore our selection of premium rice dishes
              </p>
            </div>

            {/* Category Tabs */}
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
              <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-5 gap-2">
                {categories.map(cat => (
                  <TabsTrigger 
                    key={cat.value} 
                    value={cat.value}
                    data-testid={`tab-${cat.value}`}
                  >
                    {cat.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* Dishes Grid */}
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : filteredDishes.length === 0 ? (
              <div className="text-center py-12" data-testid="display-no-dishes">
                <p className="text-muted-foreground">No dishes available in this category</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDishes.map((dish) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    onAddToCart={(dish) => addToCartMutation.mutate(dish)}
                    isFavorite={favoriteDishIds.includes(dish.id)}
                    onToggleFavorite={(dishId) => toggleFavoriteMutation.mutate(dishId)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <SpinWheel open={spinWheelOpen} onClose={() => setSpinWheelOpen(false)} />
      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
