import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck,
  Check,
  FileText,
  KeyRound,
  MapPin,
  Radio,
  Search,
  ShieldCheck,
} from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle'
import Button from '../components/Button'
import ParkingArt from '../components/ParkingArt'
import LocationCard from '../components/LocationCard'
import { STATS } from '../data/site'
import { getLocations, getLowestRate } from '../data/locations'

const steps = [
  {
    icon: Search,
    title: 'Find a space',
    text: 'Browse parking locations across Dhaka, compare hourly rates and check live availability.',
  },
  {
    icon: CalendarCheck,
    title: 'Reserve your slot',
    text: 'Create a free driver account and book the exact time slot you need in a few taps.',
  },
  {
    icon: KeyRound,
    title: 'Check in with OTP',
    text: 'Show your one-time code to the parking manager on arrival and you are parked.',
  },
]

const features = [
  { icon: Radio, title: 'Real-time availability', text: 'See how many spaces are free before you leave home.' },
  { icon: ShieldCheck, title: 'Secure & verified', text: 'Monitored facilities run by trained parking managers.' },
  { icon: KeyRound, title: 'OTP check-in / out', text: 'A simple one-time code replaces paper tickets.' },
  { icon: FileText, title: 'Digital receipts', text: 'Download a PDF receipt for every stay, anytime.' },
]

