export default function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <section className="relative overflow-hidden border-b border-ink-100 bg-gradient-to-b from-brand-50/70 to-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl"
      />
      <div className="relative mx-auto max-w-4xl px-5 pb-14 pt-16 text-center sm:px-8 sm:pb-16 sm:pt-20">
        {eyebrow && (
          <p className="animate-fade-up text-xs font-bold uppercase tracking-[0.2em] text-brand-600">{eyebrow}</p>
        )}
        <h1 className="animate-fade-up mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl [animation-delay:80ms]">
          {title}
        </h1>
        {subtitle && (
          <p className="animate-fade-up mx-auto mt-5 max-w-2xl text-lg text-ink-500 [animation-delay:160ms]">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </section>
  )
}
