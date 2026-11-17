import { Component } from 'react'
import { Link } from 'react-router-dom'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('Application rendering error', error)
  }

  render() {
    if (this.state.hasError) {
      return <main className="error-page"><h1>That view could not load</h1><p>Try returning to your workspace.</p><Link className="button-primary" to="/dashboard">Go to dashboard</Link></main>
    }
    return this.props.children
  }
}