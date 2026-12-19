import { useQuery } from '@tanstack/react-query'
import { CreditCard, Download } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'
import { printDocument } from '../../lib/print'
import type { Reservation } from '../../mocks/db'

export function PaymentsPage() {
  const query = useQuery({ queryKey: ['reservations'], queryFn: () => http<Reservation[]>('/api/v1/reservations') })
  const paid = query.data?.filter((item) => item.paymentMethod && item.status !== 'Cancelled') ?? []
  const total = paid.reduce((sum, item) => sum + item.amount, 0)

  return (
    <>
      <PageHeader eyebrow="BILLING" title="Payments & Receipts" subtitle="See your recorded demo payments and print receipts as PDF." />
      {query.isLoading ? <div className="skeleton-card wide-skeleton" /> : null}
      {query.isError ? <div className="error-state"><h2>Could not load payment history</h2><p>{query.error.message}</p><button className="secondary-button" onClick={() => query.refetch()}>Retry</button></div> : null}
      {query.data ? (
        <>
          <div className="payment-summary">
            <span className="payment-summary-icon"><CreditCard size={22} /></span>
            <div><small>DEMO SPEND TOTAL</small><strong>৳{total.toLocaleString('en-BD')}</strong><span>{paid.length} eligible booking payments · no real charges</span></div>
          </div>
          <section className="content-card">
            <div className="content-toolbar"><strong>Payment activity</strong><span>{paid.length} records</span></div>
            {paid.length ? <div className="history-list">{paid.map((item) => (
              <article key={item.id}>
                <div><strong>{item.locationName}</strong><span>{new Date(item.startAt).toLocaleDateString('en-BD', { dateStyle: 'medium' })} · {item.bookingId}</span><small>{item.paymentMethod} ending {item.paymentLast4}</small></div>
                <span className={`status ${item.status.toLowerCase()}`}>{item.status}</span>
                <strong>৳{item.amount}</strong>
                <button className="secondary-button" onClick={() => {
                  const opened = printDocument('ParkFlow payment receipt', [
                    { label: 'Booking ID', value: item.bookingId },
                    { label: 'Location', value: item.locationName },
                    { label: 'Vehicle', value: item.vehicleRegistration },
                    { label: 'Date', value: new Date(item.startAt).toLocaleString() },
                    { label: 'Amount', value: `৳${item.amount}` },
                    { label: 'Payment method', value: `${item.paymentMethod} ending ${item.paymentLast4}` },
                    { label: 'Status', value: item.status },
                  ])
                  if (!opened) toast.error('Allow pop-ups to print or save this receipt as PDF.')
                }}><Download size={15} /> Receipt PDF</button>
              </article>
            ))}</div> : <div className="empty-state"><h2>No payment records</h2><p>Your demo receipts appear after a reservation is completed.</p></div>}
          </section>
          <p className="demo-note">This frontend demo records simulated payments only. No card details are collected and no money is charged.</p>
        </>
      ) : null}
    </>
  )
}
