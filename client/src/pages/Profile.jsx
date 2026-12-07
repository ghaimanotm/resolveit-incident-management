// Profile page (READ + UPDATE + DELETE for the user object).
// Users manage their own account here. Admins can also open any user's
// profile from the Users page to edit or delete that account.
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { readUser, removeUser, updateUser } from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Badge from '../components/Badge.jsx'
import Loading from '../components/Loading.jsx'
import { formatDate, initials } from '../utils/validate.js'

export default function Profile () {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { session, logout, updateUser: updateSessionUser } = useAuth()
  const isOwn = session.user._id === userId
  const [user, setUser] = useState(null)
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    readUser(userId)
      .then((u) => { setUser(u); setValues({ name: u.name, email: u.email, password: '' }) })
      .catch((err) => setError(err.message))
  }, [userId])

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value })

  const handleSave = async (e) => {
    e.preventDefault()
    setError(''); setMessage('')
    if (!values.name.trim() || !values.email.trim()) return setError('Name and email are required.')
    if (values.password && values.password.length < 6) return setError('Password must be at least 6 characters.')
    const body = { name: values.name, email: values.email }
    if (values.password) body.password = values.password
    try {
      const updated = await updateUser(userId, body)
      setUser(updated)
      setValues({ ...values, password: '' })
      // keep the name shown in the menu up to date
      if (isOwn) updateSessionUser({ name: updated.name, email: updated.email })
      setMessage('Profile updated.')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async () => {
    const question = isOwn ? 'Delete your account permanently?' : `Delete the account of ${user.name}?`
    if (!window.confirm(question)) return
    try {
      await removeUser(userId)
      if (isOwn) {
        logout()
        navigate('/', { state: { message: 'Your account has been deleted.' } })
      } else {
        navigate('/users')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  if (!user) return <section className="card">{error ? <p className="error" role="alert">{error}</p> : <Loading />}</section>

  return (
    <section className="card form-card">
      <div className="page-head" style={{ alignItems: 'center', justifyContent: 'flex-start' }}>
        <span className="avatar" style={{ width: 52, height: 52, fontSize: '1.1rem' }} aria-hidden="true">{initials(user.name)}</span>
        <div>
          <h1>{isOwn ? 'My Profile' : `Edit ${user.name}`}</h1>
          <p className="muted"><Badge value={user.role} /> · Member since {formatDate(user.created)}</p>
        </div>
      </div>
      <form onSubmit={handleSave} noValidate>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} autoComplete="name" />
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={values.email} onChange={handleChange} autoComplete="email" />
        <label htmlFor="password">New password <small>(leave blank to keep the current one)</small></label>
        <input id="password" name="password" type="password" value={values.password} onChange={handleChange} autoComplete="new-password" />
        {message && <p className="success" role="status" style={{ marginTop: 14 }}>{message}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button className="btn" type="submit">Save changes</button>
          <button className="btn btn-danger" type="button" onClick={handleDelete}>{isOwn ? 'Delete my account' : 'Delete account'}</button>
        </div>
      </form>
    </section>
  )
}
