// Friendly 404 page for unknown addresses
import { Link } from 'react-router-dom'

export default function NotFound () {
  return (
    <section className="card form-card" style={{ textAlign: 'center' }}>
      <h1>Page not found</h1>
      <p className="muted">The page you are looking for does not exist or has moved.</p>
      <div className="actions" style={{ justifyContent: 'center' }}><Link className="btn" to="/">Go to the home page</Link></div>
    </section>
  )
}
