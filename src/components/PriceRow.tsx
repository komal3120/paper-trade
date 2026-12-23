import { memo, type ReactNode } from "react";
import { getQuote, useFeed, useQuote, type Sym } from "../market/feed";
import { inr, pct, signed, tone } from "../lib/money";
import { cn } from "@/lib/utils";
import { TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Each price cell subscribes for itself, so a tick re-renders cells and never the row or list.
function Ltp({ symbol }: { symbol: Sym }) {
  const q = useQuote(symbol);
  // a new key restarts the flash animation
  return (
    <span key={q.seq} className={cn("rounded px-1.5 py-0.5 font-medium", q.dir > 0 && "flash-up", q.dir < 0 && "flash-down")}>
      {inr(q.ltp)}
    </span>
  );
}

function Change({ symbol, percent }: { symbol: Sym; percent?: boolean }) {
  const diff = useFeed(() => getQuote(symbol).ltp - getQuote(symbol).open, symbol);
  return <span className={tone(diff)}>{percent ? pct(diff, getQuote(symbol).open) : signed(diff)}</span>;
}

export function SymbolCell({ symbol }: { symbol: Sym }) {
  return (
    <TableCell>
      <button className="font-semibold tracking-tight hover:text-primary hover:underline underline-offset-4">{symbol}</button>
    </TableCell>
  );
}

/** Cells for one row: symbol, LTP, change, change %, then any extra cells. */
export const Row = memo(function Row({ symbol, children }: { symbol: Sym; children?: ReactNode }) {
  return (
    <>
      <SymbolCell symbol={symbol} />
      <TableCell className="num"><Ltp symbol={symbol} /></TableCell>
      <TableCell className="num"><Change symbol={symbol} /></TableCell>
      <TableCell className="num"><Change symbol={symbol} percent /></TableCell>
      {children}
    </>
  );
});

export const Head = ({ extra }: { extra?: ReactNode }) => (
  <TableHeader>
    <TableRow className="hover:bg-transparent">
      <TableHead>Symbol</TableHead>
      <TableHead className="num">LTP</TableHead>
      <TableHead className="num">Change</TableHead>
      <TableHead className="num">Change %</TableHead>
      {extra}
    </TableRow>
  </TableHeader>
);
