import { Link, Outlet } from 'react-router-dom'
import { ArrowLeft, CalendarCheck, KeyRound, ShieldCheck } from 'lucide-react'
import Logo from '../components/Logo'

const YEAR = new Date().getFullYear()

const points = [
  { icon: CalendarCheck, text: 'Reserve time-slot based parking in seconds' },
  { icon: KeyRound, text: 'Check in and out with a one-time code' },
  { icon: ShieldCheck, text: 'Verified, monitored parking facilities' },
]

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel (desktop only) */}
      <aside className="relative hidden overflow-hidden bg-ink-950 lg:block">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(31,174,104,0.25),transparent_45%),radial-gradient(circle_at_90%_90%,rgba(18,48,79,0.9),transparent_55%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:56px_56px]"
        />
        <div className="relative flex h-full min-h-screen flex-col justify-between p-12 xl:p-16">
          <Logo light />

          <div className="max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-400">
              Smart parking for smarter cities
            </p>
            <h2 className="mt-5 text-5xl font-extrabold leading-[1.1] tracking-tight text-white">
              Parking shouldn’t slow you down.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-300">
              One platform connecting drivers, parking operators and city administrators.
            </p>
            <ul className="mt-10 space-y-4">
              {points.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-ink-200">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-brand-400">
                    <Icon size={18} />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-sm text-ink-500">© {YEAR} ParkFlow Bangladesh</p>
        </div>
      </aside>

      {/* Form side */}
      <div className="flex flex-col bg-white">
        <div className="flex items-center justify-between px-6 pt-6 sm:px-10">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-ink-500 transition-colors hover:text-ink-900"
          >
            <ArrowLeft size={16} /> Back to website
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-6 py-10 sm:px-10">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
