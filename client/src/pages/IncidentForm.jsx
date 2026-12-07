// One form for CREATE and UPDATE. With an :incidentId in the URL it loads
// the incident and saves with PUT; otherwise it creates with POST.
// Admins also see the workflow fields (status, assignee, resolution notes).
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createIncident, listUsers, readIncident, updateIncident } from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import FieldError from '../components/FieldError.jsx'
import Loading from '../components/Loading.jsx'
import { CATEGORIES, PRIORITIES, STATUSES, validateIncident } from '../utils/validate.js'

const EMPTY = { title: '', description: '', category: 'IT', priority: 'Medium', location: '', status: 'Open', assignedTo: '', resolutionNotes: '' }

export default function IncidentForm () {
  const { incidentId } = useParams()
  const navigate = useNavigate()
  const { session } = useAuth()
  const isAdmin = session.user.role === 'admin'
  const [values, setValues] = useState(EMPTY)
  const [users, setUsers] = useState([])
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(!!incidentId)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!incidentId) return
    readIncident(incidentId)
      .then((i) => setValues({
        ...EMPTY,
        ...i,
        location: i.location || '',
        resolutionNotes: i.resolutionNotes || '',
        assignedTo: i.assignedTo ? i.assignedTo._id : ''
      }))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [incidentId])

  useEffect(() => {
    if (incidentId && isAdmin) listUsers().then(setUsers).catch(() => setUsers([]))
  }, [incidentId, isAdmin])

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const found = validateIncident(values)
    setErrors(found)
    if (Object.keys(found).length) return
    const { title, description, category, priority, location, status, assignedTo, resolutionNotes } = values
    const body = { title, description, category, priority, location }
    if (incidentId && isAdmin) Object.assign(body, { status, resolutionNotes, assignedTo: assignedTo || null })
    setBusy(true)
    try {
      const saved = incidentId ? await updateIncident(incidentId, body) : await createIncident(body)
      navigate(`/incidents/${saved._id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <section className="card"><Loading /></section>

  return (
    <section className="card form-card wide">
      <h1>{incidentId ? 'Edit incident' : 'Report an incident'}</h1>
      <p className="muted">{incidentId ? 'Update the details below and save.' : 'Tell us what happened. Fields marked * are required.'}</p>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="title">Title *</label>
        <input id="title" name="title" value={values.title} onChange={handleChange} maxLength={120} placeholder="e.g. Printer on floor 3 is jammed" aria-invalid={!!errors.title} aria-describedby="title-error" />
        <FieldError id="title-error" message={errors.title} />
        <label htmlFor="description">Description *</label>
        <textarea id="description" name="description" rows={4} value={values.description} onChange={handleChange} placeholder="What happened, when, and who is affected?" aria-invalid={!!errors.description} aria-describedby="description-error" />
        <FieldError id="description-error" message={errors.description} />
        <div className="two-col">
          <div>
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={values.category} onChange={handleChange}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="priority">Priority</label>
            <select id="priority" name="priority" value={values.priority} onChange={handleChange}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <label htmlFor="location">Location</label>
        <input id="location" name="location" value={values.location} onChange={handleChange} placeholder="e.g. Building A, floor 3" />

        {incidentId && isAdmin && (
          <fieldset>
            <legend>Admin: workflow</legend>
            <div className="two-col">
              <div>
                <label htmlFor="status">Status</label>
                <select id="status" name="status" value={values.status} onChange={handleChange}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="assignedTo">Assigned to</label>
                <select id="assignedTo" name="assignedTo" value={values.assignedTo} onChange={handleChange}>
                  <option value="">Not assigned</option>
                  {users.map((u) => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
                </select>
              </div>
            </div>
            <label htmlFor="resolutionNotes">Resolution notes</label>
            <textarea id="resolutionNotes" name="resolutionNotes" rows={2} value={values.resolutionNotes} onChange={handleChange} placeholder="How was it fixed?" />
          </fieldset>
        )}

        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving…' : incidentId ? 'Save changes' : 'Submit incident'}</button>
          <button className="btn btn-outline" type="button" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </section>
  )
}
