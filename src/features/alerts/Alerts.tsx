import { useState } from "react";
import { ArrowDown, ArrowUp, BellPlus, BellRing, Trash2 } from "lucide-react";
import { getQuote, SYMBOLS, useQuote, type Sym } from "../../market/feed";
import { inr, parsePaise } from "../../lib/money";
import { uid, update, useStore } from "../../state/store";
import type { Alert } from "../../state/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

function LivePrice({ symbol }: { symbol: Sym }) {
  return <span className="font-medium tabular-nums text-foreground" data-testid="alert-ltp">{inr(useQuote(symbol).ltp)}</span>;
}

export function Alerts() {
  const alerts = useStore((s) => s.alerts);
  const [symbol, setSymbol] = useState<Sym>("RELIANCE");
  const [dir, setDir] = useState<Alert["dir"]>("above");
  const [target, setTarget] = useState("");
  const [error, setError] = useState("");

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const t = parsePaise(target);
    if (!t) return setError("Enter a price above 0 with at most 2 decimals.");
    const now = getQuote(symbol).ltp;
    if (dir === "above" ? now >= t : now <= t) return setError(`${symbol} is already ${dir === "above" ? "at or above" : "at or below"} that price.`);
    update((s) => ({ ...s, alerts: [{ id: uid(), symbol, dir, target: t }, ...s.alerts] }));
    setTarget(""); setError("");
  };
  const group = (title: string, items: Alert[]) => (
    <div className="space-y-2">
      <h3 className="flex items-center gap-2 text-sm font-medium">{title}<Badge variant="secondary" className="tabular-nums">{items.length}</Badge></h3>
      {!items.length && <p className="text-sm text-muted-foreground">None yet.</p>}
      <ul className="divide-y rounded-lg border empty:hidden">
        {items.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
            {a.dir === "above" ? <ArrowUp className="size-4 text-up" /> : <ArrowDown className="size-4 text-down" />}
            <span className="font-semibold">{a.symbol}</span>
            <span className="text-muted-foreground">{a.dir}</span>
            <span className="font-medium tabular-nums">{inr(a.target)}</span>
            {a.triggeredAt && <span className="text-xs text-muted-foreground">at {new Date(a.triggeredAt).toLocaleString("en-IN")}</span>}
            <Button variant="ghost" size="icon" className="ml-auto size-7 text-muted-foreground hover:text-destructive" aria-label="Delete alert"
              onClick={() => update((s) => ({ ...s, alerts: s.alerts.filter((x) => x.id !== a.id) }))}>
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><BellRing className="size-4" />Price alerts</CardTitle>
        <CardDescription>Get notified the moment a stock crosses your target.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form className="space-y-2" onSubmit={save} noValidate>
          <div className="flex flex-wrap items-end gap-2">
            <div className="grid gap-1.5">
              <Label htmlFor="alert-stock" className="text-xs">Stock</Label>
              <Select value={symbol} onValueChange={(v) => setSymbol(v as Sym)}>
                <SelectTrigger id="alert-stock" className="w-36"><SelectValue /></SelectTrigger>
                <SelectContent>{SYMBOLS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="alert-dir" className="text-xs">Direction</Label>
              <Select value={dir} onValueChange={(v) => setDir(v as Alert["dir"])}>
                <SelectTrigger id="alert-dir" className="w-28"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="above">above</SelectItem><SelectItem value="below">below</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="alert-target" className="text-xs">Target price (₹)</Label>
              <Input id="alert-target" inputMode="decimal" placeholder="0.00" value={target} className="w-36"
                aria-invalid={!!error} onChange={(e) => setTarget(e.target.value)} />
            </div>
            <Button><BellPlus />Create alert</Button>
          </div>
          <p className="text-xs text-muted-foreground">{symbol} LTP <LivePrice symbol={symbol} /></p>
          <p className="min-h-5 text-sm text-destructive" role="alert">{error}</p>
        </form>
        <Separator />
        {group("Active alerts", alerts.filter((a) => !a.triggeredAt))}
        {group("Triggered alerts", alerts.filter((a) => a.triggeredAt))}
      </CardContent>
    </Card>
  );
}
