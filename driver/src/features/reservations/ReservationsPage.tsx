import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'
import type { Reservation } from '../../mocks/db'

export function ReservationsPage() {
  const query = useQuery({ queryKey: ['reservations'], queryFn: () => http<Reservation[]>('/api/v1/reservations') })
  return (
    <>
      <PageHeader eyebrow="YOUR BOOKINGS" title="My Reservations" subtitle="View and manage all your parking reservations." />
      {query.isLoading ? <div className="skeleton-card wide-skeleton" /> : null}
      {query.isError ? <div className="error-state"><h2>Could not load reservations</h2><button className="secondary-button" onClick={() => query.refetch()}>Retry</button></div> : null}
      {query.data ? <div className="content-card"><div className="reservation-list">{query.data.slice(0, 8).map((item) => <article key={item.id}><div><strong>{item.locationName}</strong><span>{item.area} · {item.spaceCode}</span></div><span className={`status ${item.status.toLowerCase()}`}>{item.status}</span><strong>৳{item.amount}</strong></article>)}</div></div> : null}
    </>
  )
}
