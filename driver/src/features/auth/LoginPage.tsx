import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('farhan.ahmed@example.com')
  const [password, setPassword] = useState('password')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const accounts = JSON.parse(localStorage.getItem('parkflow_driver_accounts') || '[]') as Array<{ email: string; status: string }>
    const account = accounts.find((item) => item.email.toLowerCase() === email.toLowerCase())
    if (account && account.status !== 'Approved') {
      setError(account.status === 'Rejected' ? 'This account request was declined. Contact support for help.' : 'Your driver account is awaiting admin approval.')
      return
    }
    setLoading(true)
    setError('')
    await new Promise((resolve) => setTimeout(resolve, 300))
    localStorage.setItem('parkflow_session', 'active')
    setLoading(false)
    navigate('/driver/dashboard', { replace: true })
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="login-logo">P</div>
        <span className="page-eyebrow">DRIVER PORTAL</span>
        <h1>Welcome back</h1>
        <p>Sign in to manage your parking.</p>
        <label>
          Email address
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {error ? <p role="alert" className="login-error">{error}</p> : null}
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'} <ArrowRight size={16} />
        </button>
      </form>
    </main>
  )
}
