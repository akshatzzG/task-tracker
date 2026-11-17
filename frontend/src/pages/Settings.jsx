import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function Settings() {
  const { user } = useAuth()
  const [darkMode, setDarkMode] = useState(() => document.documentElement.dataset.theme === 'dark')

  function toggleTheme() {
    const next = !darkMode
    setDarkMode(next)
    document.documentElement.dataset.theme = next ? 'dark' : 'light'
    localStorage.setItem('daymark_theme', next ? 'dark' : 'light')
  }

  return (
    <main className="page-content">
      <header className="page-heading"><div><div className="eyebrow">Preferences</div><h1>Settings</h1><p>Manage your personal workspace preferences.</p></div></header>
      <section className="surface" style={{ maxWidth: 700 }}><header className="surface-header"><div><h2>Profile</h2><p>Your account information</p></div></header><div className="surface-body" style={{ display: 'grid', gap: 18 }}><div className="field"><label htmlFor="profile-name">Name</label><input id="profile-name" readOnly value={user?.name || ''} /></div><div className="field"><label htmlFor="profile-email">Email</label><input id="profile-email" readOnly value={user?.email || ''} /></div></div></section>
      <section className="surface" style={{ maxWidth: 700, marginTop: 15 }}><header className="surface-header"><div><h2>Appearance</h2><p>Choose the workspace theme on this device</p></div></header><div className="surface-body"><button type="button" className="button-secondary" onClick={toggleTheme}>{darkMode ? <Sun size={15} /> : <Moon size={15} />}{darkMode ? 'Switch to light theme' : 'Switch to dark theme'}</button></div></section>
    </main>
  )
}