import { useState } from 'react'
import { CheckCircle2, Clock, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import Field from '../components/Field'
import Faq from '../components/Faq'
import { SITE } from '../data/site'
import { supportFaqs } from '../data/pricing'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(v) {
  const e = {}
  if (!v.name.trim()) e.name = 'Please enter your name.'
  if (!emailRe.test(v.email)) e.email = 'Please enter a valid email address.'
  if (!v.subject.trim()) e.subject = 'Please add a short subject.'
  if (v.message.trim().length < 10) e.message = 'Please write at least 10 characters.'
  return e
}

export default function Support() {
  usePageTitle('Support')
  const [values, setValues] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return
    // TODO (backend): POST the message to the support API, e.g. POST /api/support
    setSent(true)
  }

  const reset = () => {
    setValues({ name: '', email: '', subject: '', message: '' })
    setSent(false)
  }

  const channels = [
    {
      icon: Phone,
      title: 'Call support',
      value: SITE.phone,
      action: { label: 'Call now', href: `tel:${SITE.phoneLink}` },
    },
    {
      icon: Mail,
      title: 'Email us',
      value: SITE.email,
      action: { label: 'Send email', href: `mailto:${SITE.email}` },
    },
    {
      icon: MessageSquare,
      title: 'Send a message',
      value: 'We reply within a day',
      action: { label: 'Write to us', href: '#contact-form' },
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Contact & support"
        title="How can we help?"
        subtitle={`Our Bangladesh support team is available ${SITE.hours.toLowerCase().replace('every day, ', 'every day from ').replace(' – ', ' to ')}.`}
      />

      {/* Channels */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {channels.map(({ icon: Icon, title, value, action }) => (
            <div
              key={title}
              className="flex flex-col rounded-3xl border border-ink-100 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink-900/5"
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <Icon size={24} />
              </span>
              <h2 className="mt-6 text-lg font-semibold text-ink-700">{title}</h2>
              <p className="mt-2 flex-1 break-words text-2xl font-extrabold leading-snug text-ink-900">{value}</p>
              <Button href={action.href} className="mt-7 self-start">
                {action.label}
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Form + info */}
      <section className="border-y border-ink-100 bg-ink-50/60 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1.4fr_1fr]">
          <div
            id="contact-form"
            className="scroll-mt-28 rounded-3xl border border-ink-100 bg-white p-7 shadow-sm sm:p-10"
          >
            {sent ? (
              <div className="py-10 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-600">
                  <CheckCircle2 size={34} />
                </span>
                <h2 className="mt-6 text-2xl font-extrabold">Message sent</h2>
                <p className="mx-auto mt-3 max-w-sm text-ink-500">
                  Thanks, {values.name.split(' ')[0]}! We’ll reply to <strong>{values.email}</strong> as soon as we
                  can.
                </p>
                <Button variant="outline" onClick={reset} className="mt-8">
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <h2 className="text-2xl font-extrabold">Send us a message</h2>
                <p className="mt-2 text-ink-500">Fill in the form and our team will get back to you.</p>
                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <Field label="Your name" placeholder="Farhan Ahmed" value={values.name} onChange={set('name')} error={errors.name} autoComplete="name" />
                  <Field label="Email address" type="email" placeholder="farhan@example.com" value={values.email} onChange={set('email')} error={errors.email} autoComplete="email" />
                  <Field className="sm:col-span-2" label="Subject" placeholder="How can we help?" value={values.subject} onChange={set('subject')} error={errors.subject} />
                  <Field className="sm:col-span-2" as="textarea" label="Message" placeholder="Tell us a little more..." value={values.message} onChange={set('message')} error={errors.message} />
                </div>
                <Button type="submit" size="lg" className="mt-7 w-full sm:w-auto">
                  Send message <Send size={18} />
                </Button>
              </form>
            )}
          </div>

          <aside className="space-y-5">
            <div className="rounded-3xl bg-ink-900 p-8 text-ink-200">
              <h2 className="text-lg font-bold text-white">Support hours</h2>
              <ul className="mt-5 space-y-4">
                <li className="flex gap-3">
                  <Clock size={20} className="mt-0.5 shrink-0 text-brand-400" />
                  <span>{SITE.hours}</span>
                </li>
                <li className="flex gap-3">
                  <MapPin size={20} className="mt-0.5 shrink-0 text-brand-400" />
                  <span>{SITE.address}</span>
                </li>
              </ul>
            </div>
            <div className="rounded-3xl border border-brand-100 bg-brand-50 p-8">
              <h2 className="text-lg font-bold text-ink-900">Already a driver?</h2>
              <p className="mt-2 text-ink-600">
                Log in to chat directly with parking managers and report issues at a parking lot.
              </p>
              <Button to="/login" variant="dark" className="mt-5">
                Log in
              </Button>
            </div>
          </aside>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">Frequently asked questions</h2>
        <div className="mt-10">
          <Faq items={supportFaqs} />
        </div>
      </section>
    </>
  )
}
