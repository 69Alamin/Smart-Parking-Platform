import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('farhan.ahmed@example.com')
  const [password, setPassword] = useState('password')
  const [loading, setLoading] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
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
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'} <ArrowRight size={16} />
        </button>
      </form>
    </main>
  )
}
