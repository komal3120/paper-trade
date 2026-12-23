import test from "node:test";
import assert from "node:assert/strict";
import { applyOrder, hasCrossed } from "../src/lib/trade.ts";
import { parsePaise } from "../src/lib/money.ts";

const empty = { wallet: 100_000, holdings: {}, orders: [], alerts: [], lists: [] };
const order = (side: "BUY" | "SELL", qty: number, price: number) =>
  ({ id: "1", symbol: "TCS" as const, side, qty, price, at: 0 });
const ok = (r: ReturnType<typeof applyOrder>) => { assert.ok(typeof r !== "string", String(r)); return r; };

test("buy then sell all restores the wallet exactly", () => {
  const bought = ok(applyOrder(empty, order("BUY", 3, 10_005)));
  assert.equal(bought.wallet, 69_985);
  const sold = ok(applyOrder(bought, order("SELL", 3, 10_005)));
  assert.equal(sold.wallet, 100_000);
  assert.deepEqual(sold.holdings, {});
});

test("rejects overspending, overselling and fractions", () => {
  for (const o of [order("BUY", 11, 10_000), order("SELL", 1, 10_000), order("BUY", 1.5, 100), order("BUY", 0, 100)])
    assert.equal(typeof applyOrder(empty, o), "string");
});

test("alert fires only on a crossing", () => {
  const a = { id: "a", symbol: "TCS" as const, dir: "above" as const, target: 500 };
  assert.equal(hasCrossed(a, "TCS", 495, 500), true);
  assert.equal(hasCrossed(a, "TCS", 500, 505), false);
  assert.equal(hasCrossed({ ...a, triggeredAt: 1 }, "TCS", 495, 500), false);
});

test("parses prices without floating point", () => {
  assert.equal(parsePaise("1234.5"), 123450);
  for (const bad of ["0", "-1", "1.234", "abc", ""]) assert.equal(parsePaise(bad), null);
});
