import { useSyncExternalStore } from "react";

const BASE = { RELIANCE: 2950, TCS: 4100, INFY: 1850, HDFCBANK: 1700, ICICIBANK: 1250,
  SBIN: 820, ITC: 470, LT: 3600, BHARTIARTL: 1600, AXISBANK: 1150 };
export type Sym = keyof typeof BASE;
export const SYMBOLS = Object.keys(BASE) as Sym[];
export interface Quote { ltp: number; open: number; dir: -1 | 0 | 1; seq: number }

const quotes = Object.fromEntries(SYMBOLS.map((s) =>
  [s, { ltp: BASE[s] * 100, open: BASE[s] * 100, dir: 0, seq: 0 }])) as Record<Sym, Quote>;
type Listener = (s: Sym, prev: number, next: number) => void;
const listeners = new Set<Listener>();

export const getQuote = (s: Sym) => quotes[s];
const bySymbol = new Map(SYMBOLS.map((s) => [s, new Set<() => void>()]));
export function subscribe(fn: Listener) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

function tick(s: Sym) {
  const q = quotes[s];
  // Random walk in 5-paise steps, pulled gently back towards the open.
  const drift = Math.sign(q.open - q.ltp) * (Math.random() < 0.1 ? 1 : 0);
  const step = (Math.floor(Math.random() * 11) - 5 + drift) * 5;
  if (!step) return;
  const ltp = Math.max(5, q.ltp + step);
  quotes[s] = { ltp, open: q.open, dir: step > 0 ? 1 : -1, seq: q.seq + 1 };
  listeners.forEach((fn) => fn(s, q.ltp, ltp));
  bySymbol.get(s)!.forEach((fn) => fn());
}

let timer: number | undefined;
/** Total ticks per second across all symbols. */
export function setTickRate(perSecond: number) {
  clearInterval(timer);
  timer = window.setInterval(
    () => tick(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]), 1000 / perSecond);
}
export const DEFAULT_RATE = 20;
setTickRate(DEFAULT_RATE);
// Browsers throttle hidden tabs; refresh everything on return.
document.addEventListener("visibilitychange", () => { if (!document.hidden) SYMBOLS.forEach(tick); });

/** Re-renders only when the selected primitive changes. */
export function useFeed<T>(select: () => T): T {
  return useSyncExternalStore((cb) => subscribe(cb), select);
}
export function useQuote(symbol: Sym): Quote {
  return useSyncExternalStore(
    (cb) => { bySymbol.get(symbol)!.add(cb); return () => void bySymbol.get(symbol)!.delete(cb); },
    () => quotes[symbol],
  );
}
