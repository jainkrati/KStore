import { useState, useEffect } from "react";
import { Check, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface CartSummaryProps {
  subtotal: number;
  itemsCount: number;
}

const DISCOUNT_PERCENTAGE = 10;

export function CartSummary({ subtotal, itemsCount }: CartSummaryProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscountCode, setAppliedDiscountCode] = useState<string | null>(null);

  useEffect(() => {
    if (appliedDiscountCode && subtotal === 0) {
      setAppliedDiscountCode(null);
      setDiscountCode("");
    }
  }, [subtotal, appliedDiscountCode]);

  const verifyDiscount = useMutation({
    mutationFn: async (code: string) => {
      return apiRequest("POST", "/api/discount/verify", { code });
    },
    onSuccess: (data: { valid: boolean; discount?: number }) => {
      if (data.valid && data.discount) {
        setAppliedDiscountCode(discountCode.trim().toUpperCase());
        toast({
          title: "Discount applied!",
          description: `${data.discount}% discount has been applied to your order.`,
        });
      } else {
        setAppliedDiscountCode(null);
        toast({
          title: "Invalid code",
          description: "This discount code is not valid or has already been used.",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      setAppliedDiscountCode(null);
      toast({
        title: "Error",
        description: "Failed to verify discount code. Please try again.",
        variant: "destructive",
      });
    },
  });

  const checkout = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/checkout", {
        discountCode: appliedDiscountCode || undefined,
      });
    },
    onSuccess: (data: { orderId: string; orderNumber: number }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/analytics"] });
      toast({
        title: "Order placed successfully!",
        description: `Your order #${data.orderNumber} has been confirmed.`,
      });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Checkout failed",
        description: "Failed to complete your order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleApplyDiscount = () => {
    if (discountCode.trim()) {
      verifyDiscount.mutate(discountCode.trim().toUpperCase());
    }
  };

  const handleRemoveDiscount = () => {
    setAppliedDiscountCode(null);
    setDiscountCode("");
  };

  const discountAmount = appliedDiscountCode ? subtotal * (DISCOUNT_PERCENTAGE / 100) : 0;
  const total = subtotal - discountAmount;

  return (
    <Card className="sticky top-20" data-testid="card-cart-summary">
      <CardHeader>
        <CardTitle className="text-xl">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Items ({itemsCount})</span>
            <span className="font-mono" data-testid="text-subtotal">
              ${subtotal.toFixed(2)}
            </span>
          </div>

          {appliedDiscountCode && (
            <div className="flex justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Discount</span>
                <Badge variant="secondary" className="gap-1">
                  <Tag className="h-3 w-3" />
                  <span className="font-mono text-xs">{appliedDiscountCode}</span>
                </Badge>
              </div>
              <span className="font-mono text-destructive" data-testid="text-discount-amount">
                -${discountAmount.toFixed(2)}
              </span>
            </div>
          )}

          <Separator />

          <div className="flex justify-between">
            <span className="font-semibold">Total</span>
            <span className="font-bold text-2xl font-mono" data-testid="text-total">
              ${total.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-medium">Discount Code</label>
          {appliedDiscountCode ? (
            <div className="flex items-center justify-between p-3 bg-muted rounded-md">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                <span className="font-mono font-medium">{appliedDiscountCode}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemoveDiscount}
                data-testid="button-remove-discount"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                placeholder="Enter code"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                className="font-mono uppercase"
                data-testid="input-discount-code"
              />
              <Button
                variant="outline"
                onClick={handleApplyDiscount}
                disabled={!discountCode.trim() || verifyDiscount.isPending}
                data-testid="button-apply-discount"
              >
                {verifyDiscount.isPending ? "Verifying..." : "Apply"}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          size="lg"
          onClick={() => checkout.mutate()}
          disabled={checkout.isPending || itemsCount === 0}
          data-testid="button-checkout"
        >
          {checkout.isPending ? "Processing..." : "Proceed to Checkout"}
        </Button>
      </CardFooter>
    </Card>
  );
}
