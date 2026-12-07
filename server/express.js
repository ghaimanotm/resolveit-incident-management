// Express app: middleware + routes + error handling (exported for tests)
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cookieParser from 'cookie-parser'
import compress from 'compression'
import cors from 'cors'
import helmet from 'helmet'
import config from '../config/config.js'
import sanitize from './helpers/sanitize.js'
import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import incidentRoutes from './routes/incident.routes.js'

const app = express()

// On a cloud host the app sits behind a proxy (needed for correct client IPs
// in the sign-in rate limiter and for secure cookies)
if (config.env === 'production') app.set('trust proxy', 1)

// Parse JSON / form bodies (max 10 kb), cookies, block NoSQL injection,
// compress responses, set secure headers, allow the React client (CORS)
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))
app.use(cookieParser())
app.use(sanitize)
app.use(compress())
app.use(helmet())
app.use(cors({ origin: config.clientUrl, credentials: true }))

// Health check used by the cloud host and for quick manual checks
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'ResolveIT API', time: new Date().toISOString() })
})

// In production the same server also serves the built React app
// (client/dist), so the site and the API share one URL and one deployment.
const clientDist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'client', 'dist')
const serveClient = config.env === 'production' && fs.existsSync(path.join(clientDist, 'index.html'))

if (!serveClient) {
  // Development / tests: the root route is a simple welcome message
  app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the ResolveIT Incident Management API' })
  })
}

// Mount routes
app.use('/', authRoutes)
app.use('/', userRoutes)
app.use('/', incidentRoutes)

if (serveClient) {
  // Hashed build files (JS/CSS) never change, so browsers may cache them for a year
  app.use('/assets', express.static(path.join(clientDist, 'assets'), { maxAge: '1y', immutable: true }))
  app.use(express.static(clientDist, { maxAge: '1h' }))
  // Any other GET that is not an API route returns the React app (client-side routing)
  app.get(/^(?!\/(api|auth)\/).*/, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

// Unknown route
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` })
})

// Error handler: invalid or missing JWT -> 401, anything else -> 500
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ error: err.name + ': ' + err.message })
  }
  console.error(err)
  return res.status(500).json({ error: 'Internal server error' })
})

export default app
