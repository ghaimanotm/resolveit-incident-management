// Sign Up page (CREATE user): controlled form with client-side checks,
// then POST /api/users. Every new account gets the normal "user" role.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createUser } from '../api/api.js'
import FieldError from '../components/FieldError.jsx'
import { validateSignup } from '../utils/validate.js'

export default function Signup () {
  const navigate = useNavigate()
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const found = validateSignup(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      await createUser(values)
      navigate('/signin', { state: { message: 'Account created. Please sign in.' } })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card form-card">
      <h1>Create your account</h1>
      <p className="muted">Start reporting and tracking incidents in minutes.</p>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Full name</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} autoComplete="name" aria-invalid={!!errors.name} aria-describedby="name-error" />
        <FieldError id="name-error" message={errors.name} />
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={values.email} onChange={handleChange} autoComplete="email" aria-invalid={!!errors.email} aria-describedby="email-error" />
        <FieldError id="email-error" message={errors.email} />
        <label htmlFor="password">Password <small>(at least 6 characters)</small></label>
        <input id="password" name="password" type="password" value={values.password} onChange={handleChange} autoComplete="new-password" aria-invalid={!!errors.password} aria-describedby="password-error" />
        <FieldError id="password-error" message={errors.password} />
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions"><button className="btn" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Sign Up'}</button></div>
      </form>
      <p className="form-foot">Already registered? <Link to="/signin">Sign in</Link></p>
    </section>
  )
}
