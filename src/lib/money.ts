// All money is integer paise, so there is no floating-point drift.
const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
export const inr = (paise: number) => fmt.format(paise / 100);
export const signed = (paise: number) => (paise > 0 ? "+" : "") + inr(paise);
export const pct = (diff: number, base: number) =>
  `${diff > 0 ? "+" : ""}${(base ? (diff * 100) / base : 0).toFixed(2)}%`;
export const tone = (n: number) => (n > 0 ? "text-up" : n < 0 ? "text-down" : "text-muted-foreground");
/** "1234.5" -> 123450; null if not a positive amount with at most 2 decimals. */
export function parsePaise(s: string): number | null {
  const m = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(s.trim());
  if (!m) return null;
  const v = Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0"));
  return v > 0 ? v : null;
}
