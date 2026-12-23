import { SYMBOLS, type Sym } from "../../market/feed";
import { Head, Row } from "../../components/PriceRow";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableRow } from "@/components/ui/table";

export function Market({ onPick }: { onPick: (s: Sym) => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Market overview</CardTitle>
        <CardDescription>Live prices for every listed stock. Pick a row to trade it.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <Head />
          <TableBody>
            {SYMBOLS.map((s) => <TableRow className="cursor-pointer" key={s} onClick={() => onPick(s)}><Row symbol={s} /></TableRow>)}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
