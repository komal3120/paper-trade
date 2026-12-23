import type { Sym } from "../market/symbols";

export interface Order { id: string; symbol: Sym; side: "BUY" | "SELL"; qty: number; price: number; at: number }
export interface Holding { qty: number; cost: number } // cost = total invested, paise
export interface Alert { id: string; symbol: Sym; target: number; dir: "above" | "below"; triggeredAt?: number }
export interface Watchlist { id: string; name: string; symbols: Sym[] }
export interface State { wallet: number; holdings: Partial<Record<Sym, Holding>>; orders: Order[]; alerts: Alert[]; lists: Watchlist[] }

