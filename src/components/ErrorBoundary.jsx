import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("❌ React crashed:", error);
    console.error(info);
    this.setState({ info });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, fontFamily: "system-ui" }}>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>App crashed</h1>
          <p style={{ marginTop: 8 }}>
            Copy/paste this error to fix it:
          </p>
          <pre
            style={{
              marginTop: 12,
              background: "#111",
              color: "#0f0",
              padding: 12,
              borderRadius: 8,
              overflow: "auto",
            }}
          >
            {String(this.state.error)}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}