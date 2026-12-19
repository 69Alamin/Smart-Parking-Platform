import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import Logo from './Logo'
import { SITE } from '../data/site'

const YEAR = new Date().getFullYear()

const columns = [
  {
    title: 'Explore',
    links: [
      { to: '/find-parking', label: 'Find parking' },
      { to: '/pricing', label: 'Pricing' },
      { to: '/support', label: 'Support' },
    ],
  },
  {
    title: 'Account',
    links: [
      { to: '/login', label: 'Log in' },
      { to: '/register', label: 'Create driver account' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="bg-ink-950 text-ink-300">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-400">
            Smart parking for {SITE.city}. Find, compare and reserve secure spaces with live availability and
            transparent hourly pricing.
          </p>
        </div>

        {columns.map((c) => (
          <div key={c.title}>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">{c.title}</h3>
            <ul className="mt-5 space-y-3">
              {c.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-[15px] text-ink-400 transition-colors hover:text-brand-400">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Contact</h3>
          <ul className="mt-5 space-y-3 text-[15px] text-ink-400">
            <li className="flex gap-3">
              <Phone size={18} className="mt-0.5 shrink-0 text-brand-400" />
              <a href={`tel:${SITE.phoneLink}`} className="hover:text-brand-400">
                {SITE.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail size={18} className="mt-0.5 shrink-0 text-brand-400" />
              <a href={`mailto:${SITE.email}`} className="hover:text-brand-400">
                {SITE.email}
              </a>
            </li>
            <li className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-brand-400" />
              <span>{SITE.address}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-6 text-sm text-ink-500 sm:flex-row sm:px-8">
          <p>© {YEAR} ParkFlow Bangladesh. All rights reserved.</p>
          <p>Made for smarter cities.</p>
        </div>
      </div>
    </footer>
  )
}
