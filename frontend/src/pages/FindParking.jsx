import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Filter, MapPinOff, Search, X } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle'
import PageHeader from '../components/PageHeader'
import LocationCard from '../components/LocationCard'
import { getLocations } from '../data/locations'

const priceRanges = [
  { value: 'any', label: 'Any price', test: () => true },
  { value: 'low', label: 'Under ৳80 / hr', test: (p) => p < 80 },
  { value: 'mid', label: '৳80 – ৳100 / hr', test: (p) => p >= 80 && p <= 100 },
  { value: 'high', label: 'Over ৳100 / hr', test: (p) => p > 100 },
]

export default function FindParking() {
  usePageTitle('Find Parking')

  // filters live in the URL, so a search can be shared / bookmarked / used from the home page
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const price = params.get('price') ?? 'any'
  const onlyAvailable = params.get('available') === '1'

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    const range = priceRanges.find((r) => r.value === price) ?? priceRanges[0]
    return getLocations().filter(
      (l) =>
        (!term || `${l.name} ${l.area} ${l.address}`.toLowerCase().includes(term)) &&
        range.test(l.pricePerHour) &&
        (!onlyAvailable || l.availableSpaces > 0),
    )
  }, [q, price, onlyAvailable])

  const hasFilters = q || price !== 'any' || onlyAvailable

  return (
    <>
      <PageHeader
        title="Find your perfect parking spot"
        subtitle="Compare secure locations, live availability and transparent hourly rates."
      />

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Filters */}
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <label className="relative block">
            <span className="sr-only">Search by location or area</span>
            <Search size={20} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => update('q', e.target.value)}
              placeholder="Search by location or area"
              className="h-14 w-full rounded-2xl border border-ink-200 bg-white pl-14 pr-5 text-base text-ink-900 shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />
          </label>

          <label className="block">
            <span className="sr-only">Price range</span>
            <select
              value={price}
              onChange={(e) => update('price', e.target.value === 'any' ? '' : e.target.value)}
              className="h-14 w-full rounded-2xl border border-ink-200 bg-white px-5 text-base text-ink-900 shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 md:w-52"
            >
              {priceRanges.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            aria-pressed={onlyAvailable}
            onClick={() => update('available', onlyAvailable ? '' : '1')}
            className={`inline-flex h-14 items-center justify-center gap-2 rounded-2xl border px-6 text-base font-medium shadow-sm transition ${
              onlyAvailable
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-ink-200 bg-white text-ink-900 hover:border-brand-500'
            }`}
          >
            <Filter size={19} /> Available now
          </button>
        </div>

        {/* Result info */}
        <div className="mt-9 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold" aria-live="polite">
            {results.length} parking {results.length === 1 ? 'location' : 'locations'}
          </h2>
          <div className="flex items-center gap-4 text-sm text-ink-500">
            {hasFilters && (
              <button
                type="button"
                onClick={() => setParams({}, { replace: true })}
                className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
              >
                <X size={15} /> Clear filters
              </button>
            )}
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand-500" /> Live availability updated moments
              ago
            </span>
          </div>
        </div>

        {/* Grid */}
        {results.length > 0 ? (
          <div className="mt-7 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((l) => (
              <LocationCard key={l.id} location={l} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-ink-200 bg-ink-50/60 px-6 py-20 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white text-ink-400 shadow-sm">
              <MapPinOff size={30} />
            </span>
            <h3 className="mt-6 text-xl font-bold">No locations match your search</h3>
            <p className="mx-auto mt-2 max-w-md text-ink-500">
              Try a different area name, widen the price range or turn off “Available now”.
            </p>
            <button
              type="button"
              onClick={() => setParams({}, { replace: true })}
              className="mt-6 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>
    </>
  )
}
