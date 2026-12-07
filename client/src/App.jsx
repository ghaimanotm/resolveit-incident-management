// Routes for the whole app (React Router). Pages that need sign-in are
// wrapped in PrivateRoute. Pages other than Home are lazy-loaded, so the
// first visit downloads less JavaScript (performance).
import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import Menu from './components/Menu.jsx'
import PrivateRoute from './components/PrivateRoute.jsx'
import Loading from './components/Loading.jsx'
import Home from './pages/Home.jsx'

const Signup = lazy(() => import('./pages/Signup.jsx'))
const Signin = lazy(() => import('./pages/Signin.jsx'))
const Incidents = lazy(() => import('./pages/Incidents.jsx'))
const IncidentDetails = lazy(() => import('./pages/IncidentDetails.jsx'))
const IncidentForm = lazy(() => import('./pages/IncidentForm.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const Users = lazy(() => import('./pages/Users.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export default function App () {
  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <Menu />
      <main id="main">
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/signin" element={<Signin />} />
            <Route path="/incidents" element={<PrivateRoute><Incidents /></PrivateRoute>} />
            <Route path="/incidents/new" element={<PrivateRoute><IncidentForm /></PrivateRoute>} />
            <Route path="/incidents/:incidentId" element={<PrivateRoute><IncidentDetails /></PrivateRoute>} />
            <Route path="/incidents/:incidentId/edit" element={<PrivateRoute><IncidentForm /></PrivateRoute>} />
            <Route path="/profile/:userId" element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="/users" element={<PrivateRoute adminOnly><Users /></PrivateRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <footer>
        <div className="footer-inner">
          <span>© 2026 Team ResolveIT · COMP229 Web Application Development</span>
          <span>Report it. Track it. Resolve it.</span>
        </div>
      </footer>
    </>
  )
}
