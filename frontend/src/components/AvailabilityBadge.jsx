/** Small pill: "24 spaces" / "Almost full" / "Full" */
export default function AvailabilityBadge({ available, className = '' }) {
  const full = available === 0
  const low = available > 0 && available <= 10
  const dot = full ? 'bg-red-500' : low ? 'bg-amber-500' : 'bg-brand-500'
  const label = full ? 'Full' : `${available} ${available === 1 ? 'space' : 'spaces'}`

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-ink-900 shadow-sm backdrop-blur ${className}`}
    >
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      {label}
    </span>
  )
}
