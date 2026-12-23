import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { getState, subscribeStore } from "../state/store";
import { inr } from "../lib/money";
import { Toaster } from "@/components/ui/sonner";

/** Shows a toast once per alert, the first time it is seen as triggered. */
export function Toasts() {
  const seen = useRef(new Set(getState().alerts.filter((a) => a.triggeredAt).map((a) => a.id)));
  useEffect(() => subscribeStore(() => {
    const fresh = getState().alerts.filter((a) => a.triggeredAt && !seen.current.has(a.id));
    fresh.forEach((a) => {
      seen.current.add(a.id);
      toast.info(`${a.symbol} went ${a.dir} ${inr(a.target)}`, { id: a.id, description: "Price alert triggered", duration: 6000 });
    });
  }), []);
  // Several alerts can trigger on one tick: show them all instead of hiding the overflow.
  return <Toaster position="bottom-right" richColors closeButton expand visibleToasts={10} />;
}
