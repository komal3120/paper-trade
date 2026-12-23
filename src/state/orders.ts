import { getQuote, type Sym } from "../market/feed";
import { applyOrder } from "../lib/trade";
import { uid, update } from "./store";
import type { Order } from "./types";

/** Executes at the current LTP. Returns the order, or an error message. */
export function placeOrder(symbol: Sym, side: Order["side"], qty: number): Order | string {
  let result: Order | string = "Order could not be placed.";
  update((state) => {
    const order: Order = { id: uid(), symbol, side, qty, price: getQuote(symbol).ltp, at: Date.now() };
    const next = applyOrder(state, order);
    if (typeof next === "string") { result = next; return state; }
    result = order;
    return next;
  });
  return result;
}
