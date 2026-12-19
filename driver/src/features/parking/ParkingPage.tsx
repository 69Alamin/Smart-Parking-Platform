import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { Building2, MapPin, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/PageHeader'
import { http } from '../../lib/http'
import type { Location, Reservation } from '../../mocks/db'

function localDateTime(value: Date) {
  const offset = value.getTimezoneOffset() * 60_000
  return new Date(value.getTime() - offset).toISOString().slice(0, 16)
}

export function ParkingPage() {
  const client = useQueryClient()
  const [selected, setSelected] = useState<Location | null>(null)
  const [params, setParams] = useSearchParams()
  const term = params.get('q') ?? ''
  const query = useQuery({ queryKey: ['locations'], queryFn: () => http<Location[]>('/api/v1/locations') })
  const booking = useMutation({
    mutationFn: (details: { locationId: string; startAt: string; endAt: string }) =>
      http<Reservation>('/api/v1/reservations', { method: 'POST', body: JSON.stringify(details) }),
    onSuccess: async (reservation) => {
      await client.invalidateQueries({ queryKey: ['reservations'] })
      await client.invalidateQueries({ queryKey: ['locations'] })
      setSelected(null)
      toast.success(`Reserved ${reservation.spaceCode} at ${reservation.locationName} for ৳${reservation.amount}.`)
    },
    onError: (error: Error) => toast.error(error.message),
  })
  const locations = useMemo(() => query.data?.filter((location) =>
    `${location.name} ${location.area} ${location.address}`.toLowerCase().includes(term.trim().toLowerCase()),
  ) ?? [], [query.data, term])

  function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    const form = new FormData(event.currentTarget)
    const start = new Date(String(form.get('startAt')))
    const hours = Number(form.get('duration'))
    if (!Number.isFinite(start.getTime()) || start.getTime() < Date.now() || hours < 1 || hours > 12) {
      toast.error('Choose a future start time and a duration between 1 and 12 hours.')
      return
    }
    booking.mutate({
      locationId: selected.id,
      startAt: start.toISOString(),
      endAt: new Date(start.getTime() + hours * 60 * 60_000).toISOString(),
    })
  }

  return (
    <>
      <PageHeader eyebrow="EXPLORE" title="Find Parking" subtitle="Compare live availability and hourly rates, then reserve a time slot." />
      {query.isLoading ? <div className="skeleton-grid">{[1, 2, 3].map((number) => <div className="skeleton-card" key={number} />)}</div> : null}
      {query.isError ? <div className="error-state"><h2>Could not load parking locations</h2><p>{query.error.message}</p><button className="secondary-button" onClick={() => query.refetch()}>Retry</button></div> : null}
      {query.data ? (
        <>
          <label className="parking-search">
            <Search size={17} />
            <input aria-label="Search locations" value={term} onChange={(event) => {
              const next = new URLSearchParams(params)
              if (event.target.value) next.set('q', event.target.value)
              else next.delete('q')
              setParams(next, { replace: true })
            }} placeholder="Search by location or area" />
            {term ? <button aria-label="Clear search" onClick={() => setParams({}, { replace: true })}><X size={16} /></button> : null}
          </label>
          <section className="location-grid">
            {locations.map((location) => (
              <article className="location-card" key={location.id}>
                {location.imageUrl ? <img src={location.imageUrl} alt={`${location.name} parking facility`} /> : <div className="location-placeholder"><Building2 size={32} /><span>ParkFlow location</span></div>}
                <span className="live-chip">{location.freeSpaces > 0 ? `${location.freeSpaces} spaces available` : 'Currently full'}</span>
                <div className="location-body">
                  <h2>{location.name}</h2>
                  <p><MapPin size={12} /> {location.area} · {location.distanceKm} km</p>
                  <div className="feature-tags">{location.features.map((feature) => <span key={feature}>{feature}</span>)}</div>
                  <div className="location-booking-row">
                    <strong>৳{location.hourlyRate}<small>/hour</small></strong>
                    <button className="primary-button" disabled={location.freeSpaces < 1} onClick={() => setSelected(location)}>
                      {location.freeSpaces > 0 ? 'Reserve slot' : 'Full'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
          {locations.length === 0 ? <div className="empty-state"><h2>No matching locations</h2><p>Change your search to see other facilities.</p></div> : null}
        </>
      ) : null}
      {selected ? (
        <div className="demo-modal-backdrop" onMouseDown={() => setSelected(null)}>
          <section className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="reserve-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="demo-modal-header"><div><span className="page-eyebrow">TIME-SLOT BOOKING</span><h2 id="reserve-title">Reserve at {selected.name}</h2></div><button className="icon-btn" aria-label="Close" onClick={() => setSelected(null)}><X size={18} /></button></div>
            <form onSubmit={submitBooking}>
              <label>Start time<input type="datetime-local" name="startAt" min={localDateTime(new Date())} defaultValue={localDateTime(new Date(Date.now() + 60 * 60_000))} required /></label>
              <label>Duration<select name="duration" defaultValue="2"><option value="1">1 hour</option><option value="2">2 hours</option><option value="3">3 hours</option><option value="4">4 hours</option><option value="6">6 hours</option><option value="8">8 hours</option><option value="12">12 hours</option></select></label>
              <div className="booking-total"><span>Hourly rate</span><b>৳{selected.hourlyRate}/hr</b><span>Payment</span><b>Visa ending 4587 (demo)</b></div>
              <p className="demo-note">A space is held locally in this browser demo. Time-slot conflicts are checked before confirmation.</p>
              <button className="primary-button" type="submit" disabled={booking.isPending}>{booking.isPending ? 'Checking availability…' : 'Confirm reservation'}</button>
            </form>
          </section>
        </div>
      ) : null}
    </>
  )
}
