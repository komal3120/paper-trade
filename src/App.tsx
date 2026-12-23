import { useState } from "react";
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

const TABS = ["Watchlists", "Market", "Holdings", "Orders and alerts"] as const;

export default function App() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Watchlists");
  const [ticket, setTicket] = useState<{ symbol: Sym; key: number }>({ symbol: "RELIANCE", key: 0 });
  const [rate, setRate] = useState(DEFAULT_RATE);
  const wallet = useStore((s) => s.wallet);
  const unsaved = useStore(() => saveFailed);
  const open = (symbol: Sym) => setTicket((t) => ({ symbol, key: t.key + 1 }));
  return (
    <>
      <header>
        <h1>Paper Trade</h1>
        <nav>{TABS.map((t) => <button key={t} aria-current={t === tab} onClick={() => setTab(t)}>{t}</button>)}</nav>
        <label>Ticks per second{" "}
          <select value={rate} onChange={(e) => { const r = Number(e.target.value); setRate(r); setTickRate(r); }}>
            {[5, 20, 50, 100].map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
        <strong>Balance {inr(wallet)}</strong>
      </header>
      {unsaved && <p className="down" role="alert">Changes can’t be saved in this browser and will be lost on reload.</p>}
      <main>
        <section>
          {tab === "Watchlists" && <Watchlists onPick={open} />}
          {tab === "Market" && <Market onPick={open} />}
          {tab === "Holdings" && <Holdings onPick={open} />}
          {tab === "Orders and alerts" && <><Alerts /><OrderHistory /></>}
        </section>
        <Ticket key={ticket.key} initial={ticket.symbol} />
      </main>
      <Toasts />
    </>
  );
}
