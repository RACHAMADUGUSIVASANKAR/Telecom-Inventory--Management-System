import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Package, Truck, BarChart3, Bell, ArrowRight, CheckCircle2 } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <span className="font-display text-lg font-bold">T</span>
            </div>
            <div>
              <h1 className="font-display text-xl font-semibold">TIMS</h1>
              <p className="text-xs text-muted-foreground">Telecom Inventory</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-login"
            >
              Sign In
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <CheckCircle2 className="h-4 w-4" />
            Professional Inventory Management
          </div>
          <h2 className="font-display text-5xl md:text-6xl font-bold tracking-tight">
            Manage Your Telecom <br />
            <span className="text-primary">Inventory Efficiently</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A comprehensive inventory management system for tracking products, suppliers, 
            and stock transactions with real-time alerts and powerful analytics.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <Button
              size="lg"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-get-started"
            >
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h3 className="font-display text-3xl font-semibold mb-3">
            Everything You Need
          </h3>
          <p className="text-muted-foreground">
            Powerful features to streamline your inventory operations
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover-elevate">
            <CardContent className="p-6 space-y-3">
              <div className="h-12 w-12 rounded-md bg-chart-1/10 flex items-center justify-center">
                <Package className="h-6 w-6 text-chart-1" />
              </div>
              <h4 className="font-semibold text-lg">Product Management</h4>
              <p className="text-sm text-muted-foreground">
                Complete CRUD operations with stock tracking, categories, and pricing management.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6 space-y-3">
              <div className="h-12 w-12 rounded-md bg-chart-2/10 flex items-center justify-center">
                <Truck className="h-6 w-6 text-chart-2" />
              </div>
              <h4 className="font-semibold text-lg">Supplier Tracking</h4>
              <p className="text-sm text-muted-foreground">
                Manage supplier information, link products, and track order history seamlessly.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6 space-y-3">
              <div className="h-12 w-12 rounded-md bg-chart-3/10 flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-chart-3" />
              </div>
              <h4 className="font-semibold text-lg">Analytics Dashboard</h4>
              <p className="text-sm text-muted-foreground">
                Real-time insights with visual charts, metrics, and comprehensive reporting.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6 space-y-3">
              <div className="h-12 w-12 rounded-md bg-destructive/10 flex items-center justify-center">
                <Bell className="h-6 w-6 text-destructive" />
              </div>
              <h4 className="font-semibold text-lg">Smart Alerts</h4>
              <p className="text-sm text-muted-foreground">
                Automated low-stock notifications and inventory threshold monitoring.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Role-Based Access */}
      <section className="container mx-auto px-6 py-16">
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="p-12">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <h3 className="font-display text-3xl font-semibold">
                Role-Based Access Control
              </h3>
              <p className="text-lg text-muted-foreground">
                Secure access levels for Admin, Manager, and Staff roles. 
                Each user gets the right permissions for their responsibilities.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-4">
                {["Admin", "Manager", "Staff"].map((role) => (
                  <div
                    key={role}
                    className="px-4 py-2 rounded-full bg-background border border-border"
                  >
                    <span className="text-sm font-medium">{role}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-20">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              © 2025 TIMS. All rights reserved.
            </p>
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-primary/10">
                <span className="font-display text-sm font-bold text-primary">T</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
