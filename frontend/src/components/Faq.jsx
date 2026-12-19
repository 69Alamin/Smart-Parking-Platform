import { ChevronDown } from 'lucide-react'

/** Accessible accordion built on native <details>, no state needed. */
export default function Faq({ items }) {
  return (
    <div className="divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left font-semibold text-ink-900 hover:bg-ink-50 sm:px-6">
            {item.q}
            <ChevronDown size={20} className="faq-chevron shrink-0 text-brand-600 transition-transform" />
          </summary>
          <p className="px-5 pb-5 leading-relaxed text-ink-500 sm:px-6">{item.a}</p>
        </details>
      ))}
    </div>
  )
}
