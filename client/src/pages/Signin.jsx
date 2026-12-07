// Sign In page: checks the form, calls POST /auth/signin, stores the JWT in
// the shared auth context, then returns the user to the page they wanted.
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { signin } from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import FieldError from '../components/FieldError.jsx'
import { validateSignin } from '../utils/validate.js'

export default function Signin () {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const found = validateSignin(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const data = await signin(values)
      login(data)
      const to = (location.state && location.state.from && location.state.from.pathname) || '/incidents'
      navigate(to, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card form-card">
      <h1>Sign in</h1>
      <p className="muted">Welcome back to ResolveIT.</p>
      {location.state && location.state.message && <p className="success" role="status">{location.state.message}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={values.email} onChange={handleChange} autoComplete="email" aria-invalid={!!errors.email} aria-describedby="email-error" />
        <FieldError id="email-error" message={errors.email} />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={values.password} onChange={handleChange} autoComplete="current-password" aria-invalid={!!errors.password} aria-describedby="password-error" />
        <FieldError id="password-error" message={errors.password} />
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions"><button className="btn" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button></div>
      </form>
      <p className="form-foot">No account yet? <Link to="/signup">Create one</Link></p>
    </section>
  )
}
