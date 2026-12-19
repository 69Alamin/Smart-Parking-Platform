import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Camera,
  Check,
  Clock,
  MapPin,
  Navigation,
  Umbrella,
  ShieldCheck,
  Zap,
  Lightbulb,
  Accessibility,
  Car,
  Radio,
  Train,
  Sun,
} from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle'
import Button from '../components/Button'
import ParkingArt from '../components/ParkingArt'
import AvailabilityBadge from '../components/AvailabilityBadge'
import { getLocation } from '../data/locations'
import NotFound from './NotFound'

const amenityIcons = {
  'CCTV monitored': Camera,
  'Covered parking': Umbrella,
  'Security guards': ShieldCheck,
  'Well lit': Lightbulb,
  'Accessible bays': Accessibility,
  'EV charging': Zap,
  'Smart bay sensors': Radio,
  'Valet assistance': Car,
  'Metro access': Train,
  'Open-air lot': Sun,
}

export default function LocationDetails() {
  const { id } = useParams()
  const loc = getLocation(id)
  usePageTitle(loc?.name ?? 'Location not found')

  if (!loc) return <NotFound title="Location not found" backTo="/find-parking" backLabel="Browse all locations" />

  const taken = loc.totalSpaces - loc.availableSpaces
  const occupancy = Math.round((taken / loc.totalSpaces) * 100)
  const full = loc.availableSpaces === 0

  // free OpenStreetMap embed, no API key needed
  const d = 0.006
  const map = `https://www.openstreetmap.org/export/embed.html?bbox=${loc.lng - d}%2C${loc.lat - d}%2C${
    loc.lng + d
  }%2C${loc.lat + d}&layer=mapnik&marker=${loc.lat}%2C${loc.lng}`

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
      <Link
        to="/find-parking"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-500 transition-colors hover:text-brand-700"
      >
        <ArrowLeft size={16} /> All locations
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        {/* Main column */}
        <div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl shadow-xl shadow-ink-900/10">
            {loc.image ? (
              <img src={loc.image} alt={loc.name} className="h-full w-full object-cover" />
            ) : (
              <ParkingArt tone={loc.tone} className="h-full w-full" />
            )}
            <AvailabilityBadge available={loc.availableSpaces} className="absolute left-5 top-5" />
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700 ring-1 ring-brand-100">
              {loc.tier}
            </span>
            <span className="flex items-center gap-1.5 text-sm text-ink-500">
              <Navigation size={15} /> {loc.distanceKm} km away
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{loc.name}</h1>
          <p className="mt-3 flex items-start gap-2 text-ink-500">
            <MapPin size={18} className="mt-0.5 shrink-0 text-brand-600" /> {loc.address}
          </p>

          <section className="mt-10">
            <h2 className="text-xl font-bold">About this location</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink-500">{loc.description}</p>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-bold">Amenities</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {loc.amenities.map((a) => {
                const Icon = amenityIcons[a] ?? Check
                return (
                  <li key={a} className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                      <Icon size={20} />
                    </span>
                    <span className="font-medium text-ink-900">{a}</span>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-bold">Location</h2>
            <div className="mt-5 overflow-hidden rounded-3xl border border-ink-100 shadow-sm">
              <iframe
                title={`Map showing ${loc.name}`}
                src={map}
                loading="lazy"
                className="h-72 w-full border-0 sm:h-96"
              />
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl border border-ink-100 bg-white p-7 shadow-xl shadow-ink-900/5">
            <p className="text-sm font-medium text-ink-500">Hourly rate</p>
            <p className="mt-1 text-ink-900">
              <span className="text-4xl font-extrabold">৳{loc.pricePerHour}</span>
              <span className="ml-1 text-ink-500">/ hour</span>
            </p>

            <div className="mt-6">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-semibold text-ink-900">
                  {full ? 'Currently full' : `${loc.availableSpaces} of ${loc.totalSpaces} spaces free`}
                </span>
                <span className="text-ink-500">{occupancy}% occupied</span>
              </div>
              <div
                className="mt-2 h-2.5 overflow-hidden rounded-full bg-brand-100"
                role="progressbar"
                aria-valuenow={occupancy}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Occupancy"
              >
                <div
                  className={`h-full rounded-full ${occupancy > 85 ? 'bg-amber-500' : 'bg-brand-600'}`}
                  style={{ width: `${occupancy}%` }}
                />
              </div>
            </div>

            <ul className="mt-6 space-y-3 border-t border-ink-100 pt-6 text-sm">
              <li className="flex items-center gap-3 text-ink-700">
                <Clock size={18} className="text-brand-600" /> {loc.hours}
              </li>
              <li className="flex items-center gap-3 text-ink-700">
                <MapPin size={18} className="text-brand-600" /> {loc.area}
              </li>
            </ul>

            <div className="mt-7 grid gap-3">
              <Button to="/login" size="lg" disabled={full} aria-disabled={full}>
                Log in to reserve
              </Button>
              <Button to="/register" variant="outline" size="lg">
                Create driver account
              </Button>
            </div>
            <p className="mt-4 text-center text-xs leading-relaxed text-ink-500">
              Browsing is free for everyone. A driver account is needed to reserve a time slot.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
