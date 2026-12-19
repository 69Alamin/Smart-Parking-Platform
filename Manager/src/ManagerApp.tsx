import { FormEvent, useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  BarChart3, Building2, CalendarDays, CarFront, ChevronRight,
  CircleHelp, ClipboardList, Download, LogOut, Menu, MessageSquare,
  ParkingCircle, Send, ShieldAlert, X,
} from 'lucide-react'
import { toast, Toaster } from 'sonner'
import { db, saveMockData, type Message, type Reservation, type Violation } from '../../driver/src/mocks/db'
import { printDocument } from '../../driver/src/lib/print'
import './index.css'

type SpaceStatus = 'Available' | 'Occupied' | 'Blocked'
type ManagedSpace = { id: string; status: SpaceStatus }

const managerLocation = 'Bashundhara City Parking'
const initialSpaces = Array.from({ length: 20 }, (_, index): ManagedSpace => ({
  id: `B${index < 10 ? 1 : 2}-${String(index % 10 + 1).padStart(2, '0')}`,
  status: index % 8 === 0 ? 'Occupied' : index % 11 === 0 ? 'Blocked' : 'Available',
}))
const navigation = [
  { title: 'Overview', path: '/manager/dashboard', icon: BarChart3 },
  { title: 'Reservations', path: '/manager/reservations', icon: CalendarDays },
  { title: 'Parking spaces', path: '/manager/spaces', icon: ParkingCircle },
  { title: 'Check-in / check-out', path: '/manager/check-in', icon: CarFront },
  { title: 'Violations', path: '/manager/violations', icon: ShieldAlert },
  { title: 'Monthly reports', path: '/manager/reports', icon: ClipboardList },
  { title: 'Driver chat', path: '/manager/messages', icon: MessageSquare },
]

function storedSpaces(): ManagedSpace[] {
  try {
    const saved = localStorage.getItem('parkflow_manager_spaces')
    if (!saved) return initialSpaces
    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed as ManagedSpace[] : initialSpaces
  } catch {
    localStorage.removeItem('parkflow_manager_spaces')
    return initialSpaces
  }
}

function storedViolations(): Violation[] {
  try {
    const saved = localStorage.getItem('parkflow_demo_violations')
    if (!saved) return db.violations
    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed as Violation[] : db.violations
  } catch {
    localStorage.removeItem('parkflow_demo_violations')
    return db.violations
  }
}

function storedMessages(): Message[] {
  try {
    const saved = localStorage.getItem('parkflow_demo_messages')
    if (!saved) return db.messages
    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed as Message[] : db.messages
  } catch {
    localStorage.removeItem('parkflow_demo_messages')
    return db.messages
  }
}

function PageTitle({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return <div className="page-header"><div><h1>{title}</h1><p>{text}</p></div>{action}</div>
}

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return <section className="panel"><header className="panel-head"><div><h2>{title}</h2>{subtitle ? <p>{subtitle}</p> : null}</div></header>{children}</section>
}

function badge(status: string) {
  return <span className={`badge ${status.toLowerCase().replaceAll(' ', '-')}`}>{status}</span>
}

