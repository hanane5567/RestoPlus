import { Component } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fatal-error">
          <span className="fatal-error__icon" aria-hidden="true">
            <AlertTriangle size={26} />
          </span>
          <h1>Something went wrong</h1>
          <p>RestoPlus hit an unexpected error. Refreshing the page usually fixes it.</p>
          <button type="button" className="btn btn--primary btn--md" onClick={this.handleReload}>
            <RefreshCw size={16} aria-hidden="true" />
            <span>Reload application</span>
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
