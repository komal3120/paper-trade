import { SYMBOLS, type Sym } from "../../market/feed";
import { Head, Row } from "../../components/PriceRow";

export function Market({ onPick }: { onPick: (s: Sym) => void }) {
  return <><Head />{SYMBOLS.map((s) => <div className="row clickable" key={s} onClick={() => onPick(s)}><Row symbol={s} /></div>)}</>;
}

