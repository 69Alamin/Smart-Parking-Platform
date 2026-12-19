import { Link } from 'react-router-dom'

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-60'

const variants = {
  primary:
    'bg-brand-600 text-white shadow-lg shadow-brand-600/25 hover:bg-brand-700 hover:shadow-brand-700/30 active:scale-[0.98]',
  outline:
    'border border-ink-200 bg-white text-ink-900 hover:border-brand-500 hover:text-brand-700 active:scale-[0.98]',
  dark: 'bg-ink-900 text-white hover:bg-ink-800 active:scale-[0.98]',
  light: 'bg-white text-ink-900 hover:bg-brand-50 active:scale-[0.98]',
  ghost: 'text-ink-700 hover:bg-ink-50 hover:text-ink-900',
}

const sizes = {
  md: 'px-5 py-3 text-sm',
  lg: 'px-7 py-4 text-base',
  sm: 'px-4 py-2 text-sm',
}

/** Renders a router <Link> when `to` is given, an <a> for `href`, else a <button>. */
export default function Button({
  to,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`
  if (to) return <Link to={to} className={cls} {...props}>{children}</Link>
  if (href) return <a href={href} className={cls} {...props}>{children}</a>
  return <button className={cls} {...props}>{children}</button>
}
