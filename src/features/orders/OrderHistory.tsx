import { inr } from "../../lib/money";
import { useStore } from "../../state/store";

export function OrderHistory() {
  const orders = useStore((s) => s.orders);
  return (
    <>
      <h2>Order history</h2>
      {!orders.length && <p className="empty">No orders yet.</p>}
      {orders.map((o) => <p key={o.id}>{new Date(o.at).toLocaleString("en-IN")}: {o.side === "BUY" ? "Bought" : "Sold"} {o.qty} {o.symbol} at {inr(o.price)} ({inr(o.price * o.qty)})</p>)}
    </>
  );
}