export default function ManagerApp() {
  const location = useLocation()
  const navigateTo = useNavigate()
  const path = location.pathname
  const [drawer, setDrawer] = useState(false)
  const [authenticated, setAuthenticated] = useState(() => localStorage.getItem('parkflow_manager_session') === 'active')
  const [spaces, setSpaces] = useState(storedSpaces)
  const [reservations, setReservations] = useState<Reservation[]>(db.reservations)
  const [violations, setViolations] = useState(storedViolations)
  const [messages, setMessages] = useState(storedMessages)
  const [selected, setSelected] = useState<Reservation | null>(null)
  const [otp, setOtp] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const page = path.split('/')[2] || 'dashboard'
  const title = navigation.find((item) => item.path.endsWith(page))?.title ?? 'Overview'
  const openBookings = reservations.filter((item) => item.status === 'Upcoming' || item.status === 'Active')
  const visibleBookings = useMemo(() => reservations.filter((item) =>
    `${item.bookingId} ${item.locationName} ${item.vehicleRegistration} ${item.status}`.toLowerCase().includes(search.toLowerCase()),
  ), [reservations, search])

  function persistReservations(next: Reservation[]) {
    setReservations(next)
    db.reservations = next
    saveMockData()
  }

  function persistViolations(next: Violation[]) {
    setViolations(next)
    db.violations = next
    localStorage.setItem('parkflow_demo_violations', JSON.stringify(next))
  }

  function navigate(nextPath: string) {
    navigateTo(nextPath)
    setDrawer(false)
  }

  function verifySession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    if (otp !== '482916') {
      toast.error('Incorrect OTP. Confirm the driver has provided the six-digit demo code.')
      return
    }
    const status: Reservation['status'] = selected.status === 'Upcoming' ? 'Active' : 'Completed'
    const next = reservations.map((item) => item.id === selected.id
      ? { ...item, status, ...(status === 'Completed' ? { endAt: new Date().toISOString() } : {}) }
      : item)
    if (status === 'Completed') {
      const location = db.locations.find((item) => item.id === selected.locationId)
      if (location) location.freeSpaces = Math.min(location.totalSpaces, location.freeSpaces + 1)
    }
    persistReservations(next)
    setSelected(null)
    setOtp('')
    toast.success(status === 'Active' ? `${selected.bookingId} checked in to ${selected.spaceCode}.` : `${selected.bookingId} checked out.`)
  }

  function cycleSpace(space: ManagedSpace) {
    const nextStatus: SpaceStatus = space.status === 'Available' ? 'Occupied' : space.status === 'Occupied' ? 'Blocked' : 'Available'
    const next = spaces.map((item) => item.id === space.id ? { ...item, status: nextStatus } : item)
    const location = db.locations.find((item) => item.name === managerLocation)
    if (location && space.status === 'Available') location.freeSpaces = Math.max(0, location.freeSpaces - 1)
    if (location && space.status === 'Blocked') location.freeSpaces = Math.min(location.totalSpaces, location.freeSpaces + 1)
    setSpaces(next)
    localStorage.setItem('parkflow_manager_spaces', JSON.stringify(next))
    saveMockData()
    toast.success(`${space.id} is now ${nextStatus.toLowerCase()}.`)
  }

  function resolveViolation(item: Violation) {
    const next = violations.map((row) => row.id === item.id ? { ...row, status: row.status === 'Resolved' ? 'Open' as const : 'Resolved' as const } : row)
    persistViolations(next)
    toast.success(`${item.id} marked ${item.status === 'Resolved' ? 'open' : 'resolved'}.`)
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = message.trim()
    if (!text) {
      toast.error('Write a message before sending.')
      return
    }
    const next = [...messages, {
      id: `msg-${Date.now()}`,
      sender: 'manager' as const,
      text,
      createdAt: new Date().toISOString(),
      locationName: managerLocation,
    }]
    setMessages(next)
    db.messages = next
    saveMockData()
    setMessage('')
    toast.success('Message sent to the driver conversation.')
  }

  function printMonthlyReport() {
    const locationReservations = reservations.filter((item) => item.locationName === managerLocation)
    const month = new Date().toLocaleDateString('en-BD', { month: 'long', year: 'numeric' })
    const revenue = locationReservations.filter((item) => item.status === 'Completed').reduce((sum, item) => sum + item.amount, 0)
    const opened = printDocument(`${month} parking report`, [
      { label: 'Location', value: managerLocation },
      { label: 'Report period', value: month },
      { label: 'Total reservations', value: String(locationReservations.length) },
      { label: 'Completed reservations', value: String(locationReservations.filter((item) => item.status === 'Completed').length) },
      { label: 'Active reservations', value: String(locationReservations.filter((item) => item.status === 'Active').length) },
      { label: 'Open violations', value: String(violations.filter((item) => item.status !== 'Resolved').length) },
      { label: 'Recorded demo revenue', value: `৳${revenue.toLocaleString('en-BD')}` },
      { label: 'Available spaces', value: String(spaces.filter((item) => item.status === 'Available').length) },
      { label: 'Occupied spaces', value: String(spaces.filter((item) => item.status === 'Occupied').length) },
      { label: 'Blocked spaces', value: String(spaces.filter((item) => item.status === 'Blocked').length) },
    ])
    if (!opened) toast.error('Allow pop-ups to print or save this report as PDF.')
  }

  const layout = (content: React.ReactNode) => (
    <div className="admin-portal">
      <Toaster position="top-right" richColors />
      <div className="app-shell">
        <aside className={drawer ? 'sidebar open' : 'sidebar'}>
          <button className="drawer-close" aria-label="Close menu" onClick={() => setDrawer(false)}><X /></button>
          <div className="brand"><span className="logo-mark"><CarFront /></span><strong>Park<em>Flow</em></strong></div>
          <div className="workspace"><span className="avatar">NM</span><div><small>Manager workspace</small><b>Nusrat Rahman</b></div><ChevronRight size={16} /></div>
          <nav>{navigation.map(({ title: itemTitle, path: itemPath, icon: Icon }) => <NavLink key={itemPath} to={itemPath} onClick={() => setDrawer(false)} className={path === itemPath ? 'active' : ''}><Icon size={18} /><span>{itemTitle}</span></NavLink>)}</nav>
          <div className="sidebar-bottom"><div className="help-box"><span><CircleHelp size={18} /></span><div><b>Need help?</b><small>Demo support is available</small></div></div><button className="logout" onClick={() => { localStorage.removeItem('parkflow_manager_session'); setAuthenticated(false); navigate('/'); toast.success('Signed out of the manager demo.') }}><LogOut size={18} />Log out</button></div>
        </aside>
        {drawer ? <div className="drawer-backdrop" onClick={() => setDrawer(false)} /> : null}
        <div className="main">
          <header className="topbar"><button className="menu-btn" aria-label="Open menu" onClick={() => setDrawer(true)}><Menu /></button><div className="top-title"><small>Parking Manager</small><b>{title}</b></div><div className="top-actions"><span className="badge active">{managerLocation}</span><span className="avatar small">NR</span></div></header>
          <div className="content">{content}</div>
        </div>
      </div>
      {selected ? <div className="modal-backdrop" onMouseDown={() => setSelected(null)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="manager-otp-title" onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><h2 id="manager-otp-title">{selected.status === 'Upcoming' ? 'Verify driver check-in' : 'Verify driver check-out'}</h2><button className="icon-btn" aria-label="Close" onClick={() => setSelected(null)}><X size={18} /></button></div><form className="form" onSubmit={verifySession}><p><strong>{selected.bookingId}</strong> · {selected.locationName} · Space {selected.spaceCode}</p><label>Driver OTP<input value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="6-digit code" required /></label><p className="manager-otp-note">Demo verification code: <strong>482916</strong>. An incorrect code leaves the reservation unchanged.</p><button className="btn primary" type="submit">{selected.status === 'Upcoming' ? 'Verify & check in' : 'Verify & check out'}</button></form></section></div> : null}
    </div>
  )

  if (!authenticated) return <div className="admin-portal"><Toaster position="top-right" richColors /><main className="manager-login"><form className="manager-login-card" onSubmit={(event) => { event.preventDefault(); localStorage.setItem('parkflow_manager_session', 'active'); setAuthenticated(true); toast.success('Signed in to the parking manager demo.') }}><span className="logo-mark"><CarFront /></span><h1>Parking manager sign in</h1><p>Demo access is local to this browser. Use any valid email and password.</p><label>Email address<input type="email" placeholder="manager@parkflow.bd" required /></label><label>Password<input type="password" placeholder="Enter password" required /></label><button className="btn primary" type="submit">Sign in</button></form></main></div>

  if (page === 'reservations') return layout(<>
    <PageTitle title="Reservations" text="View and manage reservations for your assigned parking area." />
    <Panel title="All reservations" subtitle={`${visibleBookings.length} booking records`}>
      <div className="toolbar"><input className="manager-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search booking, vehicle or status" /></div>
      <table><thead><tr><th>BOOKING / DRIVER</th><th>SPACE</th><th>TIME SLOT</th><th>STATUS</th><th>AMOUNT</th><th>ACTION</th></tr></thead><tbody>
        {visibleBookings.map((item) => <tr key={item.id}><td><b>{item.bookingId}</b><small>{item.vehicleRegistration}</small></td><td>{item.level} · {item.spaceCode}</td><td>{new Date(item.startAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })} – {new Date(item.endAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</td><td>{badge(item.status)}</td><td>৳{item.amount}</td><td>{item.status === 'Upcoming' || item.status === 'Active' ? <button className="outline" onClick={() => setSelected(item)}>{item.status === 'Upcoming' ? 'Check in' : 'Check out'}</button> : badge(item.status)}</td></tr>)}
      </tbody></table>
    </Panel>
  </>)

  if (page === 'spaces') return layout(<>
    <PageTitle title="Parking space status" text="Click any space to cycle between Available, Occupied, and Blocked." />
    <div className="legend-card"><span><i className="available" />Available <b>{spaces.filter((item) => item.status === 'Available').length}</b></span><span><i className="occupied" />Occupied <b>{spaces.filter((item) => item.status === 'Occupied').length}</b></span><span><i className="blocked" />Blocked <b>{spaces.filter((item) => item.status === 'Blocked').length}</b></span></div>
    <Panel title={`${managerLocation} · Ground floor`} subtitle="Changes are saved in this browser."><div className="manager-space-grid">{spaces.map((space) => <button key={space.id} className={`manager-space ${space.status.toLowerCase()}`} onClick={() => cycleSpace(space)}><ParkingCircle size={19} /><b>{space.id}</b><small>{space.status}</small></button>)}</div></Panel>
  </>)

  if (page === 'check-in') return layout(<>
    <PageTitle title="OTP check-in / check-out" text="Verify the driver's one-time code to open or complete their parking session." />
    <Panel title="Reservations ready for verification" subtitle="Demo OTP: 482916">
      {openBookings.length ? <table><thead><tr><th>BOOKING</th><th>LOCATION / SPACE</th><th>VEHICLE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
        {openBookings.map((item) => <tr key={item.id}><td><b>{item.bookingId}</b></td><td>{item.locationName}<small>{item.level} · {item.spaceCode}</small></td><td>{item.vehicleRegistration}</td><td>{badge(item.status)}</td><td><button className="btn primary" onClick={() => setSelected(item)}>{item.status === 'Upcoming' ? 'Verify check-in' : 'Verify check-out'}</button></td></tr>)}
      </tbody></table> : <div className="empty">No reservations are ready for verification.</div>}
    </Panel>
  </>)

  if (page === 'violations') return layout(<>
    <PageTitle title="Violation reports" text="Review driver-reported parking issues and update their tracking status." />
    <Panel title="Reports" subtitle={`${violations.filter((item) => item.status !== 'Resolved').length} open reports`}>
      {violations.length ? <table><thead><tr><th>REFERENCE / CATEGORY</th><th>LOCATION</th><th>DETAILS</th><th>REPORTED</th><th>STATUS / ACTION</th></tr></thead><tbody>
        {violations.map((item) => <tr key={item.id}><td><b>{item.id}</b><small>{item.category}</small></td><td>{item.locationName}</td><td>{item.description}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td><td>{badge(item.status)} <button className="success-text" onClick={() => resolveViolation(item)}>{item.status === 'Resolved' ? 'Reopen' : 'Resolve'}</button></td></tr>)}
      </tbody></table> : <div className="empty">No driver reports have been submitted.</div>}
    </Panel>
  </>)

  if (page === 'messages') return layout(<>
    <PageTitle title="Driver chat" text="Reply to driver messages for this parking location." />
    <section className="manager-chat"><div className="manager-chat-feed">{messages.filter((item) => item.locationName === managerLocation).map((item) => <article key={item.id} className={item.sender}><b>{item.sender === 'manager' ? 'You · Parking manager' : 'Driver'}</b><p>{item.text}</p><small>{new Date(item.createdAt).toLocaleString()}</small></article>)}{messages.every((item) => item.locationName !== managerLocation) ? <p className="empty">No messages in this conversation yet.</p> : null}</div>
      <form className="manager-chat-form" onSubmit={sendMessage}><input value={message} onChange={(event) => setMessage(event.target.value)} maxLength={500} placeholder="Write a reply…" aria-label="Message to driver" /><button className="btn primary"><Send size={16} />Send reply</button></form>
    </section>
  </>)

  if (page === 'reports') return layout(<>
    <PageTitle title="Monthly parking report" text="Generate an area performance report and print or save it as PDF." action={<button className="btn primary" onClick={printMonthlyReport}><Download size={17} />Generate monthly PDF</button>} />
    <div className="stats-grid three"><div className="stat-card"><div className="stat-top"><span className="stat-icon"><CalendarDays /></span><span>Total reservations</span></div><strong>{reservations.length}</strong><small>All recorded booking statuses</small></div><div className="stat-card"><div className="stat-top"><span className="stat-icon blue"><BarChart3 /></span><span>Completed revenue</span></div><strong>৳{reservations.filter((item) => item.status === 'Completed').reduce((sum, item) => sum + item.amount, 0).toLocaleString('en-BD')}</strong><small>Demo totals, completed reservations</small></div><div className="stat-card"><div className="stat-top"><span className="stat-icon amber"><Building2 /></span><span>Space occupancy</span></div><strong>{Math.round(spaces.filter((item) => item.status === 'Occupied').length / spaces.length * 100)}%</strong><small>{spaces.length} managed spaces</small></div></div>
    <Panel title="Report preview" subtitle={`${new Date().toLocaleDateString('en-BD', { month: 'long', year: 'numeric' })} · ${managerLocation}`}><table><thead><tr><th>METRIC</th><th>RESULT</th></tr></thead><tbody><tr><td>Completed bookings</td><td>{reservations.filter((item) => item.status === 'Completed').length}</td></tr><tr><td>Upcoming / active</td><td>{openBookings.length}</td></tr><tr><td>Open violations</td><td>{violations.filter((item) => item.status !== 'Resolved').length}</td></tr><tr><td>Free / occupied / blocked spaces</td><td>{spaces.filter((item) => item.status === 'Available').length} / {spaces.filter((item) => item.status === 'Occupied').length} / {spaces.filter((item) => item.status === 'Blocked').length}</td></tr></tbody></table></Panel>
  </>)

  return layout(<>
    <PageTitle title="Parking area overview" text={`Today's operating snapshot for ${managerLocation}.`} action={<button className="btn secondary" onClick={() => navigate('/manager/reports')}><Download size={17} />Monthly report</button>} />
    <div className="stats-grid three"><div className="stat-card"><div className="stat-top"><span className="stat-icon blue"><CalendarDays /></span><span>Reservations</span></div><strong>{reservations.length}</strong><small>{openBookings.length} require session handling</small></div><div className="stat-card"><div className="stat-top"><span className="stat-icon"><ParkingCircle /></span><span>Available spaces</span></div><strong>{spaces.filter((item) => item.status === 'Available').length}</strong><small>Of {spaces.length} managed spaces</small></div><div className="stat-card"><div className="stat-top"><span className="stat-icon amber"><ShieldAlert /></span><span>Open reports</span></div><strong>{violations.filter((item) => item.status !== 'Resolved').length}</strong><small>Driver-submitted issue reports</small></div></div>
    <Panel title="Next reservations" subtitle="Check in or check out using the driver's six-digit OTP."><table><thead><tr><th>BOOKING</th><th>SPACE</th><th>TIME</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{openBookings.slice(0, 5).map((item) => <tr key={item.id}><td><b>{item.bookingId}</b><small>{item.vehicleRegistration}</small></td><td>{item.spaceCode}</td><td>{new Date(item.startAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</td><td>{badge(item.status)}</td><td><button className="outline" onClick={() => { navigate('/manager/check-in'); setSelected(item) }}>{item.status === 'Upcoming' ? 'Check in' : 'Check out'}</button></td></tr>)}</tbody></table></Panel>
    <div className="manager-quick-links">{navigation.slice(1).map(({ path: itemPath, title: itemTitle, icon: Icon }) => <button key={itemPath} onClick={() => navigate(itemPath)}><Icon size={18} /><span>{itemTitle}</span><ChevronRight size={16} /></button>)}</div>
  </>)

}
