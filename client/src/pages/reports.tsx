import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileBarChart, TrendingUp, Package, Truck } from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

type CategoryReport = {
  category: string;
  totalProducts: number;
  totalValue: number;
  avgPrice: number;
};

type SupplierReport = {
  supplierId: string;
  supplierName: string;
  productCount: number;
  totalValue: number;
};

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

export default function Reports() {
  const { data: categoryReport } = useQuery<CategoryReport[]>({
    queryKey: ["/api/reports/category"],
  });

  const { data: supplierReport } = useQuery<SupplierReport[]>({
    queryKey: ["/api/reports/supplier"],
  });

  const { data: stockTrend } = useQuery<{ date: string; totalStock: number }[]>({
    queryKey: ["/api/reports/stock-trend"],
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-h1">Reports & Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Comprehensive insights into your inventory performance
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-h3 flex items-center gap-2">
              <Package className="h-5 w-5 text-chart-1" />
              Category Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categoryReport && categoryReport.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryReport}>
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
                  <Legend />
                  <Bar dataKey="totalProducts" fill="hsl(var(--chart-1))" name="Total Products" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="totalValue" fill="hsl(var(--chart-2))" name="Total Value ($)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No category data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-h3 flex items-center gap-2">
              <Truck className="h-5 w-5 text-chart-2" />
              Supplier Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {supplierReport && supplierReport.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={supplierReport}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ supplierName, productCount }) => `${supplierName}: ${productCount}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="productCount"
                  >
                    {supplierReport.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No supplier data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Stock Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-h3 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-chart-3" />
            Stock Level Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stockTrend && stockTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={stockTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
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
                <Legend />
                <Line
                  type="monotone"
                  dataKey="totalStock"
                  stroke="hsl(var(--chart-3))"
                  strokeWidth={2}
                  name="Total Stock"
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[350px] flex items-center justify-center text-muted-foreground">
              No stock trend data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-h3">Category Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {categoryReport && categoryReport.length > 0 ? (
                categoryReport.map((cat) => (
                  <div
                    key={cat.category}
                    className="flex items-center justify-between p-3 rounded-md border border-border"
                    data-testid={`category-report-${cat.category}`}
                  >
                    <div>
                      <p className="font-semibold">{cat.category}</p>
                      <p className="text-sm text-muted-foreground">
                        {cat.totalProducts} products
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${cat.totalValue.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        Avg: ${cat.avgPrice.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No category data available
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-h3">Supplier Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {supplierReport && supplierReport.length > 0 ? (
                supplierReport.map((sup) => (
                  <div
                    key={sup.supplierId}
                    className="flex items-center justify-between p-3 rounded-md border border-border"
                    data-testid={`supplier-report-${sup.supplierId}`}
                  >
                    <div>
                      <p className="font-semibold">{sup.supplierName}</p>
                      <p className="text-sm text-muted-foreground">
                        {sup.productCount} products
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${sup.totalValue.toFixed(2)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No supplier data available
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
