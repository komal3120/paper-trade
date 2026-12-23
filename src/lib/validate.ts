// Guards against corrupted or hand-edited storage. Pure, so it is unit-tested.
import { isSym } from "../market/symbols";
import type { State } from "../state/types";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isInt = (v: unknown, min: number) => Number.isSafeInteger(v) && (v as number) >= min;
const isStr = (v: unknown) => typeof v === "string";
const arrayOf = (v: unknown, ok: (x: Obj) => boolean) => Array.isArray(v) && v.every((x) => isObj(x) && ok(x));

export function isState(v: unknown): v is State {
  if (!isObj(v) || !isInt(v.wallet, 0) || !isObj(v.holdings)) return false;
  const holdingsOk = Object.entries(v.holdings).every(([s, h]) => isSym(s) && isObj(h) && isInt(h.qty, 1) && isInt(h.cost, 0));
  const ordersOk = arrayOf(v.orders, (o) => isStr(o.id) && isSym(o.symbol) && (o.side === "BUY" || o.side === "SELL") &&
    isInt(o.qty, 1) && isInt(o.price, 1) && isInt(o.at, 0));
  const alertsOk = arrayOf(v.alerts, (a) => isStr(a.id) && isSym(a.symbol) && isInt(a.target, 1) &&
    (a.dir === "above" || a.dir === "below") && (a.triggeredAt === undefined || isInt(a.triggeredAt, 0)));
  const listsOk = arrayOf(v.lists, (l) => isStr(l.id) && isStr(l.name) && Array.isArray(l.symbols) &&
    l.symbols.every(isSym) && new Set(l.symbols).size === l.symbols.length);
  return holdingsOk && ordersOk && alertsOk && listsOk;
}
