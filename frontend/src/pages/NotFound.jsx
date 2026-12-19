import { Compass } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle'
import Button from '../components/Button'

export default function NotFound({
  title = 'Page not found',
  backTo = '/',
  backLabel = 'Back to home',
}) {
  usePageTitle(title)
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center sm:py-36">
      <span className="grid h-20 w-20 place-items-center rounded-3xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
        <Compass size={38} />
      </span>
      <h1 className="mt-8 text-4xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-4 text-lg text-ink-500">
        Sorry, we couldn’t find what you were looking for. It may have been moved or no longer exists.
      </p>
      <Button to={backTo} size="lg" className="mt-9">
        {backLabel}
      </Button>
    </section>
  )
}
