import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import ParkingArt from './ParkingArt'
import AvailabilityBadge from './AvailabilityBadge'

export default function LocationCard({ location }) {
  const { id, name, area, pricePerHour, distanceKm, availableSpaces, tone, image, tier } = location
  const to = `/find-parking/${id}`

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink-900/10">
      <Link to={to} className="relative block aspect-[16/11] overflow-hidden" tabIndex={-1} aria-hidden>
        {image ? (
          <img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <ParkingArt tone={tone} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
        )}
        <AvailabilityBadge available={availableSpaces} className="absolute left-4 top-4" />
        {tier === 'Premium' && (
          <span className="absolute right-4 top-4 rounded-full bg-ink-900/85 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
            Premium
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-bold tracking-tight">
          <Link to={to} className="hover:text-brand-700">
            {name}
          </Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-500">
          <MapPin size={16} className="text-ink-400" />
          {area}
        </p>

        <div className="mt-5 flex items-end justify-between border-t border-ink-100 pt-5">
          <p className="text-ink-900">
            <span className="text-2xl font-extrabold">৳{pricePerHour}</span>
            <span className="ml-1 text-sm text-ink-500">/ hour</span>
          </p>
          <p className="text-sm text-ink-500">{distanceKm} km away</p>
        </div>

        <Link
          to={to}
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition-all hover:bg-brand-700 active:scale-[0.98]"
        >
          View details
          <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  )
}
