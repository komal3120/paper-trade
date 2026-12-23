import { useRef, useState } from "react";
import { SYMBOLS, useQuote, type Sym } from "../../market/feed";
import { inr } from "../../lib/money";
import { placeOrder } from "../../state/orders";
import { useStore } from "../../state/store";
import type { Order } from "../../state/types";

export function Ticket({ initial }: { initial: Sym }) {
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

  if (done) return (
    <aside aria-live="polite">
      <h2>Order placed</h2>
      <p>{done.side === "BUY" ? "Bought" : "Sold"} {done.qty} {done.symbol} at {inr(done.price)}</p>
      <p>Total {inr(done.price * done.qty)}</p>
      <button onClick={() => { lock.current = false; setDone(null); setQty(""); }}>Place another order</button>
    </aside>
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
    <aside>
      <h2>Order ticket</h2>
      <form onSubmit={submit} noValidate>
        <label>Stock
          <select value={symbol} onChange={(e) => { setSymbol(e.target.value as Sym); setError(""); }}>
            {SYMBOLS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <div className="bar">
          {(["BUY", "SELL"] as const).map((s) => <button type="button" key={s} aria-pressed={side === s} onClick={() => { setSide(s); setError(""); }}>{s === "BUY" ? "Buy" : "Sell"}</button>)}
        </div>
        <label>Quantity
          <input inputMode="numeric" value={qty} onChange={(e) => { setQty(e.target.value); setError(""); }} />
        </label>
        <p>LTP <b>{inr(ltp)}</b></p>
        <p>Order value <b>{inr(n * ltp)}</b></p>
        <p>You hold {held}</p>
        <p className="down" role="alert">{problem || error}</p>
        <button className="primary" disabled={!!problem}>{side === "BUY" ? "Buy" : "Sell"} {symbol}</button>
      </form>
    </aside>
  );
}
