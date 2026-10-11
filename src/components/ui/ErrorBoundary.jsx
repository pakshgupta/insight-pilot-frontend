import { Component } from "react";

// Isolates a failing widget (e.g. an unexpected chart payload) so one bad
// result never blanks the whole workspace.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("Widget crashed:", error);
  }

  render() {
    if (this.state.failed) {
      return (
        this.props.fallback ?? (
          <div className="rounded-xl border border-dashed border-line-strong bg-sunken p-6 text-center text-sm text-ink-3">
            This visual couldn&apos;t be rendered.
          </div>
        )
      );
    }
    return this.props.children;
  }
}