function Hero() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const onSubmit = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/find-parking?q=${encodeURIComponent(q)}` : '/find-parking')
  }

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand-100/70 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-28 lg:pt-20">
        {/* Text */}
        <div>
          <span className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-brand-700 ring-1 ring-brand-100">
            <span className="h-2 w-2 rounded-full bg-brand-500" />
            Smart parking across Dhaka
          </span>

          <h1 className="animate-fade-up mt-7 text-[2.9rem] font-extrabold leading-[1.02] tracking-tight text-ink-900 [animation-delay:80ms] sm:text-6xl xl:text-7xl">
            Find. Reserve.
            <br />
            <span className="text-brand-600">Park. Done.</span>
          </h1>

          <p className="animate-fade-up mt-7 max-w-xl text-lg leading-relaxed text-ink-500 [animation-delay:160ms] sm:text-xl">
            Skip the circling. Find and reserve secure parking spaces across Dhaka in seconds, with transparent
            pricing and instant confirmation.
          </p>

          <form
            onSubmit={onSubmit}
            role="search"
            className="animate-fade-up mt-9 flex max-w-xl flex-col gap-3 rounded-2xl border border-ink-100 bg-white p-2.5 shadow-xl shadow-ink-900/5 [animation-delay:240ms] sm:flex-row sm:items-center sm:pl-5"
          >
            <label className="flex flex-1 items-center gap-3 px-2 py-1 sm:px-0">
              <Search size={20} className="shrink-0 text-ink-400" />
              <span className="flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-700">
                  Where do you want to park?
                </span>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search area or location"
                  className="w-full bg-transparent text-base text-ink-900 outline-none placeholder:text-ink-400"
                />
              </span>
            </label>
            <Button type="submit" size="lg" className="sm:py-4">
              Find Parking <ArrowRight size={20} />
            </Button>
          </form>

          <dl className="animate-fade-up mt-10 grid max-w-xl grid-cols-3 gap-4 [animation-delay:320ms]">
            {STATS.map((s) => (
              <div key={s.label} className="border-l-2 border-brand-200 pl-4">
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-2xl font-extrabold text-ink-900 sm:text-3xl">{s.value}</dd>
                <p className="mt-0.5 text-sm text-ink-500">{s.label}</p>
              </div>
            ))}
          </dl>
        </div>

        {/* Visual */}
        <div className="animate-fade-up relative mx-auto w-full max-w-md [animation-delay:200ms] lg:max-w-none">
          <div className="aspect-[4/5] overflow-hidden rounded-[2rem] shadow-2xl shadow-ink-900/20 ring-1 ring-ink-900/5 sm:aspect-[5/6] lg:aspect-[4/5]">
            <ParkingArt tone="slate" className="h-full w-full" />
          </div>

          <div className="animate-float absolute -left-3 top-10 flex items-center gap-3 rounded-2xl bg-white p-4 pr-6 shadow-xl shadow-ink-900/10 sm:-left-8">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-600">
              <Check size={22} strokeWidth={3} />
            </span>
            <div>
              <p className="text-sm font-bold text-ink-900">Space reserved</p>
              <p className="text-xs text-ink-500">Bashundhara City · B2-18</p>
            </div>
          </div>

          <div className="animate-float absolute -bottom-5 right-2 flex items-center gap-3 rounded-2xl bg-white p-4 pr-6 shadow-xl shadow-ink-900/10 [animation-delay:1.5s] sm:-right-4">
            <div className="relative h-12 w-12">
              <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="#d6f7e5" strokeWidth="4" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="#139455"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="97.4"
                  strokeDashoffset={97.4 * 0.28}
                />
              </svg>
              <span className="absolute inset-0 grid place-items-center text-[11px] font-bold text-ink-900">72%</span>
            </div>
            <div>
              <p className="text-sm font-bold text-ink-900">Live availability</p>
              <p className="text-xs text-ink-500">Updated just now</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function SectionTitle({ eyebrow, title, text, center = true, light = false }) {
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className={`text-xs font-bold uppercase tracking-[0.2em] ${light ? 'text-brand-400' : 'text-brand-600'}`}>
        {eyebrow}
      </p>
      <h2 className={`mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl ${light ? 'text-white' : ''}`}>
        {title}
      </h2>
      {text && <p className={`mt-4 text-lg ${light ? 'text-ink-300' : 'text-ink-500'}`}>{text}</p>}
    </div>
  )
}

export default function Home() {
  usePageTitle('')
  const featured = getLocations().slice(0, 3)

  return (
    <>
      <Hero />

      {/* How it works */}
      <section className="border-y border-ink-100 bg-ink-50/60 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionTitle
            eyebrow="How it works"
            title="Parked in three simple steps"
            text="No more circling the block. Browse as a guest any time, then sign up when you are ready to reserve."
          />
          <ol className="mt-14 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li
                key={s.title}
                className="relative rounded-3xl border border-ink-100 bg-white p-8 shadow-sm transition-shadow hover:shadow-lg hover:shadow-ink-900/5"
              >
                <span className="absolute right-7 top-6 text-6xl font-extrabold text-ink-100">{i + 1}</span>
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <s.icon size={26} />
                </span>
                <h3 className="mt-6 text-xl font-bold">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-ink-500">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Featured locations */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionTitle
              center={false}
              eyebrow="Popular locations"
              title="Parking spots drivers love"
              text="Live availability and clear hourly rates for every location."
            />
            <Button to="/find-parking" variant="outline" className="self-start sm:self-auto">
              View all locations <ArrowRight size={18} />
            </Button>
          </div>
          <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((l) => (
              <LocationCard key={l.id} location={l} />
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative overflow-hidden bg-ink-950 py-20 sm:py-24">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(31,174,104,0.22),transparent_45%)]"
        />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <SectionTitle
            light
            eyebrow="Why ParkFlow"
            title="Everything you need for stress-free parking"
            text="A smarter, simpler way to park, built for drivers and the people who run the lots."
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition-colors hover:bg-white/[0.08]"
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-400">
                  <f.icon size={24} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-white">{f.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-300">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser + CTA */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 to-brand-800 px-7 py-14 text-center shadow-2xl shadow-brand-700/25 sm:px-14 sm:py-20">
            <div
              aria-hidden
              className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden
              className="absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-ink-950/20 blur-2xl"
            />
            <div className="relative mx-auto max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold text-white">
                <MapPin size={16} />                 Parking from ৳{getLowestRate()} per hour
              </p>
              <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Ready to park smarter?
              </h2>
              <p className="mt-5 text-lg text-brand-50/90">
                Create your free driver account and reserve your first space today. No subscription and no hidden
                service fees.
              </p>
              <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
                <Button to="/register" variant="light" size="lg">
                  Get started <ArrowRight size={20} />
                </Button>
                <Link
                  to="/pricing"
                  className="inline-flex items-center justify-center rounded-xl border border-white/30 px-7 py-4 text-base font-semibold text-white transition-colors hover:bg-white/10"
                >
                  See pricing
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
