// Incident details (READ one): full record, progress bar, and actions.
// Reporters can edit or delete; admins can also move the status forward.
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { readIncident, removeIncident, updateIncident } from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Badge from '../components/Badge.jsx'
import Loading from '../components/Loading.jsx'
import { STATUSES, formatDate } from '../utils/validate.js'

export default function IncidentDetails () {
  const { incidentId } = useParams()
  const navigate = useNavigate()
  const { session } = useAuth()
  const isAdmin = session.user.role === 'admin'
  const [incident, setIncident] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    readIncident(incidentId).then(setIncident).catch((err) => setError(err.message))
  }, [incidentId])

  const changeStatus = async (status) => {
    setError(''); setMessage('')
    try {
      const updated = await updateIncident(incidentId, { status })
      setIncident(updated)
      setMessage(`Status changed to ${status}.`)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${incident.title}"? This cannot be undone.`)) return
    try {
      await removeIncident(incidentId)
      navigate('/incidents')
    } catch (err) {
      setError(err.message)
    }
  }

  if (!incident) return <section className="card">{error ? <p className="error" role="alert">{error}</p> : <Loading />}</section>

  const step = STATUSES.indexOf(incident.status)

  return (
    <section className="card form-card wide">
      <p><Link to="/incidents">← Back to incidents</Link></p>
      <div className="page-head">
        <div>
          <h1>{incident.title}</h1>
          <p className="muted">Reported {formatDate(incident.created)}{incident.reportedBy && ` by ${incident.reportedBy.name}`}</p>
        </div>
        <span><Badge value={incident.priority} /> <Badge value={incident.status} /></span>
      </div>

      <div className="progress" aria-label={`Progress: ${incident.status}`}>
        {STATUSES.map((s, idx) => <span key={s} className={idx <= step ? 'done' : ''} />)}
      </div>
      <div className="progress-labels" aria-hidden="true">{STATUSES.map((s) => <span key={s}>{s}</span>)}</div>

      <dl className="detail-grid">
        <div><dt>Category</dt><dd>{incident.category}</dd></div>
        <div><dt>Location</dt><dd>{incident.location || '—'}</dd></div>
        <div><dt>Assigned to</dt><dd>{incident.assignedTo ? incident.assignedTo.name : 'Not assigned yet'}</dd></div>
        <div><dt>Last updated</dt><dd>{formatDate(incident.updated || incident.created)}</dd></div>
      </dl>

      <h2>Description</h2>
      <p className="description">{incident.description}</p>

      {incident.resolutionNotes && (<><h2>Resolution notes</h2><p className="description">{incident.resolutionNotes}</p></>)}

      {message && <p className="success" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      {isAdmin && (
        <fieldset>
          <legend>Admin: change status</legend>
          <div className="actions" style={{ marginTop: 8 }}>
            {STATUSES.filter((s) => s !== incident.status).map((s) => (
              <button key={s} type="button" className="btn btn-sm btn-outline" onClick={() => changeStatus(s)}>Mark {s}</button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="actions">
        <Link className="btn" to={`/incidents/${incident._id}/edit`}>Edit incident</Link>
        <button type="button" className="btn btn-danger" onClick={handleDelete}>Delete</button>
      </div>
    </section>
  )
}
