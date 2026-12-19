import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'
import { printDocument } from '../../lib/print'
import type { Reservation } from '../../mocks/db'

const dateTime = (value: string) => new Date(value).toLocaleString('en-BD', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function ReservationsPage() {
  const client = useQueryClient()
  const [filter, setFilter] = useState('All')
  const [expanded, setExpanded] = useState<string | null>(null)
  const query = useQuery({ queryKey: ['reservations'], queryFn: () => http<Reservation[]>('/api/v1/reservations') })
  const cancel = useMutation({
    mutationFn: (id: string) => http<Reservation>(`/api/v1/reservations/${id}/cancel`, { method: 'POST' }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['reservations'] })
      await client.invalidateQueries({ queryKey: ['locations'] })
      toast.success('Reservation cancelled. Your demo parking availability has been updated.')
    },
    onError: (error: Error) => toast.error(error.message),
  })
  const reservations = query.data?.filter((item) => filter === 'All' || item.status === filter) ?? []

  return (
    <>
      <PageHeader eyebrow="YOUR BOOKINGS" title="My Reservations" subtitle="Review bookings, cancel eligible slots, or print a reservation receipt." />
      {query.isLoading ? <div className="skeleton-card wide-skeleton" /> : null}
      {query.isError ? <div className="error-state"><h2>Could not load reservations</h2><p>{query.error.message}</p><button className="secondary-button" onClick={() => query.refetch()}>Retry</button></div> : null}
      {query.data ? (
        <div className="content-card">
          <div className="content-toolbar">
            <label htmlFor="reservation-filter">Show</label>
            <select id="reservation-filter" value={filter} onChange={(event) => setFilter(event.target.value)}>
              {['All', 'Upcoming', 'Active', 'Completed', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}
            </select>
            <span>{reservations.length} booking{reservations.length === 1 ? '' : 's'}</span>
          </div>
          {reservations.length ? (
            <div className="reservation-list">
              {reservations.map((item) => (
                <article key={item.id} className="reservation-record">
                  <div className="reservation-record-main">
                    <div><strong>{item.locationName}</strong><span>{item.area} · {item.level} · Space {item.spaceCode}</span></div>
                    <span className={`status ${item.status.toLowerCase()}`}>{item.status}</span>
                    <strong>৳{item.amount.toLocaleString('en-BD')}</strong>
                  </div>
                  <div className="reservation-record-actions">
                    <button className="secondary-button" onClick={() => setExpanded(expanded === item.id ? null : item.id)}>
                      {expanded === item.id ? 'Hide details' : 'Details'}
                    </button>
                    <button className="secondary-button" onClick={() => {
                      const opened = printDocument('ParkFlow reservation receipt', [
                        { label: 'Booking ID', value: item.bookingId },
                        { label: 'Location', value: item.locationName },
                        { label: 'Space', value: `${item.level} · ${item.spaceCode}` },
                        { label: 'Vehicle', value: item.vehicleRegistration },
                        { label: 'Start', value: dateTime(item.startAt) },
                        { label: 'End', value: dateTime(item.endAt) },
                        { label: 'Status', value: item.status },
                        { label: 'Total paid', value: `৳${item.amount}` },
                        { label: 'Payment method', value: item.paymentMethod ? `${item.paymentMethod} ending ${item.paymentLast4}` : 'Not paid' },
                      ])
                      if (!opened) toast.error('Allow pop-ups to print or save this receipt as PDF.')
                    }}>Print receipt</button>
                    {item.status === 'Upcoming' ? (
                      <button className="secondary-button danger-button" disabled={cancel.isPending} onClick={() => {
                        if (window.confirm(`Cancel booking ${item.bookingId}?`)) cancel.mutate(item.id)
                      }}>{cancel.isPending ? 'Cancelling…' : 'Cancel booking'}</button>
                    ) : null}
                  </div>
                  {expanded === item.id ? (
                    <div className="reservation-expanded">
                      <span><small>Booking ID</small>{item.bookingId}</span>
                      <span><small>Reserved time</small>{dateTime(item.startAt)} – {dateTime(item.endAt)}</span>
                      <span><small>Duration</small>{Math.round(item.durationMinutes / 60 * 10) / 10} hours</span>
                      <span><small>Vehicle</small>{item.vehicleRegistration}</span>
                      <span><small>Check-in OTP</small>{item.status === 'Upcoming' ? '482916' : item.status === 'Active' ? 'Use 482916 to check out' : 'No active OTP'}</span>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          ) : <div className="empty-state"><h2>No {filter.toLowerCase()} bookings</h2><p>Choose another filter or reserve a parking space.</p><a className="primary-button" href="/driver/find-parking">Find parking</a></div>}
        </div>
      ) : null}
    </>
  )
}
