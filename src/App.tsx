import { useState } from "react";
import { AlertTriangle, CandlestickChart, Wallet } from "lucide-react";
import { DEFAULT_RATE, setTickRate, type Sym } from "./market/feed";
import { saveFailed, useStore } from "./state/store";
import "./state/alertEngine";
import { inr } from "./lib/money";
import { Toasts } from "./components/Toasts";
import { Market } from "./features/market/Market";
import { Watchlists } from "./features/watchlist/Watchlists";
import { Ticket } from "./features/ticket/Ticket";
import { Holdings } from "./features/holdings/Holdings";
import { Alerts } from "./features/alerts/Alerts";
import { OrderHistory } from "./features/orders/OrderHistory";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";

const TABS = ["Watchlists", "Market", "Holdings", "Orders and alerts"] as const;

export default function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Watchlists");
  const [ticket, setTicket] = useState<{ symbol: Sym; key: number }>({ symbol: "RELIANCE", key: 0 });
  const [rate, setRate] = useState(DEFAULT_RATE);
  const [activeList, setActiveList] = useState("");
  const wallet = useStore((s) => s.wallet);
  const unsaved = useStore(() => saveFailed);
  const open = (symbol: Sym) => setTicket((t) => ({ symbol, key: t.key + 1 }));

  return (
    <TooltipProvider delayDuration={300}>
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="min-h-svh gap-0 bg-muted/40">
        <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <CandlestickChart className="size-4" />
              </span>
              <h1 className="text-base font-semibold tracking-tight">Paper Trade</h1>
            </div>
            <TabsList className="order-last w-full overflow-x-auto sm:order-none sm:w-auto">
              {TABS.map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}
            </TabsList>
            <div className="ml-auto flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="rate" className="text-xs text-muted-foreground">Ticks/sec</Label>
                <Select value={String(rate)} onValueChange={(v) => { const r = Number(v); setRate(r); setTickRate(r); }}>
                  <SelectTrigger id="rate" size="sm" className="w-20"><SelectValue /></SelectTrigger>
                  <SelectContent>{[5, 20, 50, 100].map((r) => <SelectItem key={r} value={String(r)}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5">
                <Wallet className="size-4 text-muted-foreground" />
                <div className="leading-tight">
                  <div className="text-[11px] text-muted-foreground">Balance</div>
                  <div className="text-sm font-semibold tabular-nums" data-testid="balance">{inr(wallet)}</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
          {unsaved && (
            <Alert variant="destructive" className="mb-6">
              <AlertTriangle />
              <AlertDescription>Changes can’t be saved in this browser and will be lost on reload.</AlertDescription>
            </Alert>
          )}
          <main className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <section className="min-w-0">
              <TabsContent value="Watchlists"><Watchlists onPick={open} activeId={activeList} setActive={setActiveList} /></TabsContent>
              <TabsContent value="Market"><Market onPick={open} /></TabsContent>
              <TabsContent value="Holdings"><Holdings onPick={open} /></TabsContent>
              <TabsContent value="Orders and alerts" className="space-y-6"><Alerts /><OrderHistory /></TabsContent>
            </section>
            {/* A new key resets the ticket; opened from a row (key > 0), it focuses quantity, which also scrolls it into view on small screens. */}
            <Ticket key={ticket.key} initial={ticket.symbol} focus={ticket.key > 0} />
          </main>
        </div>
      </Tabs>
      <Toasts />
    </TooltipProvider>
  );
}
