import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, CheckSquare2, ChevronDown, CircleHelp, LayoutDashboard, ListTodo, LogOut, Menu, Moon, Search, Settings, Sun, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth'

const navigation = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'All tasks', to: '/tasks', icon: ListTodo, end: true },
  { label: 'Pending', to: '/tasks?status=pending', icon: CircleHelp, status: 'pending' },
  { label: 'In progress', to: '/tasks?status=in-progress', icon: CheckSquare2, status: 'in-progress' },
  { label: 'Completed', to: '/tasks?status=completed', icon: CheckSquare2, status: 'completed' },
]

function displayName(user) {
  return user?.name || user?.email?.split('@')[0] || 'Your account'
}

export default function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get('search') || '')
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('daymark_theme')
    document.documentElement.dataset.theme = saved === 'dark' ? 'dark' : 'light'
    return saved === 'dark'
  })

  function submitSearch(event) {
    event.preventDefault()
    const query = new URLSearchParams()
    if (search.trim()) query.set('search', search.trim())
    navigate(`/tasks${query.size ? `?${query}` : ''}`)
    setSidebarOpen(false)
  }

  function toggleTheme() {
    const next = !darkMode
    setDarkMode(next)
    document.documentElement.dataset.theme = next ? 'dark' : 'light'
    localStorage.setItem('daymark_theme', next ? 'dark' : 'light')
  }

  async function handleLogout() {
    try {
      await logout()
      toast.success('You are signed out')
    } catch (error) {
      toast.error(error.message)
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="app-shell">
      <button className={`mobile-scrim ${sidebarOpen ? 'visible' : ''}`} aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Main navigation">
        <NavLink className="brand" to="/dashboard" onClick={() => setSidebarOpen(false)}>
          <span className="brand-mark"><CheckSquare2 size={19} aria-hidden="true" /></span> daymark
        </NavLink>
        <div className="nav-label">Workspace</div>
        <nav className="nav-list">
          {navigation.map(({ label, to, icon: Icon, status, end }) => (
            <NavLink key={label} to={to} end={end} onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-link ${isActive && (status ? new URLSearchParams(location.search).get('status') === status : label === 'All tasks' ? !new URLSearchParams(location.search).has('status') : true) ? 'active' : ''}`}>
              <Icon size={16} aria-hidden="true" /> <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="nav-label" style={{ marginTop: 27 }}>Preferences</div>
        <nav className="nav-list">
          <NavLink className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} to="/settings" onClick={() => setSidebarOpen(false)}>
            <Settings size={16} aria-hidden="true" /><span>Settings</span>
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-note"><span className="workspace-dot" /><div><strong>Personal space</strong><span>Private to you</span></div></div>
          <div className="sidebar-user">
            <span className="avatar" aria-hidden="true">{displayName(user).slice(0, 1).toUpperCase()}</span>
            <div className="sidebar-user-copy"><strong>{displayName(user)}</strong><span>{user?.email}</span></div>
            <button type="button" className="sidebar-logout" title="Sign out" aria-label="Sign out" onClick={handleLogout}><LogOut size={15} /></button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button type="button" className="icon-button menu-toggle" aria-label={sidebarOpen ? 'Close menu' : 'Open menu'} onClick={() => setSidebarOpen((open) => !open)}>
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <form className="topbar-search" role="search" onSubmit={submitSearch}>
            <Search size={16} aria-hidden="true" />
            <input aria-label="Search tasks" placeholder="Search your tasks..." value={search} onChange={(event) => setSearch(event.target.value)} />
            {search && <button className="icon-button" type="button" aria-label="Clear search" onClick={() => setSearch('')}><X size={14} /></button>}
          </form>
          <div className="topbar-actions">
            <button type="button" className="icon-button" title={darkMode ? 'Switch to light theme' : 'Switch to dark theme'} aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggleTheme}>
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <div style={{ position: 'relative' }}>
              <button type="button" className="icon-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}><Bell size={17} /></button>
              {notificationsOpen && <div className="notification-panel" role="status"><strong>You're all caught up</strong><p>Upcoming tasks and reminders will appear here.</p></div>}
            </div>
            <span className="topbar-divider" />
            <span className="avatar" aria-label={`Signed in as ${displayName(user)}`}>{displayName(user).slice(0, 1).toUpperCase()}</span>
            <button type="button" className="icon-button" aria-label="Open profile settings" onClick={() => navigate('/settings')}><ChevronDown size={15} /></button>
          </div>
        </header>
        <Outlet />
      </div>
    </div>
  )
}