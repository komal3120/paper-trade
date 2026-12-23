import { useSyncExternalStore } from "react";
import type { State } from "./types";

const KEY = "paper-trade:v1";
export const uid = () => crypto.randomUUID();
const initial = (): State => ({ wallet: 10_00_000 * 100, holdings: {}, orders: [], alerts: [],
  lists: [{ id: uid(), name: "My watchlist", symbols: ["RELIANCE", "TCS", "INFY"] }] });

/** Guards against corrupted or hand-edited storage. */
function isState(v: any): v is State {
  return !!v && Number.isSafeInteger(v.wallet) && v.wallet >= 0 && !!v.holdings &&
    [v.orders, v.alerts, v.lists].every(Array.isArray) &&
    Object.values<any>(v.holdings).every((h) => Number.isSafeInteger(h?.qty) && h.qty > 0 && Number.isSafeInteger(h.cost));
}

export let saveFailed = false;
function load(fallback: State): State {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : null;
    return isState(v) ? v : fallback;
  } catch { return fallback; }
}

let state = load(initial());
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

/** Re-reads storage first, so a second tab never overwrites newer data. */
export function update(change: (s: State) => State) {
  const latest = saveFailed ? state : load(state);
  state = change(latest);
  if (state !== latest) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      saveFailed = false;
    } catch {
      saveFailed = true; // kept in memory; the header warns the user
    }
  }
  emit();
}
window.addEventListener("storage", (e) => { if (e.key === KEY) { state = load(state); emit(); } });
export const subscribeStore = (f: () => void) => { subs.add(f); return () => void subs.delete(f); };
export const getState = () => state;
export const useStore = <T,>(select: (s: State) => T) => useSyncExternalStore(subscribeStore, () => select(state));
