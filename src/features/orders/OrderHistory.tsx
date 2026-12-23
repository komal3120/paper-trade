import { inr } from "../../lib/money";
import { useStore } from "../../state/store";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function OrderHistory() {
  const orders = useStore((s) => s.orders);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order history</CardTitle>
        <CardDescription>Every order you have placed, newest first.</CardDescription>
      </CardHeader>
      <CardContent>
        {!orders.length ? <p className="py-6 text-center text-sm text-muted-foreground">No orders yet.</p> : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Time</TableHead><TableHead>Side</TableHead><TableHead>Symbol</TableHead>
                <TableHead className="num">Qty</TableHead><TableHead className="num">Price</TableHead><TableHead className="num">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="text-muted-foreground">{new Date(o.at).toLocaleString("en-IN")}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn(o.side === "BUY" ? "border-up/40 text-up" : "border-down/40 text-down")}>
                      {o.side === "BUY" ? "Bought" : "Sold"}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold">{o.symbol}</TableCell>
                  <TableCell className="num">{o.qty}</TableCell>
                  <TableCell className="num">{inr(o.price)}</TableCell>
                  <TableCell className="num font-medium">{inr(o.price * o.qty)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
