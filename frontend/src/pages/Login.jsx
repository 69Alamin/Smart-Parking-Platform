import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Building2, Car, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle'
import Button from '../components/Button'
import Field from '../components/Field'

const roles = [
  { id: 'driver', label: 'Driver', icon: Car },
  { id: 'manager', label: 'Parking Manager', icon: Building2 },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
]

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  usePageTitle('Log in')
  const navigate = useNavigate()
  const [role, setRole] = useState('driver')
  const [values, setValues] = useState({ email: '', password: '' })
  const [remember, setRemember] = useState(true)
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})

  const roleLabel = roles.find((r) => r.id === role).label

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const found = {}
    if (!emailRe.test(values.email)) found.email = 'Please enter a valid email address.'
    if (!values.password.trim()) found.password = 'Please enter your password.'
    setErrors(found)
    if (Object.keys(found).length) return

    if (role === 'driver') {
      const accounts = JSON.parse(localStorage.getItem('parkflow_driver_accounts') || '[]')
      const account = accounts.find((item) => item.email.toLowerCase() === values.email.toLowerCase())
      if (account && account.status !== 'Approved') {
        setErrors({ email: account.status === 'Rejected' ? 'This account request was declined. Contact support for help.' : 'Your driver account is awaiting admin approval.' })
        return
      }
      localStorage.setItem('parkflow_session', 'active')
      navigate('/driver/dashboard', { replace: true })
      return
    }

    if (role === 'manager') {
      localStorage.setItem('parkflow_manager_session', 'active')
      navigate('/manager/dashboard', { replace: true })
      return
    }

    localStorage.setItem('parkflow-auth', 'true')
    navigate('/admin', { replace: true })
  }

  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-tight">Welcome back</h1>
      <p className="mt-3 text-lg text-ink-500">Sign in to manage your parking.</p>

      <form onSubmit={onSubmit} noValidate className="mt-9">
        <fieldset>
          <legend className="text-xs font-bold uppercase tracking-wider text-ink-900">Sign in as</legend>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {roles.map(({ id, label, icon: Icon }) => {
              const active = role === id
              return (
                <label
                  key={id}
                  className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border px-2 py-4 text-center text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'border-brand-500 bg-brand-50 text-brand-800 ring-2 ring-brand-100'
                      : 'border-ink-200 text-ink-600 hover:border-ink-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={id}
                    checked={active}
                    onChange={() => setRole(id)}
                    className="sr-only"
                  />
                  <Icon size={22} className={active ? 'text-brand-600' : 'text-ink-400'} />
                  {label}
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="mt-7 space-y-5">
          <Field
            label="Email address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={values.email}
            onChange={set('email')}
            error={errors.email}
          />
          <Field
            label="Password"
            type={show ? 'text' : 'password'}
            placeholder="Enter your password"
            autoComplete="current-password"
            value={values.password}
            onChange={set('password')}
            error={errors.password}
            right={
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
              >
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
                {show ? 'Hide' : 'Show'}
              </button>
            }
          />
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 text-sm">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-ink-600">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4.5 w-4.5 rounded accent-brand-600"
            />
            Remember me
          </label>
          <Link to="/support" className="font-semibold text-brand-700 hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="mt-7 w-full">
          Sign in as {roleLabel} <ArrowRight size={20} />
        </Button>

      </form>

      <p className="mt-8 text-center text-ink-500">
        Don’t have an account?{' '}
        <Link to="/register" className="font-semibold text-brand-700 hover:underline">
          Create account
        </Link>
      </p>
    </div>
  )
}
