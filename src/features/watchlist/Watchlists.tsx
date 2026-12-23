import { useState } from "react";
import { SYMBOLS, type Sym } from "../../market/feed";
import { Head, Row } from "../../components/PriceRow";
import { uid, update, useStore } from "../../state/store";
import type { Watchlist } from "../../state/types";

export function Watchlists({ onPick }: { onPick: (s: Sym) => void }) {
  const lists = useStore((s) => s.lists);
  const [activeId, setActive] = useState("");
  const [name, setName] = useState("");
  const [drag, setDrag] = useState<Sym | null>(null);
  const list = lists.find((l) => l.id === activeId) ?? lists[0];

  const edit = (fn: (l: Watchlist) => Watchlist) =>
    update((s) => ({ ...s, lists: s.lists.map((l) => (l.id === list.id ? fn(l) : l)) }));
  const move = (sym: Sym, to: number) => edit((l) => {
    if (to < 0 || to >= l.symbols.length) return l;
    const symbols = l.symbols.filter((x) => x !== sym);
    symbols.splice(to, 0, sym);
    return { ...l, symbols };
  });
  const create = () => {
    const id = uid();
    update((s) => ({ ...s, lists: [...s.lists, { id, name: name.trim(), symbols: [] }] }));
    setActive(id); setName("");
  };

  return (
    <>
      <div className="bar">
        {lists.map((l) => <button key={l.id} aria-current={l.id === list?.id} onClick={() => setActive(l.id)}>{l.name}</button>)}
        <input aria-label="List name" placeholder="List name" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
        <button disabled={!name.trim()} onClick={create}>Create list</button>
        {list && <button disabled={!name.trim()} onClick={() => { edit((l) => ({ ...l, name: name.trim() })); setName(""); }}>Rename list</button>}
        {list && <button onClick={() => update((s) => ({ ...s, lists: s.lists.filter((l) => l.id !== list.id) }))}>Delete list</button>}
      </div>
      {!list ? <p className="empty">No watchlists yet. Name one above and create it.</p> : <>
        <select aria-label="Add stock" value="" onChange={(e) => { const s = e.target.value as Sym; edit((l) => l.symbols.includes(s) ? l : { ...l, symbols: [...l.symbols, s] }); }}>
          <option value="" disabled>Add stock</option>
          {SYMBOLS.filter((s) => !list.symbols.includes(s)).map((s) => <option key={s}>{s}</option>)}
        </select>
        {!list.symbols.length ? <p className="empty">This list is empty. Add a stock to start watching it.</p> : <Head />}
        {list.symbols.map((s, i) => (
          <div className="row clickable" key={s} draggable onClick={() => onPick(s)}
            onDragStart={(e) => { e.dataTransfer.setData("text/plain", s); setDrag(s); }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (drag) move(drag, i); setDrag(null); }}>
            <Row symbol={s}>
              <span className="actions" onClick={(e) => e.stopPropagation()}>
                <button aria-label={`Reorder ${s}: use up and down arrow keys`} title="Drag, or press arrow keys"
                  onKeyDown={(e) => {
                    const step = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
                    if (step) { e.preventDefault(); move(s, i + step); }
                  }}>↕</button>
                <button aria-label={`Remove ${s}`} onClick={() => edit((l) => ({ ...l, symbols: l.symbols.filter((x) => x !== s) }))}>×</button>
              </span>
            </Row>
          </div>
        ))}
      </>}
    </>
  );
}
