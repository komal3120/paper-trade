// The 10 tradable stocks and their opening prices in rupees. No side effects, so pure code can import it.
export const BASE = { RELIANCE: 2950, TCS: 4100, INFY: 1850, HDFCBANK: 1700, ICICIBANK: 1250,
  SBIN: 820, ITC: 470, LT: 3600, BHARTIARTL: 1600, AXISBANK: 1150 };
export type Sym = keyof typeof BASE;
export const SYMBOLS = Object.keys(BASE) as Sym[];
export const isSym = (v: unknown): v is Sym => typeof v === "string" && Object.hasOwn(BASE, v);
