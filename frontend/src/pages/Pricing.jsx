import { Link } from 'react-router-dom'
import { ArrowRight, Check, Car, Crown, CalendarDays } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import Faq from '../components/Faq'
import { plans, pricingFaqs } from '../data/pricing'
import { getLocations, getLowestRate } from '../data/locations'

const planIcons = { standard: Car, premium: Crown, monthly: CalendarDays }

export default function Pricing() {
  usePageTitle('Pricing')
  const locations = getLocations()

  return (
    <>
      <PageHeader
        eyebrow="Simple, transparent pricing"
        title="Only pay for the time you park."
        subtitle={`Parking starts from just ৳${getLowestRate()} per hour, with no subscription or hidden service fees.`}
      />

      {/* Plans */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-7 lg:grid-cols-3">
          {plans.map((p) => {
            const Icon = planIcons[p.id]
            return (
              <article
                key={p.id}
                className={`relative flex flex-col rounded-3xl p-8 transition-all duration-300 hover:-translate-y-1 ${
                  p.featured
                    ? 'bg-ink-900 text-ink-200 shadow-2xl shadow-ink-900/25 ring-1 ring-ink-900'
                    : 'border border-ink-100 bg-white shadow-sm hover:shadow-xl hover:shadow-ink-900/5'
                }`}
              >
                {p.featured && (
                  <span className="absolute right-6 top-6 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white">
                    Most popular
                  </span>
                )}
                <span
                  className={`grid h-12 w-12 place-items-center rounded-2xl ${
                    p.featured ? 'bg-white/10 text-brand-400' : 'bg-brand-50 text-brand-600'
                  }`}
                >
                  <Icon size={24} />
                </span>
                <h2 className={`mt-6 text-xl font-semibold ${p.featured ? 'text-white' : ''}`}>{p.name}</h2>
                <p className={`mt-4 ${p.featured ? 'text-white' : 'text-ink-900'}`}>
                  {p.from && <span className="mr-1.5 text-base font-medium opacity-70">From</span>}
                  <span className="text-4xl font-extrabold">{p.price}</span>
                  <span className="text-base font-medium opacity-70">{p.unit}</span>
                </p>
                <p className={`mt-2 ${p.featured ? 'text-ink-300' : 'text-ink-500'}`}>{p.blurb}</p>

                <ul className="mt-7 flex-1 space-y-3.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-[15px]">
                      <span
                        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                          p.featured ? 'bg-brand-500/20 text-brand-400' : 'bg-brand-100 text-brand-700'
                        }`}
                      >
                        <Check size={13} strokeWidth={3} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>

                <Button to="/register" variant={p.featured ? 'primary' : 'dark'} size="lg" className="mt-9">
                  {p.cta}
                </Button>
              </article>
            )
          })}
        </div>
        <p className="mt-6 text-center text-sm text-ink-500">
          Rates are set by each parking location and may change with demand. Your price is shown before you reserve.
        </p>
      </section>

      {/* Live rates per location */}
      <section className="border-y border-ink-100 bg-ink-50/60 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight">Rates by location</h2>
            <p className="mt-3 text-lg text-ink-500">Compare the hourly price at every parking location.</p>
          </div>

          <div className="mt-10 overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left">
                <thead>
                  <tr className="border-b border-ink-100 bg-ink-50 text-xs font-bold uppercase tracking-wider text-ink-500">
                    <th scope="col" className="px-6 py-4">Location</th>
                    <th scope="col" className="px-6 py-4">Type</th>
                    <th scope="col" className="px-6 py-4">Availability</th>
                    <th scope="col" className="px-6 py-4 text-right">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {[...locations]
                    .sort((a, b) => a.pricePerHour - b.pricePerHour)
                    .map((l) => (
                      <tr key={l.id} className="transition-colors hover:bg-brand-50/40">
                        <td className="px-6 py-4">
                          <Link to={`/find-parking/${l.id}`} className="font-semibold text-ink-900 hover:text-brand-700">
                            {l.name}
                          </Link>
                          <p className="text-sm text-ink-500">{l.area}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-ink-700">{l.tier}</td>
                        <td className="px-6 py-4 text-sm">
                          {l.availableSpaces === 0 ? (
                            <span className="font-semibold text-red-600">Full</span>
                          ) : (
                            <span className="font-semibold text-brand-700">{l.availableSpaces} free</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-lg font-extrabold text-ink-900">৳{l.pricePerHour}</span>
                          <span className="text-sm text-ink-500"> /hr</span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">Pricing questions</h2>
        <div className="mt-10">
          <Faq items={pricingFaqs} />
        </div>
        <div className="mt-12 text-center">
          <p className="text-ink-500">Ready to find a space?</p>
          <Button to="/find-parking" size="lg" className="mt-4">
            Browse locations <ArrowRight size={20} />
          </Button>
        </div>
      </section>
    </>
  )
}
