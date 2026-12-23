import { Component, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { resetData } from "../state/store";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto max-w-md space-y-4 p-8">
        <Alert variant="destructive">
          <AlertTriangle />
          <AlertTitle>Something went wrong</AlertTitle>
          <AlertDescription>Reload the page to continue. If this keeps happening, reset your saved data.</AlertDescription>
        </Alert>
        <div className="flex gap-2">
          <Button onClick={() => location.reload()}>Reload</Button>
          <Button variant="outline" onClick={() => { resetData(); location.reload(); }}>Reset saved data</Button>
        </div>
      </div>
    );
  }
}
