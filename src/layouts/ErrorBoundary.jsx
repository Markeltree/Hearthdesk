import { Component } from 'react'

class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="text-center py-5">
        <h4>This page ran into a problem</h4>
        <p className="text-muted">Your data is safe. Reload the page to try again.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    )
  }
}
export default ErrorBoundary
