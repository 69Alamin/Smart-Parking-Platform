import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'
import { printDocument } from '../../lib/print'
import type { Reservation } from '../../mocks/db'

export function HistoryPage() {
  const query = useQuery({ queryKey: ['reservations'], queryFn: () => http<Reservation[]>('/api/v1/reservations') })
  const past = query.data?.filter((item) => item.status === 'Completed' || item.status === 'Cancelled') ?? []

  return (
    <>
      <PageHeader eyebrow="ACTIVITY" title="Parking History" subtitle="Review completed and cancelled sessions. Print a receipt for any stay." />
      {query.isLoading ? <div className="skeleton-card wide-skeleton" /> : null}
      {query.isError ? <div className="error-state"><h2>Could not load parking history</h2><p>{query.error.message}</p><button className="secondary-button" onClick={() => query.refetch()}>Retry</button></div> : null}
      {query.data ? (
        <section className="content-card">
          <div className="content-toolbar"><strong>{past.length} past session{past.length === 1 ? '' : 's'}</strong><span>Saved in this browser demo</span></div>
          {past.length ? <div className="history-list">{past.map((item) => (
            <article key={item.id}>
              <div><strong>{item.locationName}</strong><span>{new Date(item.startAt).toLocaleDateString('en-BD', { dateStyle: 'medium' })} · {item.spaceCode} · {Math.round(item.durationMinutes / 60 * 10) / 10} hrs</span><small>{item.bookingId}</small></div>
              <span className={`status ${item.status.toLowerCase()}`}>{item.status}</span>
              <strong>৳{item.amount}</strong>
              {item.status === 'Completed' ? <button className="secondary-button" onClick={() => {
                const opened = printDocument('ParkFlow parking receipt', [
                  { label: 'Booking ID', value: item.bookingId },
                  { label: 'Location', value: item.locationName },
                  { label: 'Parking space', value: `${item.level} · ${item.spaceCode}` },
                  { label: 'Vehicle', value: item.vehicleRegistration },
                  { label: 'Start time', value: new Date(item.startAt).toLocaleString() },
                  { label: 'End time', value: new Date(item.endAt).toLocaleString() },
                  { label: 'Duration', value: `${Math.round(item.durationMinutes / 60 * 10) / 10} hours` },
                  { label: 'Payment', value: `৳${item.amount} · ${item.paymentMethod ?? 'Unpaid'}` },
                ])
                if (!opened) toast.error('Allow pop-ups to print or save this receipt as PDF.')
              }}>Download PDF</button> : <span />}
            </article>
          ))}</div> : <div className="empty-state"><h2>No past sessions yet</h2><p>Completed stays will appear here with printable receipts.</p></div>}
        </section>
      ) : null}
    </>
  )
}
