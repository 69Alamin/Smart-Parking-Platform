import { useId } from 'react'

/** Label + input + error message, wired together for accessibility. */
export default function Field({
  label,
  error,
  hint,
  as = 'input',
  className = '',
  right,
  ...props
}) {
  const id = useId()
  const Tag = as
  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold text-ink-900">
          {label}
        </label>
        {right}
      </div>
      <Tag
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        className={`w-full rounded-xl border bg-white px-4 text-base text-ink-900 outline-none transition placeholder:text-ink-400 focus:ring-4 ${
          as === 'textarea' ? 'min-h-36 resize-y py-3.5' : 'h-14'
        } ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
            : 'border-ink-200 focus:border-brand-500 focus:ring-brand-100'
        }`}
        {...props}
      />
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-500">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
