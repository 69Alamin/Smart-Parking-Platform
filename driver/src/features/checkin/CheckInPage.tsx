import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CarFront, KeyRound } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'
import type { Reservation } from '../../mocks/db'

export function CheckInPage() {
  const client = useQueryClient()
  const [reservationId, setReservationId] = useState('')
  const [otp, setOtp] = useState('')
  const query = useQuery({ queryKey: ['reservations'], queryFn: () => http<Reservation[]>('/api/v1/reservations') })
  const reservations = query.data?.filter((item) => item.status === 'Upcoming' || item.status === 'Active') ?? []
  const selected = reservations.find((item) => item.id === reservationId) ?? reservations[0]
  const action = selected?.status === 'Active' ? 'check-out' : 'check-in'
  const verify = useMutation({
    mutationFn: () => http<Reservation>(`/api/v1/reservations/${selected?.id}/${action}`, {
      method: 'POST',
      body: JSON.stringify({ otp }),
    }),
    onSuccess: async (reservation) => {
      await client.invalidateQueries({ queryKey: ['reservations'] })
      await client.invalidateQueries({ queryKey: ['locations'] })
      setOtp('')
      setReservationId(reservation.status === 'Active' ? reservation.id : '')
      toast.success(reservation.status === 'Active'
        ? `Checked in at ${reservation.locationName}, space ${reservation.spaceCode}.`
        : 'Checked out successfully. This stay is now in your parking history.')
    },
    onError: (error: Error) => toast.error(error.message),
  })

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected || otp.length !== 6) {
      toast.error('Enter the six-digit OTP shown on this page.')
      return
    }
    verify.mutate()
  }

  return (
    <>
      <PageHeader eyebrow="PARKING SESSION" title="Check-in / Check-out" subtitle="Verify your one-time code with the parking manager to start or finish a stay." />
      {query.isLoading ? <div className="skeleton-card wide-skeleton" /> : null}
      {query.isError ? <div className="error-state"><h2>Could not load reservations</h2><p>{query.error.message}</p><button className="secondary-button" onClick={() => query.refetch()}>Retry</button></div> : null}
      {query.data && !selected ? (
        <div className="empty-state"><CarFront size={30} /><h2>No active parking actions</h2><p>Upcoming reservations appear here when they are ready for check-in.</p><a className="primary-button" href="/driver/find-parking">Find parking</a></div>
      ) : null}
      {selected ? (
        <section className="checkin-card">
          <div className="checkin-card-heading"><span className="page-eyebrow">{selected.status === 'Active' ? 'ACTIVE PARKING SESSION' : 'UPCOMING RESERVATION'}</span><span className={`status ${selected.status.toLowerCase()}`}>{selected.status}</span></div>
          <h2>{selected.locationName}</h2>
          <p>{selected.area} · {selected.level} · Space {selected.spaceCode}</p>
          <div className="checkin-meta"><span><small>Booking ID</small>{selected.bookingId}</span><span><small>Vehicle</small>{selected.vehicleRegistration}</span><span><small>Reserved total</small>৳{selected.amount}</span></div>
          <div className="otp-display"><KeyRound size={18} /><div><small>DEMO OTP FOR MANAGER VERIFICATION</small><strong>482916</strong></div><span>Changes after each session in a connected backend</span></div>
          <form onSubmit={submit} className="otp-form">
            <label htmlFor="checkin-otp">Enter the 6-digit OTP</label>
            <div><input id="checkin-otp" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="000000" /><button className="primary-button" type="submit" disabled={verify.isPending}>{verify.isPending ? 'Verifying…' : selected.status === 'Active' ? 'Verify & check out' : 'Verify & check in'}</button></div>
          </form>
          <p className="demo-note">Demo only: use OTP <strong>482916</strong>. Incorrect codes show a validation error and do not change your reservation.</p>
        </section>
      ) : null}
    </>
  )
}
