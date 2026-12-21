import { Component } from "react";

// Resilient React error boundary for both the app shell and lazy 3D WebGL viewports
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    // Keep console warning concise without leaking noisy stack dumps into the UI
    console.warn("OpportunityDNA boundary caught an error:", error?.message || error);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) return this.props.fallback;
      return (
        <main className="container container-narrow" style={{ paddingTop: 72 }}>
          <section className="surface-card stack" role="alert">
            <h1>Something interrupted this view</h1>
            <p className="muted">
              An unexpected error prevented this page from rendering. You can reload to restore your workspace.
            </p>
            <div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => window.location.reload()}
              >
                Reload page
              </button>
            </div>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
