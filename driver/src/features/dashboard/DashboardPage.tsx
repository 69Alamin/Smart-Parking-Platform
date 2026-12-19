import { useQuery } from '@tanstack/react-query'
import { ArrowRight, CalendarDays, CarFront, CircleDollarSign, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'
import type { Reservation } from '../../mocks/db'

export function DashboardPage() {
  const reservationsQuery = useQuery({
    queryKey: ['reservations'],
    queryFn: () => http<Reservation[]>('/api/v1/reservations'),
  })
  const locationsQuery = useQuery({
    queryKey: ['locations'],
    queryFn: () => http<Array<{ id: string; name: string; area: string; hourlyRate: number; freeSpaces: number; distanceKm: number; imageUrl: string }>>('/api/v1/locations'),
  })

  if (reservationsQuery.isLoading || locationsQuery.isLoading) {
    return (
      <div aria-label="Loading dashboard">
        <div className="page-header"><div><span className="page-eyebrow">OVERVIEW</span><h1>Dashboard</h1></div></div>
        <div className="skeleton-grid">{[1, 2, 3, 4].map((item) => <div className="skeleton-card" key={item} />)}</div>
      </div>
    )
  }

  if (reservationsQuery.isError || locationsQuery.isError) {
    return (
      <div className="error-state">
        <h2>Could not load dashboard</h2>
        <p>Please try again.</p>
        <button className="secondary-button" onClick={() => { reservationsQuery.refetch(); locationsQuery.refetch() }}>Retry</button>
      </div>
    )
  }

  const reservations = reservationsQuery.data ?? []
  const locations = locationsQuery.data ?? []
  const upcoming = reservations.find((item) => item.status === 'Upcoming')
  const completed = reservations.filter((item) => item.status === 'Completed')
  const active = reservations.filter((item) => item.status === 'Active')
  const monthReservations = reservations.filter((item) => new Date(item.startAt).getMonth() === new Date().getMonth())
  const spending = completed.reduce((sum, item) => sum + item.amount, 0)
  const totalFree = locations.reduce((sum, item) => sum + item.freeSpaces, 0)
  const totalSpaces = 150
  const completionRate = reservations.length ? Math.round((completed.length / reservations.length) * 100) : 0

  const statCards = [
    { label: 'Total bookings', value: reservations.length, detail: `${monthReservations.length} bookings this month`, icon: CalendarDays },
    { label: 'Active reservations', value: active.length, detail: active[0] ? `Ends today at ${new Date(active[0].endAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'No active session', icon: CarFront },
    { label: 'Completed', value: completed.length, detail: `${completionRate}% completion rate`, icon: Clock3 },
    { label: 'Total spending', value: `৳${spending.toLocaleString('en-BD')}`, detail: 'Across paid sessions', icon: CircleDollarSign },
  ]

  return (
    <>
      <PageHeader
        eyebrow="OVERVIEW"
        title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, Farhan`}
        subtitle={new Date().toLocaleDateString('en-BD', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        actions={<><Link className="secondary-button" to="/driver/find-parking">Find parking</Link><Link className="primary-button" to="/driver/find-parking">Reserve a space <ArrowRight size={16} /></Link></>}
      />
      <section className="stat-grid" aria-label="Booking statistics">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <article className="stat-card" key={stat.label}>
              <div className="stat-icon"><Icon size={18} /></div>
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
              <small>{stat.detail}</small>
            </article>
          )
        })}
      </section>
      <section className="dashboard-grid">
        <article className="upcoming-card">
          <div className="card-heading">
            <div><span>UPCOMING RESERVATION</span><h2>{upcoming?.locationName ?? 'No upcoming reservation'}</h2></div>
            {upcoming ? <span className="status upcoming">Upcoming</span> : null}
          </div>
          {upcoming ? (
            <>
              <p>{upcoming.area} · {upcoming.level}</p>
              <div className="reservation-summary">
                <div className="date-block"><strong>{new Date(upcoming.startAt).getDate()}</strong><span>{new Date(upcoming.startAt).toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</span></div>
                <div><span>Reserved time</span><strong>{new Date(upcoming.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {new Date(upcoming.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong></div>
                <div><span>Duration</span><strong>{upcoming.durationMinutes / 60} hours</strong></div>
              </div>
              <div className="booking-details"><span><small>Space</small>{upcoming.spaceCode}</span><span><small>Vehicle</small>{upcoming.vehicleRegistration}</span><span><small>Booking ID</small>{upcoming.bookingId}</span></div>
              <div className="hero-links"><Link to="/driver/check-in">View check-in code <ArrowRight size={14} /></Link><Link to="/driver/reservations">Reservation details</Link></div>
            </>
          ) : <p>No reservation is scheduled.</p>}
        </article>
        <article className="live-card">
          <div className="card-heading"><div><span>LIVE AVAILABILITY</span><h2>Live nearby</h2></div></div>
          <div className="availability-ring"><strong>{Math.round((totalFree / totalSpaces) * 100)}%</strong><span>available</span></div>
          <p className="nearby-total">{totalFree} spaces available within 5 km</p>
          <Link className="secondary-button" to="/driver/find-parking">Explore nearby parking</Link>
        </article>
      </section>
    </>
  )
}
