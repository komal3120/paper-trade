import { useState } from "react";
import { Check, GripVertical, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { SYMBOLS, type Sym } from "../../market/feed";
import { Head, Row } from "../../components/PriceRow";
import { uid, update, useStore } from "../../state/store";
import type { Watchlist } from "../../state/types";
import { cn } from "@/lib/utils";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
      <Star className="size-5" />
      {children}
    </div>
  );
}

// The selected list lives in App, so it survives switching tabs.
export function Watchlists({ onPick, activeId, setActive }: { onPick: (s: Sym) => void; activeId: string; setActive: (id: string) => void }) {
  const lists = useStore((s) => s.lists);
  const [name, setName] = useState("");
  const [drag, setDrag] = useState<Sym | null>(null);
  const [over, setOver] = useState<Sym | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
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
  const full = !!list && list.symbols.length === SYMBOLS.length;
  // Where a dragged row will land: above the hovered row when moving up, below it when moving down.
  const dropEdge = (s: Sym) => {
    if (!list || !drag || over !== s || drag === s) return "";
    return list.symbols.indexOf(drag) > list.symbols.indexOf(s) ? "[&>td]:shadow-[inset_0_2px_0_var(--primary)]" : "[&>td]:shadow-[inset_0_-2px_0_var(--primary)]";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Watchlists</CardTitle>
        <CardDescription>Track the stocks you care about. Drag rows, or focus the grip and use arrow keys, to reorder.</CardDescription>
        {list && (
          <CardAction>
            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Delete list" className="text-muted-foreground hover:text-destructive">
                      <Trash2 />
                    </Button>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                <TooltipContent>Delete “{list.name}”</TooltipContent>
              </Tooltip>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete “{list.name}”?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes the list and its {list.symbols.length} {list.symbols.length === 1 ? "stock" : "stocks"}. Your holdings are not affected.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction variant="destructive"
                    onClick={() => update((s) => ({ ...s, lists: s.lists.filter((l) => l.id !== list.id) }))}>
                    Delete list
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {lists.map((l) => (
            <Button key={l.id} size="sm" variant={l.id === list?.id ? "default" : "outline"} aria-current={l.id === list?.id}
              className="rounded-full" onClick={() => setActive(l.id)}>
              {l.name}
              <span className={cn("text-xs tabular-nums", l.id === list?.id ? "opacity-70" : "text-muted-foreground")}>{l.symbols.length}</span>
            </Button>
          ))}
        </div>

        <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) create(); }}>
          <Input aria-label="List name" placeholder="New list name" maxLength={30} value={name}
            onChange={(e) => setName(e.target.value)} className="h-8 w-full sm:w-56" />
          <Button size="sm" disabled={!name.trim()}><Plus />Create list</Button>
          {list && (
            <Button type="button" size="sm" variant="outline" disabled={!name.trim()}
              onClick={() => { edit((l) => ({ ...l, name: name.trim() })); setName(""); }}>
              <Pencil />Rename list
            </Button>
          )}
          {list && (
            <div className="sm:ml-auto">
              <Select value=""
                onValueChange={(v) => { const s = v as Sym; edit((l) => l.symbols.includes(s) ? l : { ...l, symbols: [...l.symbols, s] }); }}>
                <SelectTrigger size="sm" aria-label="Add stock" className="w-44">
                  <SelectValue placeholder={full ? "All stocks added" : "Add stock"} />
                </SelectTrigger>
                <SelectContent>
                  {/* All 10 stocks are listed; ones already in the list are shown as added. */}
                  {SYMBOLS.map((s) => {
                    const added = list.symbols.includes(s);
                    return (
                      <SelectItem key={s} value={s} disabled={added}>
                        <span className="flex w-full items-center justify-between gap-3">
                          {s}{added && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Check className="size-3" />Added</span>}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          )}
        </form>

        {!list ? <Empty>No watchlists yet. Name one above and create it.</Empty>
          : !list.symbols.length ? <Empty>This list is empty. Add a stock to start watching it.</Empty>
          : (
            <Table>
              <Head extra={<TableHead className="w-24"><span className="sr-only">Actions</span></TableHead>} />
              <TableBody>
                {list.symbols.map((s, i) => (
                  <TableRow key={s} draggable onClick={() => onPick(s)}
                    className={cn("cursor-pointer", drag === s && "opacity-40", dropEdge(s))}
                    onDragStart={(e) => { e.dataTransfer.setData("text/plain", s); setDrag(s); }}
                    onDragOver={(e) => { e.preventDefault(); setOver(s); }}
                    onDragEnd={() => { setDrag(null); setOver(null); }}
                    onDrop={(e) => { e.preventDefault(); if (drag) move(drag, i); setDrag(null); setOver(null); }}>
                    <Row symbol={s}>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-7 cursor-grab text-muted-foreground"
                                aria-label={`Reorder ${s}: use up and down arrow keys`}
                                onKeyDown={(e) => {
                                  const step = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
                                  if (step) { e.preventDefault(); move(s, i + step); }
                                }}>
                                <GripVertical />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Drag, or press arrow keys</TooltipContent>
                          </Tooltip>
                          <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-destructive" aria-label={`Remove ${s}`}
                            onClick={() => edit((l) => ({ ...l, symbols: l.symbols.filter((x) => x !== s) }))}>
                            <X />
                          </Button>
                        </div>
                      </TableCell>
                    </Row>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
      </CardContent>
    </Card>
  );
}
