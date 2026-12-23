import { memo, useMemo, useState } from "react";
import { Briefcase, TrendingDown, TrendingUp } from "lucide-react";
import { getQuote, useFeed, type Sym } from "../../market/feed";
import { inr, pct, signed, tone } from "../../lib/money";
import { useStore } from "../../state/store";
import type { Holding } from "../../state/types";
import { SymbolCell } from "../../components/PriceRow";
import { cn } from "@/lib/utils";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

function Cell({ symbol, text }: { symbol: Sym; text: (ltp: number) => string }) {
  return <TableCell className="num">{useFeed(() => text(getQuote(symbol).ltp), symbol)}</TableCell>;
}

function Pnl({ symbol, h }: { symbol: Sym; h: Holding }) {
  const pnl = useFeed(() => getQuote(symbol).ltp * h.qty - h.cost, symbol);
  return (
    <TableCell className={cn("num font-medium", tone(pnl))}>
      <span data-testid="row-pnl">{signed(pnl)}</span> <span className="text-xs opacity-80">({pct(pnl, h.cost)})</span>
    </TableCell>
  );
}

const HoldingRow = memo(function HoldingRow({ symbol, h, onPick }: { symbol: Sym; h: Holding; onPick: (s: Sym) => void }) {
  return (
    <TableRow className="cursor-pointer" onClick={() => onPick(symbol)}>
      <SymbolCell symbol={symbol} />
      <TableCell className="num">{h.qty}</TableCell>
      <TableCell className="num">{inr(Math.round(h.cost / h.qty))}</TableCell>
      <Cell symbol={symbol} text={inr} />
      <Cell symbol={symbol} text={(ltp) => inr(ltp * h.qty)} />
      <Pnl symbol={symbol} h={h} />
    </TableRow>
  );
});

function Stat({ label, value, className, children, testId }: { label: string; value: string; className?: string; children?: React.ReactNode; testId?: string }) {
  return (
    <Card className="gap-1 py-4">
      <CardContent className="px-4">
        <div className="text-xs font-medium text-muted-foreground">{label}</div>
        <div className={cn("mt-1 flex items-baseline gap-2 text-xl font-semibold tabular-nums tracking-tight", className)}><span data-testid={testId}>{value}</span>{children}</div>
      </CardContent>
    </Card>
  );
}

/** Totals live in their own component, so a tick re-renders the summary and not the list. */
function Summary({ entries }: { entries: [Sym, Holding][] }) {
  const current = useFeed(() => entries.reduce((t, [s, h]) => t + getQuote(s).ltp * h.qty, 0));
  const invested = entries.reduce((t, [, h]) => t + h.cost, 0);
  const pnl = current - invested;
  return (
    <div className="grid gap-4 sm:grid-cols-3" data-testid="holdings-summary">
      <Stat label="Invested" value={inr(invested)} testId="sum-invested" />
      <Stat label="Current value" value={inr(current)} testId="sum-current" />
      <Stat label="Total P&L" value={signed(pnl)} className={tone(pnl)} testId="sum-pnl">
        <span className="flex items-center gap-1 text-sm font-medium">
          {pnl > 0 ? <TrendingUp className="size-4" /> : pnl < 0 ? <TrendingDown className="size-4" /> : null}
          {pct(pnl, invested)}
        </span>
      </Stat>
    </div>
  );
}

export function Holdings({ onPick }: { onPick: (s: Sym) => void }) {
  const holdings = useStore((s) => s.holdings);
  const [sort, setSort] = useState<"pnl" | "symbol" | "value">("pnl");
  const entries = useMemo(() => Object.entries(holdings) as [Sym, Holding][], [holdings]);
  // A primitive selector: the list re-renders only when the row order changes.
  const order = useFeed(() => [...entries].sort(([a, x], [b, y]) => {
    if (sort === "symbol") return a.localeCompare(b);
    const va = getQuote(a).ltp * x.qty, vb = getQuote(b).ltp * y.qty;
    return sort === "value" ? vb - va : (vb - y.cost) - (va - x.cost);
  }).map(([s]) => s).join());

  if (!entries.length) return (
    <Card>
      <CardContent className="flex flex-col items-center gap-2 py-12 text-center text-sm text-muted-foreground">
        <Briefcase className="size-6" />
        No holdings yet. Buy a stock from the order ticket.
      </CardContent>
    </Card>
  );
  return (
    <div className="space-y-4">
      <Summary entries={entries} />
      <Card>
        <CardHeader>
          <CardTitle>Holdings</CardTitle>
          <CardDescription>{entries.length} {entries.length === 1 ? "stock" : "stocks"}. Pick a row to trade it.</CardDescription>
          <CardAction className="flex items-center gap-2">
            <Label htmlFor="sort" className="text-xs text-muted-foreground">Sort by</Label>
            <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
              <SelectTrigger id="sort" size="sm" className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pnl">P&amp;L</SelectItem>
                <SelectItem value="symbol">Symbol</SelectItem>
                <SelectItem value="value">Current value</SelectItem>
              </SelectContent>
            </Select>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {["Symbol", "Qty", "Avg cost", "LTP", "Value", "P&L"].map((t, i) => <TableHead key={t} className={i ? "num" : ""}>{t}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {(order.split(",") as Sym[]).map((s) => holdings[s] && <HoldingRow key={s} symbol={s} h={holdings[s]} onPick={onPick} />)}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
