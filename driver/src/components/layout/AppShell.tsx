import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell, CalendarDays, CarFront, ChevronDown, CircleHelp, CreditCard,
  LayoutDashboard, LogOut, Menu, MessageSquare, Search, Settings,
  ShieldAlert, UserRound, X,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

const navigation = [
  { label: 'Dashboard', path: '/driver/dashboard', icon: LayoutDashboard },
  { label: 'Find Parking', path: '/driver/find-parking', icon: Search },
  { label: 'My Reservations', path: '/driver/reservations', icon: CalendarDays },
  { label: 'Check-in / Check-out', path: '/driver/check-in', icon: CarFront },
  { label: 'Parking History', path: '/driver/history', icon: CalendarDays },
  { label: 'Report Violation', path: '/driver/violations', icon: ShieldAlert },
  { label: 'Messages', path: '/driver/messages', icon: MessageSquare, badge: 3 },
  { label: 'Payments & Receipts', path: '/driver/payments', icon: CreditCard },
  { label: 'My Profile', path: '/driver/profile', icon: UserRound },
  { label: 'Settings', path: '/driver/settings', icon: Settings },
]

const titles: Record<string, { eyebrow: string; title: string }> = {
  '/driver/dashboard': { eyebrow: 'OVERVIEW', title: 'Dashboard' },
  '/driver/find-parking': { eyebrow: 'EXPLORE', title: 'Find Parking' },
  '/driver/reservations': { eyebrow: 'YOUR BOOKINGS', title: 'My Reservations' },
  '/driver/check-in': { eyebrow: 'PARKING SESSION', title: 'Check-in / Check-out' },
  '/driver/history': { eyebrow: 'ACTIVITY', title: 'Parking History' },
  '/driver/violations': { eyebrow: 'SUPPORT', title: 'Report Violation' },
  '/driver/messages': { eyebrow: 'COMMUNICATION', title: 'Messages' },
  '/driver/payments': { eyebrow: 'BILLING', title: 'Payments & Receipts' },
  '/driver/profile': { eyebrow: 'ACCOUNT', title: 'My Profile' },
  '/driver/settings': { eyebrow: 'PREFERENCES', title: 'Settings' },
}

export function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const heading = titles[location.pathname] ?? { eyebrow: 'PARKFLOW', title: 'Portal' }

  const logout = () => {
    localStorage.removeItem('parkflow_session')
    navigate('/', { replace: true })
  }

  const sidebar = (
    <>
      <div className="workspace-card">
        <div className="workspace-icon">P</div>
        <div>
          <strong>Driver workspace</strong>
          <span>Farhan Ahmed</span>
        </div>
        <ChevronDown size={14} />
      </div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{item.label}</span>
              {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
            </NavLink>
          )
        })}
      </nav>
      <div className="sidebar-footer">
        <div className="support-card">
          <CircleHelp size={18} />
          <div>
            <strong>Need help?</strong>
            <span>Our support team is online</span>
          </div>
        </div>
        <button className="logout-button" onClick={logout}>
          <LogOut size={17} />
          Log out
        </button>
      </div>
    </>
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">{sidebar}</aside>
      {drawerOpen ? (
        <div className="drawer-backdrop" role="presentation" onClick={() => setDrawerOpen(false)}>
          <aside className="sidebar drawer" onClick={(event) => event.stopPropagation()}>
            <button className="drawer-close" aria-label="Close menu" onClick={() => setDrawerOpen(false)}>
              <X size={20} />
            </button>
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="main-column">
        <header className="topbar">
          <button className="menu-button" aria-label="Open menu" onClick={() => setDrawerOpen(true)}>
            <Menu size={21} />
          </button>
          <div className="topbar-heading">
            <span>{heading.eyebrow}</span>
            <strong>{heading.title}</strong>
          </div>
          <label className="global-search">
            <Search size={16} />
            <input aria-label="Search anything" placeholder="Search anything..." onKeyDown={(event) => {
              if (event.key === 'Enter' && event.currentTarget.value.trim()) {
                navigate(`/driver/find-parking?q=${encodeURIComponent(event.currentTarget.value.trim())}`)
              }
            }} />
          </label>
          <button className="notification-button" aria-label="Notifications" onClick={() => toast.info('You’re all caught up in the driver demo.')}>
            <Bell size={18} />
            <span />
          </button>
          <div className="avatar-chip">FA</div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
