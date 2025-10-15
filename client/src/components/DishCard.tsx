import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Star, Heart, MessageSquare, Loader2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Dish, Review } from "@shared/schema";

interface DishCardProps {
  dish: Dish;
  onAddToCart: (dish: Dish) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (dishId: string) => void;
}

const reviewFormSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
});

function StarRating({ rating, onRatingChange, readonly = false }: { rating: number; onRatingChange?: (rating: number) => void; readonly?: boolean }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-4 h-4 ${star <= rating ? 'fill-gold text-gold' : 'text-muted-foreground'} ${!readonly && 'cursor-pointer hover:text-gold'}`}
          onClick={() => !readonly && onRatingChange?.(star)}
        />
      ))}
    </div>
  );
}

export default function DishCard({ dish, onAddToCart, isFavorite = false, onToggleFavorite }: DishCardProps) {
  const { toast } = useToast();
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);

  const { data: ratingData } = useQuery({
    queryKey: [`/api/dishes/${dish.id}/rating`],
  });

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: [`/api/dishes/${dish.id}/reviews`],
    enabled: reviewDialogOpen,
  });

  const reviewForm = useForm<z.infer<typeof reviewFormSchema>>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 5,
      comment: "",
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: async (data: z.infer<typeof reviewFormSchema>) => {
      return apiRequest("POST", "/api/reviews", {
        dishId: dish.id,
        ...data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/dishes/${dish.id}/reviews`] });
      queryClient.invalidateQueries({ queryKey: [`/api/dishes/${dish.id}/rating`] });
      setReviewDialogOpen(false);
      reviewForm.reset();
      toast({
        title: "Review submitted",
        description: "Thank you for your feedback!",
      });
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

  const averageRating = ratingData?.rating || 0;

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
        {onToggleFavorite && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-3 left-3 bg-black/50 backdrop-blur hover:bg-black/70"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(dish.id);
            }}
            data-testid={`button-favorite-${dish.id}`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-primary text-primary' : 'text-white'}`} />
          </Button>
        )}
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

          <div className="flex items-center gap-2">
            {averageRating > 0 && (
              <>
                <StarRating rating={Math.round(averageRating)} readonly />
                <span className="text-sm text-muted-foreground">
                  {averageRating.toFixed(1)}
                </span>
              </>
            )}
            <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1 ml-auto" data-testid={`button-reviews-${dish.id}`}>
                  <MessageSquare className="w-4 h-4" />
                  Reviews
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{dish.name} - Reviews</DialogTitle>
                </DialogHeader>
                
                <Form {...reviewForm}>
                  <form onSubmit={reviewForm.handleSubmit((data) => submitReviewMutation.mutate(data))} className="space-y-4 border-b border-white/10 pb-4">
                    <FormField
                      control={reviewForm.control}
                      name="rating"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Rating</FormLabel>
                          <FormControl>
                            <StarRating rating={field.value} onRatingChange={field.onChange} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={reviewForm.control}
                      name="comment"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Review (Optional)</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Share your thoughts about this dish..." {...field} data-testid="input-review-comment" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" disabled={submitReviewMutation.isPending} data-testid="button-submit-review">
                      {submitReviewMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Review'}
                    </Button>
                  </form>
                </Form>

                <div className="space-y-4">
                  <h3 className="font-semibold">All Reviews ({reviews.length})</h3>
                  {reviews.length === 0 ? (
                    <p className="text-center py-4 text-muted-foreground">No reviews yet. Be the first to review!</p>
                  ) : (
                    reviews.map((review) => (
                      <div key={review.id} className="p-4 border border-white/10 rounded-lg space-y-2" data-testid={`review-${review.id}`}>
                        <div className="flex items-center justify-between">
                          <StarRating rating={review.rating} readonly />
                          <span className="text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-muted-foreground">{review.comment}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </DialogContent>
            </Dialog>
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
