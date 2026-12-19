import { Link } from 'react-router-dom'
import { Car } from 'lucide-react'

export default function Logo({ light = false, className = '' }) {
  return (
    <Link to="/" aria-label="ParkFlow home" className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white shadow-md shadow-brand-600/30">
        <Car size={22} strokeWidth={2.2} />
      </span>
      <span className={`text-2xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink-900'}`}>
        Park<span className={light ? 'text-brand-400' : 'text-brand-600'}>Flow</span>
      </span>
    </Link>
  )
}
