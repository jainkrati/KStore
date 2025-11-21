import { ShoppingCart, Store } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useQuery } from "@tanstack/react-query";
import type { CartItemWithProduct } from "@shared/schema";

export function Header() {
  const [location] = useLocation();
  
  const { data: cartItems = [] } = useQuery<CartItemWithProduct[]>({
    queryKey: ["/api/cart"],
  });

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 bg-background border-b">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link href="/" data-testid="link-home">
            <Button variant="ghost" size="sm" className="gap-2 px-3">
              <Store className="h-5 w-5" />
              <span className="font-semibold text-lg hidden sm:inline">Store</span>
            </Button>
          </Link>

          <nav className="flex items-center gap-2">
            <Link href="/" data-testid="link-shop">
              <Button
                variant={location === "/" ? "secondary" : "ghost"}
                size="sm"
              >
                Shop
              </Button>
            </Link>
            <Link href="/admin" data-testid="link-admin">
              <Button
                variant={location === "/admin" ? "secondary" : "ghost"}
                size="sm"
              >
                Admin
              </Button>
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/cart" data-testid="link-cart">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 min-w-5 flex items-center justify-center px-1 text-xs"
                    data-testid="badge-cart-count"
                  >
                    {totalItems}
                  </Badge>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
