import { Link, useLocation } from "wouter";
import { ShoppingCart, Coins, User, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function Navbar({ onCartOpen }: { onCartOpen: () => void }) {
  const { isAuthenticated, user } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch cart items count
  const { data: cartItems = [] } = useQuery({
    queryKey: ["/api/cart"],
    enabled: isAuthenticated,
  });

  const cartCount = Array.isArray(cartItems) ? cartItems.reduce((sum: number, item: any) => sum + item.quantity, 0) : 0;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/">
            <a className="text-2xl font-bold text-white hover-elevate active-elevate-2 transition-colors" data-testid="link-home">
              Zaiqa <span className="text-primary">Bowls</span>
            </a>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/menu">
              <a 
                className={`text-sm font-medium transition-colors hover:text-primary ${location === '/menu' ? 'text-primary' : 'text-foreground'}`}
                data-testid="link-menu"
              >
                Menu
              </a>
            </Link>
            {isAuthenticated && (
              <>
                <Link href="/profile">
                  <a 
                    className={`text-sm font-medium transition-colors hover:text-primary ${location === '/profile' ? 'text-primary' : 'text-foreground'}`}
                    data-testid="link-profile"
                  >
                    Profile
                  </a>
                </Link>
              </>
            )}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                {/* Token Display */}
                <div className="hidden sm:flex items-center gap-2 bg-gold/10 border border-gold/20 rounded-full px-4 py-2" data-testid="display-tokens">
                  <Coins className="w-4 h-4 text-gold" />
                  <span className="font-mono text-sm font-semibold text-gold">{user?.tokens || 0}</span>
                </div>

                {/* Cart Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onCartOpen}
                  className="relative"
                  data-testid="button-cart"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-primary text-primary-foreground" data-testid="badge-cart-count">
                      {cartCount}
                    </Badge>
                  )}
                </Button>

                {/* Profile Button */}
                <Link href="/profile">
                  <Button variant="ghost" size="icon" data-testid="button-profile">
                    <User className="w-5 h-5" />
                  </Button>
                </Link>

                {/* Mobile Menu */}
                <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                  <SheetTrigger asChild className="md:hidden">
                    <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                      {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </Button>
                  </SheetTrigger>
                  <SheetContent>
                    <div className="flex flex-col gap-4 mt-8">
                      <div className="flex items-center gap-2 bg-gold/10 border border-gold/20 rounded-full px-4 py-2 w-fit">
                        <Coins className="w-4 h-4 text-gold" />
                        <span className="font-mono text-sm font-semibold text-gold">{user?.tokens || 0}</span>
                      </div>
                      <Link href="/menu">
                        <a className="text-lg font-medium" onClick={() => setMobileMenuOpen(false)} data-testid="link-menu-mobile">
                          Menu
                        </a>
                      </Link>
                      <Link href="/profile">
                        <a className="text-lg font-medium" onClick={() => setMobileMenuOpen(false)} data-testid="link-profile-mobile">
                          Profile
                        </a>
                      </Link>
                      <a 
                        href="/api/logout" 
                        className="text-lg font-medium text-destructive"
                        data-testid="link-logout-mobile"
                      >
                        Logout
                      </a>
                    </div>
                  </SheetContent>
                </Sheet>
              </>
            ) : (
              <Button asChild data-testid="button-login">
                <a href="/api/login">Sign In</a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
