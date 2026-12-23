import { useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import { SYMBOLS, useQuote, type Sym } from "../../market/feed";
import { inr } from "../../lib/money";
import { placeOrder } from "../../state/orders";
import { useStore } from "../../state/store";
import type { Order } from "../../state/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const Line = ({ label, children, strong, testId }: { label: string; children: React.ReactNode; strong?: boolean; testId?: string }) => (
  <div className="flex items-center justify-between text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span className={cn("tabular-nums", strong && "text-base font-semibold")} data-testid={testId}>{children}</span>
  </div>
);

export function Ticket({ initial, focus = false }: { initial: Sym; focus?: boolean }) {
  const [symbol, setSymbol] = useState(initial);
  const [side, setSide] = useState<Order["side"]>("BUY");
  const [qty, setQty] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<Order | null>(null);
  const lock = useRef(false); // synchronous, so a double-click places one order
  const { ltp } = useQuote(symbol);
  const wallet = useStore((s) => s.wallet);
  const held = useStore((s) => s.holdings[symbol]?.qty ?? 0);

  const n = /^[1-9]\d{0,6}$/.test(qty) ? Number(qty) : 0;
  const problem = !qty ? ""
    : !n ? "Enter a whole quantity from 1 to 99,99,999."
    : side === "BUY" && n * ltp > wallet ? "Order value is above your balance."
    : side === "SELL" && n > held ? `You hold only ${held} ${symbol}.` : "";
  const buy = side === "BUY";

  if (done) return (
    <aside className="lg:sticky lg:top-24" aria-live="polite"><Card>
      <CardContent className="flex flex-col items-center gap-3 pt-2 text-center">
        <CircleCheck className="size-10 text-up" />
        <div>
          <h2 className="text-lg font-semibold">Order placed</h2>
          <p className="text-sm text-muted-foreground">{done.side === "BUY" ? "Bought" : "Sold"} {done.qty} {done.symbol} at {inr(done.price)}</p>
        </div>
        <div className="w-full rounded-lg bg-muted px-4 py-3"><Line label="Total" strong testId="done-total">{inr(done.price * done.qty)}</Line></div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" variant="outline" onClick={() => { lock.current = false; setDone(null); setQty(""); }}>Place another order</Button>
      </CardFooter>
    </Card></aside>
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lock.current || !n || problem) { if (!n) setError("Enter a whole quantity from 1 to 99,99,999."); return; }
    lock.current = true;
    const result = placeOrder(symbol, side, n);
    if (typeof result === "string") { lock.current = false; setError(result); }
    else setDone(result);
  };

  return (
    <aside className="lg:sticky lg:top-24"><Card>
      <CardHeader>
        <CardTitle>Order ticket</CardTitle>
        <CardDescription>Market order, filled at the live price.</CardDescription>
      </CardHeader>
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <CardContent className="space-y-4">
          <ToggleGroup type="single" variant="outline" className="w-full" value={side} aria-label="Side"
            onValueChange={(v) => { if (v) { setSide(v as Order["side"]); setError(""); } }}>
            <ToggleGroupItem value="BUY" className="flex-1 data-[state=on]:bg-up-solid data-[state=on]:text-white">Buy</ToggleGroupItem>
            <ToggleGroupItem value="SELL" className="flex-1 data-[state=on]:bg-down-solid data-[state=on]:text-white">Sell</ToggleGroupItem>
          </ToggleGroup>
          <div className="grid gap-1.5">
            <Label htmlFor="ticket-stock">Stock</Label>
            <Select value={symbol} onValueChange={(v) => { setSymbol(v as Sym); setError(""); }}>
              <SelectTrigger id="ticket-stock" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{SYMBOLS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="ticket-qty">Quantity</Label>
            <Input id="ticket-qty" inputMode="numeric" placeholder="0" value={qty} autoFocus={focus} aria-invalid={!!(problem || error)}
              onChange={(e) => { setQty(e.target.value); setError(""); }} />
          </div>
          <div className="space-y-2 rounded-lg bg-muted/60 px-3 py-3">
            <Line label="LTP" testId="ticket-ltp">{inr(ltp)}</Line>
            <Line label="You hold" testId="ticket-held">{held}</Line>
            <Separator />
            <Line label="Order value" strong testId="ticket-value">{inr(n * ltp)}</Line>
          </div>
          <p className="min-h-5 text-sm text-destructive" role="alert">{problem || error}</p>
        </CardContent>
        <CardFooter>
          <Button size="lg" disabled={!!problem} className={cn("w-full text-white", buy ? "bg-up-solid hover:bg-up-solid/90" : "bg-down-solid hover:bg-down-solid/90")}>
            {buy ? "Buy" : "Sell"} {symbol}
          </Button>
        </CardFooter>
      </form>
    </Card></aside>
  );
}
