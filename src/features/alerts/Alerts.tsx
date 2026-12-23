import { useState } from "react";
import { getQuote, SYMBOLS, useQuote, type Sym } from "../../market/feed";
import { inr, parsePaise } from "../../lib/money";
import { uid, update, useStore } from "../../state/store";
import type { Alert } from "../../state/types";

function LivePrice({ symbol }: { symbol: Sym }) {
  return <span>LTP {inr(useQuote(symbol).ltp)}</span>;
}

export function Alerts() {
  const alerts = useStore((s) => s.alerts);
  const [symbol, setSymbol] = useState<Sym>("RELIANCE");
  const [dir, setDir] = useState<Alert["dir"]>("above");
  const [target, setTarget] = useState("");
  const [error, setError] = useState("");

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const t = parsePaise(target);
    if (!t) return setError("Enter a price above 0 with at most 2 decimals.");
    const now = getQuote(symbol).ltp;
    if (dir === "above" ? now >= t : now <= t) return setError(`${symbol} is already ${dir === "above" ? "at or above" : "at or below"} that price.`);
    update((s) => ({ ...s, alerts: [{ id: uid(), symbol, dir, target: t }, ...s.alerts] }));
    setTarget(""); setError("");
  };
  const group = (title: string, items: Alert[]) => (
    <>
      <h2>{title}</h2>
      {!items.length && <p className="empty">None yet.</p>}
      {items.map((a) => (
        <p className="bar" key={a.id}>{a.symbol} {a.dir} {inr(a.target)}
          {a.triggeredAt && <span>at {new Date(a.triggeredAt).toLocaleString("en-IN")}</span>}
          <button onClick={() => update((s) => ({ ...s, alerts: s.alerts.filter((x) => x.id !== a.id) }))}>Delete alert</button>
        </p>
      ))}
    </>
  );

  return (
    <>
      <form className="bar" onSubmit={save} noValidate>
        <select aria-label="Stock" value={symbol} onChange={(e) => setSymbol(e.target.value as Sym)}>{SYMBOLS.map((s) => <option key={s}>{s}</option>)}</select>
        <select aria-label="Direction" value={dir} onChange={(e) => setDir(e.target.value as Alert["dir"])}><option value="above">above</option><option value="below">below</option></select>
        <input aria-label="Target price" inputMode="decimal" placeholder="Target price" value={target} onChange={(e) => setTarget(e.target.value)} />
        <button>Create alert</button>
        <LivePrice symbol={symbol} />
      </form>
      <p className="down" role="alert">{error}</p>
      {group("Active alerts", alerts.filter((a) => !a.triggeredAt))}
      {group("Triggered alerts", alerts.filter((a) => a.triggeredAt))}
    </>
  );
}
