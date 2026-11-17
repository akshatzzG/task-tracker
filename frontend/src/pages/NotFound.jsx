import { Link } from 'react-router-dom'

export default function NotFound() {
  return <main className="error-page"><div className="eyebrow">404 · Page not found</div><h1>This page wandered off.</h1><p>The address may have changed, or the page may no longer exist.</p><Link className="button-primary" to="/dashboard">Return to your workspace</Link></main>
}