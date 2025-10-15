import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Star } from "lucide-react";
import type { Dish } from "@shared/schema";

interface DishCardProps {
  dish: Dish;
  onAddToCart: (dish: Dish) => void;
}

export default function DishCard({ dish, onAddToCart }: DishCardProps) {
  return (
    <Card 
      className="group overflow-hidden border border-white/10 bg-card hover:scale-[1.02] transition-all duration-300 hover:shadow-[0_0_20px_hsl(0_72%_51%/0.3)]"
      data-testid={`card-dish-${dish.id}`}
    >
      <div className="aspect-square relative overflow-hidden">
        <img 
          src={dish.imageUrl} 
          alt={dish.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        {dish.isPopular && (
          <Badge className="absolute top-3 right-3 bg-gold text-gold-foreground border-gold/20" data-testid={`badge-popular-${dish.id}`}>
            <Star className="w-3 h-3 mr-1 fill-current" />
            Popular
          </Badge>
        )}
        {dish.isRecommended && !dish.isPopular && (
          <Badge className="absolute top-3 right-3 bg-primary/20 text-primary border-primary/30" data-testid={`badge-recommended-${dish.id}`}>
            Recommended
          </Badge>
        )}
      </div>
      <CardContent className="p-6">
        <div className="space-y-3">
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-1" data-testid={`text-dish-name-${dish.id}`}>
              {dish.name}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-dish-description-${dish.id}`}>
              {dish.description}
            </p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-2xl font-mono font-bold text-primary" data-testid={`text-dish-price-${dish.id}`}>
              ${dish.price}
            </span>
            <Button 
              onClick={() => onAddToCart(dish)}
              size="default"
              className="gap-2"
              data-testid={`button-add-to-cart-${dish.id}`}
            >
              <Plus className="w-4 h-4" />
              Add to Cart
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
