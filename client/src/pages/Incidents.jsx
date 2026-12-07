// Incident dashboard (READ all + DELETE): search and filter incidents.
// Normal users see their own incidents; admins see every incident.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { listIncidents, removeIncident } from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Badge from '../components/Badge.jsx'
import Loading from '../components/Loading.jsx'
import { CATEGORIES, PRIORITIES, STATUSES, formatDate } from '../utils/validate.js'

export default function Incidents () {
  const { session } = useAuth()
  const isAdmin = session.user.role === 'admin'
  const [filters, setFilters] = useState({ status: '', priority: '', category: '' })
  const [search, setSearch] = useState('')
  const [incidents, setIncidents] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    listIncidents(filters)
      .then(setIncidents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [filters])

  // Text search runs in the browser on the already-filtered list
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return incidents
    return incidents.filter((i) => [i.title, i.location, i.category].join(' ').toLowerCase().includes(q))
  }, [incidents, search])

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value })

  const handleDelete = async (incident) => {
    if (!window.confirm(`Delete "${incident.title}"? This cannot be undone.`)) return
    setError(''); setMessage('')
    try {
      await removeIncident(incident._id)
      setIncidents(incidents.filter((i) => i._id !== incident._id))
      setMessage(`Deleted "${incident.title}".`)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="card">
      <div className="page-head">
        <div>
          <h1>{isAdmin ? 'All Incidents' : 'My Incidents'}</h1>
          <p className="muted">{isAdmin ? 'Every incident reported by every user.' : 'Incidents you have reported.'}</p>
        </div>
        <Link className="btn" to="/incidents/new">+ Report incident</Link>
      </div>

      <div className="toolbar" role="search">
        <label className="search">Search
          <input type="search" placeholder="Search title, location or category" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <FilterSelect name="status" label="Status" options={STATUSES} value={filters.status} onChange={handleFilter} />
        <FilterSelect name="priority" label="Priority" options={PRIORITIES} value={filters.priority} onChange={handleFilter} />
        <FilterSelect name="category" label="Category" options={CATEGORIES} value={filters.category} onChange={handleFilter} />
      </div>

      {message && <p className="success" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {loading
        ? <Loading />
        : visible.length === 0
          ? <p className="empty">No incidents found. <Link to="/incidents/new">Report one</Link>.</p>
          : (
            <div className="table-wrap">
              <table>
                <caption className="sr-only">{visible.length} incidents</caption>
                <thead>
                  <tr>
                    <th scope="col">Title</th><th scope="col">Category</th><th scope="col">Priority</th><th scope="col">Status</th>
                    {isAdmin && <th scope="col">Reported by</th>}<th scope="col">Reported</th><th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((i) => (
                    <tr key={i._id}>
                      <td><Link className="title-link" to={`/incidents/${i._id}`}>{i.title}</Link></td>
                      <td>{i.category}</td>
                      <td><Badge value={i.priority} /></td>
                      <td><Badge value={i.status} /></td>
                      {isAdmin && <td>{i.reportedBy && i.reportedBy.name}</td>}
                      <td>{formatDate(i.created)}</td>
                      <td><div className="actions-cell">
                        <Link to={`/incidents/${i._id}/edit`} aria-label={`Edit ${i.title}`}>Edit</Link>
                        <button type="button" className="link danger" onClick={() => handleDelete(i)} aria-label={`Delete ${i.title}`}>Delete</button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
    </section>
  )
}

// Reusable filter dropdown (props: name, label, options, value, onChange)
function FilterSelect ({ name, label, options, value, onChange }) {
  return (
    <label>
      {label}
      <select name={name} value={value} onChange={onChange}>
        <option value="">All</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  )
}
