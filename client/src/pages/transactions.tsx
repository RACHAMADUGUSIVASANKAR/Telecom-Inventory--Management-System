import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Search, ArrowUpCircle, ArrowDownCircle, History as HistoryIcon, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TransactionDialog } from "@/components/transaction-dialog";
import { CsvImportDialog } from "@/components/csv-import-dialog";
import { format } from "date-fns";
import type { Transaction, Product, User } from "@shared/schema";

type TransactionWithDetails = Transaction & {
  product: Product;
  user: User;
};

export default function Transactions() {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const { data: transactions, isLoading } = useQuery<TransactionWithDetails[]>({
    queryKey: ["/api/transactions"],
  });

  const filteredTransactions = transactions?.filter((transaction) => {
    const matchesSearch =
      transaction.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.product.productCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === "all" || transaction.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const groupedByDate = filteredTransactions?.reduce((acc, transaction) => {
    const date = format(new Date(transaction.createdAt!), "yyyy-MM-dd");
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(transaction);
    return acc;
  }, {} as Record<string, TransactionWithDetails[]>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-h1">Transactions</h1>
          <p className="text-muted-foreground mt-1">
            Track all stock movements and inventory changes
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsImportOpen(true)}
            data-testid="button-import-csv"
          >
            <Upload className="h-4 w-4 mr-2" />
            Import CSV
          </Button>
          <Button
            onClick={() => setIsDialogOpen(true)}
            data-testid="button-add-transaction"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Transaction
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by product name or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-transactions"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-type-filter">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="in">Stock In</SelectItem>
                <SelectItem value="out">Stock Out</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Display */}
      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading transactions...</p>
        </div>
      ) : !filteredTransactions || filteredTransactions.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <HistoryIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">No transactions found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || typeFilter !== "all"
                ? "Try adjusting your filters"
                : "Get started by recording your first transaction"}
            </p>
            {!searchQuery && typeFilter === "all" && (
              <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-first-transaction">
                <Plus className="h-4 w-4 mr-2" />
                Add Transaction
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByDate || {})
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([date, dateTransactions]) => (
              <Card key={date}>
                <div className="p-4 border-b border-border bg-muted/30">
                  <h3 className="font-semibold">
                    {format(new Date(date), "MMMM d, yyyy")}
                  </h3>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Product Code</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead>Performed By</TableHead>
                      <TableHead>Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dateTransactions.map((transaction) => (
                      <TableRow key={transaction.id} data-testid={`transaction-row-${transaction.id}`}>
                        <TableCell>
                          <Badge
                            variant={transaction.type === "in" ? "default" : "destructive"}
                            className="gap-1"
                          >
                            {transaction.type === "in" ? (
                              <ArrowUpCircle className="h-3 w-3" />
                            ) : (
                              <ArrowDownCircle className="h-3 w-3" />
                            )}
                            {transaction.type === "in" ? "Stock In" : "Stock Out"}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {transaction.product.name}
                        </TableCell>
                        <TableCell className="font-mono text-muted-foreground">
                          {transaction.product.productCode}
                        </TableCell>
                        <TableCell className="font-mono font-semibold">
                          {transaction.type === "in" ? "+" : "-"}
                          {transaction.quantity}
                        </TableCell>
                        <TableCell className="text-muted-foreground max-w-xs truncate">
                          {transaction.notes || "-"}
                        </TableCell>
                        <TableCell>
                          {transaction.user.firstName && transaction.user.lastName
                            ? `${transaction.user.firstName} ${transaction.user.lastName}`
                            : transaction.user.email}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(transaction.createdAt!), "h:mm a")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            ))}
        </div>
      )}

      <TransactionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />

      <CsvImportDialog
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
      />
    </div>
  );
}
