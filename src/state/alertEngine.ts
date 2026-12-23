import { subscribe } from "../market/feed";
import { hasCrossed } from "../lib/trade";
import { getState, update } from "./store";

// Runs once for the whole app. triggeredAt is persisted, so alerts never repeat.
subscribe((symbol, prev, next) => {
  if (!getState().alerts.some((a) => hasCrossed(a, symbol, prev, next))) return;
  update((s) => ({
    ...s,
    alerts: s.alerts.map((a) => (hasCrossed(a, symbol, prev, next) ? { ...a, triggeredAt: Date.now() } : a)),
  }));
});
