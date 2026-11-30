import { Component, type ErrorInfo, type ReactNode } from "react";
import { tr } from "../tr";

type Props = { children: ReactNode };
type State = { failed: boolean };

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Jobsmith crashed:", error.message, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper p-6 text-center">
        <p className="text-lg font-semibold text-ink">{tr("results:crash.title")}</p>
        <p className="max-w-sm text-sm text-muted">
          {tr("results:crash.body")}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-ember px-5 py-2.5 font-semibold text-white"
        >
         {tr("results:crash.reload")}
        </button>
      </div>
    );
  }
}