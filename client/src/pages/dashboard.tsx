import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, TrendingDown, Truck, History, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import type { Product, Transaction } from "@shared/schema";

type DashboardStats = {
  totalProducts: number;
  lowStockCount: number;
  totalSuppliers: number;
  recentTransactions: number;
};

type LowStockProduct = Product & { supplier: { name: string } | null };

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: lowStockProducts, isLoading: lowStockLoading } = useQuery<LowStockProduct[]>({
    queryKey: ["/api/dashboard/low-stock"],
  });

  const { data: categoryData } = useQuery<{ category: string; count: number }[]>({
    queryKey: ["/api/dashboard/category-distribution"],
  });

  const { data: recentActivity } = useQuery<Array<Transaction & { product: { name: string } }>>({
    queryKey: ["/api/dashboard/recent-activity"],
  });

  const statCards = [
    {
      title: "Total Products",
      value: stats?.totalProducts || 0,
      icon: Package,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
      testId: "stat-total-products",
    },
    {
      title: "Low Stock Alerts",
      value: stats?.lowStockCount || 0,
      icon: AlertTriangle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      testId: "stat-low-stock",
    },
    {
      title: "Active Suppliers",
      value: stats?.totalSuppliers || 0,
      icon: Truck,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
      testId: "stat-suppliers",
    },
    {
      title: "Today's Transactions",
      value: stats?.recentTransactions || 0,
      icon: History,
      color: "text-chart-3",
      bgColor: "bg-chart-3/10",
      testId: "stat-transactions",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-h1">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Overview of your inventory and recent activity
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="hover-elevate">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  {statsLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <p className="text-3xl font-bold" data-testid={stat.testId}>
                      {stat.value}
                    </p>
                  )}
                </div>
                <div className={`h-12 w-12 rounded-md ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Category Distribution Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-h3">Products by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData && categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="category"
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No category data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-h3">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity && recentActivity.length > 0 ? (
                recentActivity.slice(0, 5).map((transaction) => (
                  <div key={transaction.id} className="flex items-start gap-3" data-testid={`activity-${transaction.id}`}>
                    <div className={`mt-0.5 h-2 w-2 rounded-full ${transaction.type === 'in' ? 'bg-chart-2' : 'bg-destructive'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{transaction.product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {transaction.type === 'in' ? '+' : '-'}{transaction.quantity} units
                      </p>
                    </div>
                    <Badge variant={transaction.type === 'in' ? 'default' : 'destructive'} className="text-xs">
                      {transaction.type}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No recent activity
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      {lowStockProducts && lowStockProducts.length > 0 && (
        <Card className="border-destructive/20 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-h3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockProducts.slice(0, 5).map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 rounded-md bg-background border border-border"
                  data-testid={`low-stock-${product.id}`}
                >
                  <div className="flex-1">
                    <p className="font-medium font-mono text-sm">{product.productCode}</p>
                    <p className="text-sm">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.supplier?.name || "No supplier"}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="destructive" className="font-mono">
                      {product.quantity} left
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      Threshold: {product.lowStockThreshold}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
