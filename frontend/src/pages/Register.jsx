import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle'
import Button from '../components/Button'
import Field from '../components/Field'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Bangladeshi mobile numbers: 01XXXXXXXXX or +8801XXXXXXXXX
const phoneRe = /^(\+?88)?01[3-9]\d{8}$/

function validate(v) {
  const e = {}
  if (!v.firstName.trim()) e.firstName = 'Required.'
  if (!v.lastName.trim()) e.lastName = 'Required.'
  if (!emailRe.test(v.email)) e.email = 'Please enter a valid email address.'
  if (v.password.length < 8) e.password = 'Use at least 8 characters.'
  if (!phoneRe.test(v.phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a valid mobile number, e.g. +880 17XX-XXXXXX.'
  return e
}

export default function Register() {
  usePageTitle('Create account')
  const [values, setValues] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '' })
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(false)

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return
    const accounts = JSON.parse(localStorage.getItem('parkflow_driver_accounts') || '[]')
    if (accounts.some((account) => account.email.toLowerCase() === values.email.toLowerCase())) {
      setErrors({ email: 'An account request already exists for this email.' })
      return
    }
    accounts.push({
      id: `DRV-${String(Date.now()).slice(-6)}`,
      name: `${values.firstName} ${values.lastName}`,
      phone: values.phone,
      email: values.email,
      plate: 'Vehicle details pending',
      submitted: new Date().toLocaleDateString('en-GB'),
      status: 'Pending',
    })
    localStorage.setItem('parkflow_driver_accounts', JSON.stringify(accounts))
    setDone(true)
  }

  if (done) {
    return (
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-600">
          <Clock size={32} />
        </span>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight">Request received!</h1>
        <p className="mx-auto mt-4 max-w-sm text-lg text-ink-500">
          Thanks, {values.firstName}. New driver accounts are approved by our admin team. We’ll email{' '}
          <strong className="text-ink-900">{values.email}</strong> once you’re approved.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button to="/find-parking" variant="outline">Browse parking</Button>
          <Button to="/">Back to home</Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-tight">Create your driver account</h1>
      <p className="mt-3 text-lg text-ink-500">Start finding and reserving parking in minutes.</p>

      <form onSubmit={onSubmit} noValidate className="mt-9 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" placeholder="Farhan" autoComplete="given-name" value={values.firstName} onChange={set('firstName')} error={errors.firstName} />
          <Field label="Last name" placeholder="Ahmed" autoComplete="family-name" value={values.lastName} onChange={set('lastName')} error={errors.lastName} />
        </div>
        <Field label="Email address" type="email" placeholder="farhan@example.com" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
        <Field label="Password" type="password" placeholder="At least 8 characters" autoComplete="new-password" value={values.password} onChange={set('password')} error={errors.password} />
        <Field label="Mobile number" type="tel" placeholder="+880 17XX-XXXXXX" autoComplete="tel" value={values.phone} onChange={set('phone')} error={errors.phone} />

        <Button type="submit" size="lg" className="w-full">
          Create account <ArrowRight size={20} />
        </Button>
        <p className="text-center text-sm text-ink-500">
          Driver accounts are reviewed and approved by an admin before first use.
        </p>
      </form>

      <p className="mt-8 text-center text-ink-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
