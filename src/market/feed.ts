import { useSyncExternalStore } from "react";
import { BASE, SYMBOLS, type Sym } from "./symbols";

export { SYMBOLS, type Sym } from "./symbols";
export interface Quote { ltp: number; open: number; dir: -1 | 0 | 1; seq: number }

const quotes = Object.fromEntries(SYMBOLS.map((s) =>
  [s, { ltp: BASE[s] * 100, open: BASE[s] * 100, dir: 0, seq: 0 }])) as Record<Sym, Quote>;
type Listener = (s: Sym, prev: number, next: number) => void;
const listeners = new Set<Listener>();
const bySymbol = new Map(SYMBOLS.map((s) => [s, new Set<() => void>()]));

export const getQuote = (s: Sym) => quotes[s];
/** Called on every tick of any symbol, with the previous and new price. */
export function subscribe(fn: Listener) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
// Subscribe functions are created once, so React never has to resubscribe on re-render.
const subscribeAll = (cb: () => void) => subscribe(() => cb());
const subscribeSymbol = Object.fromEntries(SYMBOLS.map((s) => [s, (cb: () => void) => {
  bySymbol.get(s)!.add(cb);
  return () => void bySymbol.get(s)!.delete(cb);
}])) as Record<Sym, (cb: () => void) => () => void>;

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

/**
 * Re-renders only when the selected primitive changes. Pass a symbol to listen to that
 * symbol's ticks only; without one it listens to every tick (for portfolio totals).
 */
export function useFeed<T>(select: () => T, symbol?: Sym): T {
  return useSyncExternalStore(symbol ? subscribeSymbol[symbol] : subscribeAll, select);
}
export function useQuote(symbol: Sym): Quote {
  return useSyncExternalStore(subscribeSymbol[symbol], () => quotes[symbol]);
}
