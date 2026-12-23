// Pure trading rules: no React, no storage, money in integer paise.
import type { Sym } from "../market/symbols";
import type { Alert, Order, State } from "../state/types";

/** Returns the new state, or an error message if the order is not allowed. */
export function applyOrder(state: State, order: Order): State | string {
  const { symbol, side, qty, price } = order;
  if (!Number.isSafeInteger(qty) || qty < 1) return "Enter a whole quantity of 1 or more.";
  const value = price * qty;
  const held = state.holdings[symbol] ?? { qty: 0, cost: 0 };
  if (side === "BUY" && value > state.wallet) return "Order value is above your balance.";
  if (side === "SELL" && qty > held.qty) return `You hold only ${held.qty} ${symbol}.`;

  const next = side === "BUY"
    ? { qty: held.qty + qty, cost: held.cost + value }
    : { qty: held.qty - qty, cost: held.cost - Math.round((held.cost * qty) / held.qty) };
  const holdings = { ...state.holdings, [symbol]: next };
  if (next.qty === 0) delete holdings[symbol];

  const wallet = state.wallet + (side === "BUY" ? -value : value);
  return { ...state, wallet, holdings, orders: [order, ...state.orders] };
}

/** True only on the tick where the price moves across the target. */
export function hasCrossed(alert: Alert, symbol: Sym, prev: number, next: number): boolean {
  if (alert.triggeredAt || alert.symbol !== symbol) return false;
  return alert.dir === "above"
    ? prev < alert.target && next >= alert.target
    : prev > alert.target && next <= alert.target;
}
