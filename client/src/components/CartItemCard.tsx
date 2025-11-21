import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CartItemWithProduct } from "@shared/schema";

interface CartItemCardProps {
  item: CartItemWithProduct;
}

export function CartItemCard({ item }: CartItemCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateQuantity = useMutation({
    mutationFn: async (quantity: number) => {
      return apiRequest("PATCH", `/api/cart/${item.id}`, { quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update quantity. Please try again.",
        variant: "destructive",
      });
    },
  });

  const removeItem = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", `/api/cart/${item.id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Removed from cart",
        description: `${item.product.name} has been removed from your cart.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const subtotal = parseFloat(item.product.price) * item.quantity;

  return (
    <Card data-testid={`card-cart-item-${item.id}`}>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="w-20 h-20 bg-muted rounded-md overflow-hidden flex-shrink-0">
            <img
              src={item.product.imageUrl}
              alt={item.product.name}
              className="w-full h-full object-cover"
              data-testid={`img-cart-item-${item.id}`}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start gap-2 mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate" data-testid={`text-cart-item-name-${item.id}`}>
                  {item.product.name}
                </h3>
                <p className="text-sm text-muted-foreground font-mono" data-testid={`text-cart-item-price-${item.id}`}>
                  ${parseFloat(item.product.price).toFixed(2)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeItem.mutate()}
                disabled={removeItem.isPending}
                data-testid={`button-remove-cart-item-${item.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex justify-between items-center gap-4">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => updateQuantity.mutate(item.quantity - 1)}
                  disabled={item.quantity <= 1 || updateQuantity.isPending}
                  data-testid={`button-decrease-quantity-${item.id}`}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="font-medium w-8 text-center" data-testid={`text-cart-item-quantity-${item.id}`}>
                  {item.quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => updateQuantity.mutate(item.quantity + 1)}
                  disabled={updateQuantity.isPending}
                  data-testid={`button-increase-quantity-${item.id}`}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>

              <p className="font-semibold font-mono" data-testid={`text-cart-item-subtotal-${item.id}`}>
                ${subtotal.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
