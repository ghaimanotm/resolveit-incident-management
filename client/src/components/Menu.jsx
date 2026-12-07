// Authenticated navigation bar. NavLink marks the current page with the
// "active" class and aria-current="page", so users always know where they are.
// Signed-in users see their name, My Profile and Sign Out.
import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { signout } from '../api/api.js'
import { initials } from '../utils/validate.js'

export default function Menu () {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { session, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const isAdmin = session && session.user.role === 'admin'
  const close = () => setOpen(false)

  const handleSignout = async () => {
    try { await signout() } catch { /* the token is cleared below anyway */ }
    logout()
    close()
    navigate('/', { state: { message: 'You have signed out.' } })
  }

  return (
    <header className="menu">
      <div className="menu-inner">
        <NavLink to="/" className="brand" aria-label="ResolveIT home" onClick={close}>
          <img src="/logo.svg" alt="ResolveIT logo" width="122" height="42" />
        </NavLink>
        <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="main-nav" aria-label="Main navigation" className={open ? 'open' : ''} onClick={close}>
          <NavLink to="/" end>Home</NavLink>
          {!session && <NavLink to="/signin">Sign In</NavLink>}
          {!session && <NavLink to="/signup">Sign Up</NavLink>}
          {session && (
            // Active on the list, an incident's details and its edit page, but not on "Report Incident"
            <NavLink to="/incidents" className={() => (pathname.startsWith('/incidents') && pathname !== '/incidents/new' ? 'active' : '')}>
              {isAdmin ? 'All Incidents' : 'My Incidents'}
            </NavLink>
          )}
          {session && <NavLink to="/incidents/new">Report Incident</NavLink>}
          {isAdmin && <NavLink to="/users">Users</NavLink>}
          {session && <NavLink to={`/profile/${session.user._id}`}>My Profile</NavLink>}
          {session && <button type="button" className="nav-btn" onClick={handleSignout}>Sign Out</button>}
          {session && (
            <span className="user-chip" aria-label={`Signed in as ${session.user.name}`}>
              <span className="avatar" aria-hidden="true">{initials(session.user.name)}</span>
              {session.user.name}
            </span>
          )}
        </nav>
      </div>
    </header>
  )
}
