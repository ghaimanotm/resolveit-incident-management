// Home / Landing page: site name and team logo, what ResolveIT does,
// live public statistics, a list of recently resolved incidents and the
// incident categories. Signed-in users also see their latest incidents.
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { getStats, listIncidents } from '../api/api.js'
import Badge from '../components/Badge.jsx'
import Loading from '../components/Loading.jsx'
import { CATEGORIES, formatDate } from '../utils/validate.js'

export default function Home () {
  const { session } = useAuth()
  const location = useLocation()
  const [stats, setStats] = useState(null)
  const [mine, setMine] = useState([])

  useEffect(() => {
    getStats().then(setStats).catch(() => setStats({ total: 0, open: 0, inProgress: 0, resolved: 0, resolutionRate: 0, byCategory: {}, recentlyResolved: [] }))
  }, [])

  useEffect(() => {
    if (!session) return
    listIncidents().then((data) => setMine(data.slice(0, 4))).catch(() => setMine([]))
  }, [session])

  const maxCategory = stats ? Math.max(1, ...Object.values(stats.byCategory)) : 1

  return (
    <>
      {location.state && location.state.message && <p className="success" role="status">{location.state.message}</p>}

      <section className="hero" aria-labelledby="hero-title">
        <div>
          <span className="eyebrow">ResolveIT · Incident Management</span>
          <h1 id="hero-title">Report it. Track it. Resolve it.</h1>
          <p>ResolveIT gives your organisation one place to log IT, facilities and safety incidents, follow their progress and record how each one was fixed.</p>
          <div className="actions">
            {!session
              ? (<><Link className="btn" to="/signup">Get started, it's free</Link><Link className="btn btn-outline" to="/signin">Sign in</Link></>)
              : (<><Link className="btn" to="/incidents/new">Report an incident</Link><Link className="btn btn-outline" to="/incidents">View incidents</Link></>)}
          </div>
        </div>
        <div className="hero-logo-card">
          <img src="/logo.svg" alt="Team ResolveIT logo" width="640" height="220" />
        </div>
      </section>

      <h2 className="sr-only">Live statistics</h2>
      {!stats
        ? <Loading text="Loading live statistics…" />
        : (
          <div className="grid-4" data-testid="stats">
            <Stat color="blue" value={stats.total} label="Incidents reported" />
            <Stat color="amber" value={stats.open + stats.inProgress} label="Open or in progress" />
            <Stat color="green" value={stats.resolved} label="Resolved or closed" />
            <Stat color="teal" value={`${stats.resolutionRate}%`} label="Resolution rate" />
          </div>
          )}

      {session && (
        <section className="card" style={{ marginTop: 22 }} aria-labelledby="mine-title">
          <div className="page-head">
            <div><h2 id="mine-title">Welcome back, {session.user.name}</h2><p className="muted">Your latest incidents</p></div>
            <Link className="btn btn-sm btn-outline" to="/incidents">See all</Link>
          </div>
          {mine.length === 0
            ? <p className="muted">No incidents yet. <Link to="/incidents/new">Report your first one.</Link></p>
            : (
              <ul className="list">
                {mine.map((i) => (
                  <li key={i._id}>
                    <Link className="title" to={`/incidents/${i._id}`}>{i.title}</Link>
                    <span><Badge value={i.priority} /> <Badge value={i.status} /></span>
                  </li>
                ))}
              </ul>
              )}
        </section>
      )}

      <div className="grid-2" style={{ marginTop: session ? 0 : 22 }}>
        <section className="card" aria-labelledby="resolved-title">
          <h2 id="resolved-title">Recently resolved</h2>
          {!stats
            ? <Loading />
            : stats.recentlyResolved.length === 0
              ? <p className="muted">No resolved incidents yet. Resolved work will appear here.</p>
              : (
                <ul className="list" data-testid="recently-resolved">
                  {stats.recentlyResolved.map((i) => (
                    <li key={i._id}>
                      <span><span className="title">{i.title}</span><br /><small className="muted">{i.category} · {formatDate(i.updated)}</small></span>
                      <Badge value="Resolved" />
                    </li>
                  ))}
                </ul>
                )}
        </section>
        <section className="card" aria-labelledby="cat-title">
          <h2 id="cat-title">Incidents by category</h2>
          {CATEGORIES.map((c) => {
            const count = (stats && stats.byCategory[c]) || 0
            return (
              <div className="bar-row" key={c}>
                <span>{c}</span>
                <span className="bar" aria-hidden="true"><span style={{ width: `${(count / maxCategory) * 100}%` }} /></span>
                <strong>{count}</strong>
              </div>
            )
          })}
        </section>
      </div>

      <h2 className="section-title">How it works</h2>
      <div className="grid-3">
        <Step n="1" title="Report" text="Describe the problem, pick a category and priority, and add the location." />
        <Step n="2" title="Track" text="Follow the status from Open to In Progress to Resolved on your dashboard." />
        <Step n="3" title="Resolve" text="Admins assign the work and record how it was fixed, so everyone learns." />
      </div>
    </>
  )
}

function Stat ({ value, label, color }) {
  return (
    <div className={`stat ${color}`}>
      <div className="num">{value}</div>
      <div className="label">{label}</div>
    </div>
  )
}

function Step ({ n, title, text }) {
  return (
    <div className="card step">
      <div className="step-num" aria-hidden="true">{n}</div>
      <h3>{title}</h3>
      <p className="muted">{text}</p>
    </div>
  )
}
