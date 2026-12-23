import { useEffect, useRef, useState } from "react";
import { getState, subscribeStore } from "../state/store";
import { inr } from "../lib/money";

export function Toasts() {
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  const seen = useRef(new Set(getState().alerts.filter((a) => a.triggeredAt).map((a) => a.id)));
  useEffect(() => subscribeStore(() => {
    const fresh = getState().alerts.filter((a) => a.triggeredAt && !seen.current.has(a.id));
    if (!fresh.length) return;
    fresh.forEach((a) => seen.current.add(a.id));
    setItems((x) => [...x, ...fresh.map((a) => ({ id: a.id, text: `${a.symbol} went ${a.dir} ${inr(a.target)}` }))]);
    fresh.forEach((a) => setTimeout(() => setItems((x) => x.filter((t) => t.id !== a.id)), 6000));
  }), []);
  return <div className="toasts" role="status">{items.map((t) => <div key={t.id}>{t.text}</div>)}</div>;
}
