import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Package, DollarSign, Ticket, TrendingUp, Copy, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { DiscountCode, OrderWithItems } from "@shared/schema";

interface AnalyticsData {
  totalOrders: number;
  totalItemsPurchased: number;
  totalRevenue: string;
  totalDiscountAmount: string;
  discountCodes: DiscountCode[];
  recentOrders: OrderWithItems[];
}

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/admin/analytics"],
  });

  const generateDiscount = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/admin/discount", {});
    },
    onSuccess: (data: { code?: string; message: string }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/analytics"] });
      toast({
        title: data.code ? "Discount code generated!" : "Cannot generate code",
        description: data.message,
        variant: data.code ? "default" : "destructive",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate discount code.",
        variant: "destructive",
      });
    },
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Discount code copied to clipboard.",
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-12">
        <Skeleton className="h-10 w-64 mb-8" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage discount codes and view analytics
          </p>
        </div>
        <Button
          onClick={() => generateDiscount.mutate()}
          disabled={generateDiscount.isPending}
          data-testid="button-generate-discount"
          size="lg"
        >
          {generateDiscount.isPending ? "Generating..." : "Generate Discount Code"}
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <Card data-testid="card-metric-orders">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-total-orders">
              {analytics?.totalOrders || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              All time orders
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-metric-items">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Items Purchased</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-total-items">
              {analytics?.totalItemsPurchased || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Total units sold
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-metric-revenue">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono" data-testid="text-total-revenue">
              ${analytics?.totalRevenue || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Gross sales
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-metric-discounts">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Discounts</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono" data-testid="text-total-discount-amount">
              ${analytics?.totalDiscountAmount || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Total savings given
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card data-testid="card-discount-codes">
          <CardHeader>
            <CardTitle>Discount Codes</CardTitle>
            <CardDescription>
              All generated discount codes and their status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!analytics?.discountCodes || analytics.discountCodes.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No discount codes generated yet
              </div>
            ) : (
              <div className="space-y-3" data-testid="list-discount-codes">
                {analytics.discountCodes.map((code) => (
                  <div
                    key={code.id}
                    className="flex items-center justify-between p-4 border rounded-md hover-elevate"
                    data-testid={`discount-code-${code.code}`}
                  >
                    <div className="flex items-center gap-3">
                      {code.isUsed ? (
                        <XCircle className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                      ) : code.isActive ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                      ) : (
                        <XCircle className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <code className="font-mono font-semibold text-lg">
                            {code.code}
                          </code>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => copyToClipboard(code.code)}
                            data-testid={`button-copy-${code.code}`}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Order #{code.generatedForOrderNumber}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={code.isUsed ? "secondary" : code.isActive ? "default" : "secondary"}
                      data-testid={`badge-status-${code.code}`}
                    >
                      {code.isUsed ? "Used" : code.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-recent-orders">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>
              Latest customer orders
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!analytics?.recentOrders || analytics.recentOrders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No orders yet
              </div>
            ) : (
              <div className="space-y-4" data-testid="list-recent-orders">
                {analytics.recentOrders.map((order) => (
                  <div key={order.id} className="space-y-2" data-testid={`order-${order.orderNumber}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold">Order #{order.orderNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          {order.itemsCount} {order.itemsCount === 1 ? "item" : "items"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold">
                          ${parseFloat(order.total).toFixed(2)}
                        </p>
                        {order.discountCodeUsed && (
                          <Badge variant="secondary" className="mt-1">
                            <Ticket className="h-3 w-3 mr-1" />
                            {order.discountCodeUsed}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Separator />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
