import { memo, useState } from "react";
import { getQuote, useFeed, type Sym } from "../../market/feed";
import { inr, pct, signed, tone } from "../../lib/money";
import { useStore } from "../../state/store";
import type { Holding } from "../../state/types";

function Cell({ symbol, text }: { symbol: Sym; text: (ltp: number) => string }) {
  return <span className="num">{useFeed(() => text(getQuote(symbol).ltp))}</span>;
}

function Pnl({ symbol, h }: { symbol: Sym; h: Holding }) {
  const pnl = useFeed(() => getQuote(symbol).ltp * h.qty - h.cost);
  return <span className={`num ${tone(pnl)}`}>{signed(pnl)} ({pct(pnl, h.cost)})</span>;
}

const HoldingRow = memo(function HoldingRow({ symbol, h, onPick }: { symbol: Sym; h: Holding; onPick: (s: Sym) => void }) {
  return (
    <div className="row wide clickable" onClick={() => onPick(symbol)}>
      <button className="link">{symbol}</button>
      <span className="num">{h.qty}</span>
      <span className="num">{inr(Math.round(h.cost / h.qty))}</span>
      <Cell symbol={symbol} text={inr} />
      <Cell symbol={symbol} text={(ltp) => inr(ltp * h.qty)} />
      <Pnl symbol={symbol} h={h} />
    </div>
  );
});

export function Holdings({ onPick }: { onPick: (s: Sym) => void }) {
  const holdings = useStore((s) => s.holdings);
  const [sort, setSort] = useState<"pnl" | "symbol" | "value">("pnl");
  const entries = Object.entries(holdings) as [Sym, Holding][];
  // Both selectors return primitives: the list re-renders only if order or totals change.
  const order = useFeed(() => [...entries].sort(([a, x], [b, y]) => {
    if (sort === "symbol") return a.localeCompare(b);
    const va = getQuote(a).ltp * x.qty, vb = getQuote(b).ltp * y.qty;
    return sort === "value" ? vb - va : (vb - y.cost) - (va - x.cost);
  }).map(([s]) => s).join());
  const current = useFeed(() => entries.reduce((t, [s, h]) => t + getQuote(s).ltp * h.qty, 0));
  const invested = entries.reduce((t, [, h]) => t + h.cost, 0);

  if (!entries.length) return <p className="empty">No holdings yet. Buy a stock from the order ticket.</p>;
  return (
    <>
      <div className="bar">
        <span>Invested <b>{inr(invested)}</b></span>
        <span>Current <b>{inr(current)}</b></span>
        <span className={tone(current - invested)}>P&amp;L <b>{signed(current - invested)} ({pct(current - invested, invested)})</b></span>
        <label>Sort by{" "}
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
            <option value="pnl">P&amp;L</option><option value="symbol">Symbol</option><option value="value">Current value</option>
          </select>
        </label>
      </div>
      <div className="row wide head">{["Symbol", "Qty", "Avg cost", "LTP", "Value", "P&L"].map((t, i) => <span key={t} className={i ? "num" : ""}>{t}</span>)}</div>
      {(order.split(",") as Sym[]).map((s) => holdings[s] && <HoldingRow key={s} symbol={s} h={holdings[s]} onPick={onPick} />)}
    </>
  );
}
