import { memo, type ReactNode } from "react";
import { getQuote, useFeed, useQuote, type Sym } from "../market/feed";
import { inr, pct, signed, tone } from "../lib/money";

// Each price cell subscribes for itself, so a tick re-renders cells and never the row or list.
function Ltp({ symbol }: { symbol: Sym }) {
  const q = useQuote(symbol);
  // a new key restarts the flash animation
  return <span key={q.seq} className={q.dir > 0 ? "num flash-up" : q.dir < 0 ? "num flash-down" : "num"}>{inr(q.ltp)}</span>;
}

function Change({ symbol, percent }: { symbol: Sym; percent?: boolean }) {
  const diff = useFeed(() => getQuote(symbol).ltp - getQuote(symbol).open);
  return <span className={`num ${tone(diff)}`}>{percent ? pct(diff, getQuote(symbol).open) : signed(diff)}</span>;
}

export const Row = memo(function Row({ symbol, children }: { symbol: Sym; children?: ReactNode }) {
  return (
    <>
      <button className="link">{symbol}</button>
      <Ltp symbol={symbol} />
      <Change symbol={symbol} />
      <Change symbol={symbol} percent />
      {children}
    </>
  );
});

export const Head = () => <div className="row head"><span>Symbol</span><span className="num">LTP</span><span className="num">Change</span><span className="num">Change %</span></div>;

