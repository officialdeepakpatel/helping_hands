import { Component } from "react";
import "./ErrorBoundary.css";

// Shows a friendly message instead of a blank page if something crashes.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Page error:", error, info);
  }

  goHome = () => {
    this.setState({ error: null });
    window.location.hash = "/";
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="error-page">
        <div className="error-box">
          <div className="error-icon">⚠️</div>
          <h1>Something went wrong</h1>
          <p>This page could not load. Try again, or go back to the home page.</p>
          <div className="error-buttons">
            <button type="button" className="error-reload" onClick={() => window.location.reload()}>
              Reload
            </button>
            <button type="button" className="error-home" onClick={this.goHome}>
              Go to home
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
