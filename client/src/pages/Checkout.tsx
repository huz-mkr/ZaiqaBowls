import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, CheckCircle } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY 
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)
  : null;

function CheckoutForm({ total, tokensToUse }: { total: number; tokensToUse: number }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + "/checkout/success",
      },
      redirect: "if_required",
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsProcessing(false);
    } else {
      toast({
        title: "Payment Successful",
        description: "Your order has been placed!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        className="w-full" 
        size="lg"
        disabled={!stripe || isProcessing}
        data-testid="button-place-order"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          `Place Order - $${total.toFixed(2)}`
        )}
      </Button>
    </form>
  );
}

export default function Checkout() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const [clientSecret, setClientSecret] = useState("");
  const [tokensToUse, setTokensToUse] = useState(0);
  const [useTokens, setUseTokens] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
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
  }, [isAuthenticated, authLoading, toast]);

  const { data: cartItems = [] } = useQuery({
    queryKey: ["/api/cart"],
  });

  const subtotal = Array.isArray(cartItems) ? cartItems.reduce((sum: number, item: any) => {
    return sum + (parseFloat(item.dish.price) * item.quantity);
  }, 0) : 0;

  const tokenDiscount = useTokens ? Math.min(tokensToUse * 0.1, subtotal * 0.5) : 0; // $0.10 per token, max 50% discount
  const total = Math.max(subtotal - tokenDiscount, 0);

  const createPaymentIntent = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/create-payment-intent", { 
        amount: total,
        tokensUsed: useTokens ? tokensToUse : 0 
      });
    },
    onSuccess: (data: any) => {
      setClientSecret(data.clientSecret);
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

  useEffect(() => {
    if (cartItems.length > 0 && total > 0) {
      createPaymentIntent.mutate();
    }
  }, [total, useTokens, tokensToUse]);

  if (authLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <>
        <Navbar onCartOpen={() => {}} />
        <div className="pt-16 min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-4" data-testid="display-empty-cart">
            <p className="text-xl text-muted-foreground">Your cart is empty</p>
            <Button asChild>
              <a href="/">Browse Menu</a>
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar onCartOpen={() => {}} />
      <div className="pt-16 min-h-screen bg-background py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-8">Checkout</h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cartItems.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center" data-testid={`checkout-item-${item.id}`}>
                    <div className="flex gap-3">
                      <img src={item.dish.imageUrl} alt={item.dish.name} className="w-16 h-16 object-cover rounded" />
                      <div>
                        <p className="font-semibold">{item.dish.name}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-mono">${(parseFloat(item.dish.price) * item.quantity).toFixed(2)}</p>
                  </div>
                ))}

                <div className="border-t border-white/10 pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono" data-testid="text-subtotal">${subtotal.toFixed(2)}</span>
                  </div>
                  
                  {user && user.tokens > 0 && (
                    <div className="space-y-2 p-4 bg-gold/5 border border-gold/20 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="use-tokens" 
                          checked={useTokens}
                          onCheckedChange={(checked) => {
                            setUseTokens(checked as boolean);
                            if (checked) {
                              setTokensToUse(Math.min(user.tokens, Math.floor(subtotal * 5))); // max 50% discount
                            }
                          }}
                          data-testid="checkbox-use-tokens"
                        />
                        <Label htmlFor="use-tokens" className="text-sm">
                          Use tokens (You have {user.tokens} tokens)
                        </Label>
                      </div>
                      {useTokens && (
                        <div className="space-y-2">
                          <Label htmlFor="tokens" className="text-sm">Tokens to use</Label>
                          <Input
                            id="tokens"
                            type="number"
                            value={tokensToUse}
                            onChange={(e) => setTokensToUse(Math.min(parseInt(e.target.value) || 0, user.tokens))}
                            max={user.tokens}
                            min={0}
                            data-testid="input-tokens"
                          />
                          <p className="text-xs text-muted-foreground">
                            Token value: ${tokenDiscount.toFixed(2)}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {tokenDiscount > 0 && (
                    <div className="flex justify-between text-gold">
                      <span>Token Discount</span>
                      <span className="font-mono" data-testid="text-token-discount">-${tokenDiscount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-white/10">
                    <span>Total</span>
                    <span className="font-mono text-primary" data-testid="text-total">${total.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Details</CardTitle>
              </CardHeader>
              <CardContent>
                {!stripePromise ? (
                  <div className="text-center py-8 space-y-4">
                    <p className="text-destructive">Stripe is not configured</p>
                    <p className="text-sm text-muted-foreground">
                      Please add your Stripe API keys to enable payments
                    </p>
                  </div>
                ) : !clientSecret ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <Elements stripe={stripePromise} options={{ clientSecret }}>
                    <CheckoutForm total={total} tokensToUse={useTokens ? tokensToUse : 0} />
                  </Elements>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
