import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Coins, ShoppingBag, Gift } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-[700px] flex items-center justify-center overflow-hidden">
        {/* Background with overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 to-black/50 z-10"></div>
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1200&h=800&fit=crop)',
          }}
        ></div>

        {/* Content */}
        <div className="relative z-20 max-w-4xl mx-auto px-6 text-center space-y-8">
          <h1 className="text-6xl lg:text-7xl font-bold text-white leading-tight">
            Premium Rice Bowls<br />
            <span className="text-primary">Delivered Fresh</span>
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Experience the finest biryani, pulao, and fried rice. Spin daily for tokens and exclusive discounts.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              asChild 
              size="lg" 
              className="px-12 py-6 text-lg rounded-full"
              data-testid="button-get-started"
            >
              <a href="/api/login">Get Started</a>
            </Button>
            <Button 
              asChild 
              variant="outline" 
              size="lg" 
              className="px-12 py-6 text-lg rounded-full bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20"
              data-testid="button-view-menu"
            >
              <a href="/api/login">View Menu</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">Why Choose Zaiqa Bowls</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-white/10 hover-elevate active-elevate-2">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Premium Dishes</h3>
                <p className="text-muted-foreground">
                  Authentic biryani, pulao, and rice bowls made with finest ingredients
                </p>
              </CardContent>
            </Card>

            <Card className="border-white/10 hover-elevate active-elevate-2">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center">
                  <Coins className="w-6 h-6 text-gold" />
                </div>
                <h3 className="text-xl font-semibold">Earn Tokens</h3>
                <p className="text-muted-foreground">
                  Get tokens with every order and redeem for discounts
                </p>
              </CardContent>
            </Card>

            <Card className="border-white/10 hover-elevate active-elevate-2">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Gift className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Daily Spin</h3>
                <p className="text-muted-foreground">
                  Spin the wheel daily for exciting rewards and discounts
                </p>
              </CardContent>
            </Card>

            <Card className="border-white/10 hover-elevate active-elevate-2">
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-gold" />
                </div>
                <h3 className="text-xl font-semibold">Fast Delivery</h3>
                <p className="text-muted-foreground">
                  Hot and fresh meals delivered right to your doorstep
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl lg:text-5xl font-bold">
            Ready to Order?
          </h2>
          <p className="text-xl text-muted-foreground">
            Sign in to explore our menu, spin the wheel, and earn rewards
          </p>
          <Button 
            asChild 
            size="lg" 
            className="px-12 py-6 text-lg rounded-full"
            data-testid="button-sign-in"
          >
            <a href="/api/login">Sign In Now</a>
          </Button>
        </div>
      </section>
    </div>
  );
}
