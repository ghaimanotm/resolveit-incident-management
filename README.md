# ResolveIT – Incident Management Web App (COMP229 Project Part 2: Final Release)

**ResolveIT** is a full-stack MERN web application. Users report incidents (IT problems, facility issues, safety concerns), track them until they are fixed, and admins assign, update and resolve them.

**Team:** ResolveIT · **Developer:** Haimanot Moges (301528841) · **Course:** COMP229 – Web Application Development

- **Live site:** `https://<your-app>.onrender.com` *(add the link after deploying)*
- **Repository:** `https://github.com/ghaimanotm/resolveit-incident-management`

## Tech stack
**Backend:** Node.js 20 · Express 4 · MongoDB Atlas + Mongoose 8 · JWT (jsonwebtoken + express-jwt) · MVC structure
**Frontend:** React 19 · Vite 6 · React Router 6 · Context API · lazy-loaded routes
**Quality:** Node test runner + Supertest (API) · Vitest + React Testing Library (UI) · Cypress (E2E) · Lighthouse · Postman · GitHub Actions CI
**Deployment:** Render (one web service serves the API and the React build) · MongoDB Atlas · automatic deploys on every push to `main`

## Features
| Feature | Where |
|---|---|
| Landing page with site name, team logo, live statistics, recently resolved incidents and incidents by category | `/` |
| Sign up / Sign in / Sign out with client-side and server-side validation | `/signup`, `/signin`, menu |
| Authenticated navigation: shows the user's name, **My Profile** and **Sign Out**; highlights the current page | every page |
| Incident CRUD: report, list (search + filters), details with progress bar, edit, delete | `/incidents`, `/incidents/new`, `/incidents/:id`, `/incidents/:id/edit` |
| Admin workflow: change status, assign to a user, resolution notes, see all incidents | incident details / edit |
| User CRUD: sign up (create), profile (read, update, delete own account), admin user management (list, change role, edit, delete) | `/profile/:id`, `/users` |
| Friendly 404 page, loading states, success and error messages, responsive phone menu | everywhere |

## Project structure (MVC)
```
config/config.js                 settings from .env
server/server.js                 connects to MongoDB, starts the server
server/express.js                middleware, routes, serves client/dist in production, error handling
server/models/                   user.model.js, incident.model.js                    (M)
server/controllers/              auth, user, incident (+ public stats) controllers   (C)
server/routes/                   auth, user, incident routes
server/helpers/                  readable DB errors, NoSQL-injection protection
scripts/seedAdmin.js             creates the admin account
tests/api.test.js                32 API tests
cypress/e2e/                     3 end-to-end specs (public pages, user CRUD journey, admin)
postman/                         Postman collection
render.yaml                      Render deployment blueprint
.github/workflows/ci.yml         CI: API tests + UI tests, lint and build
client/                          React frontend (the "V" in MVC)
  src/api/api.js                 every call to the Express API
  src/auth/                      shared sign-in state (Context) + token storage
  src/components/                Menu, PrivateRoute, Badge, Loading, FieldError (+ unit tests)
  src/pages/                     Home, Signup, Signin, Incidents, IncidentDetails, IncidentForm, Profile, Users, NotFound
  src/utils/validate.js          form validation and shared lists (+ unit tests)
docs/performance/                Lighthouse report
```

## Run it locally
```bash
npm install
copy .env.example .env      # macOS/Linux: cp .env.example .env
npm run seed                # creates the admin account from .env
npm run dev                 # API on http://localhost:3000

cd client
npm install
npm run dev                 # React on http://localhost:5173 (calls the API through the Vite proxy)
```
**Production mode (same as the cloud):** `npm run build`, then `set NODE_ENV=production` (macOS/Linux: `export NODE_ENV=production`) and `npm start`. Open http://localhost:3000: one server, one URL.

## Testing
| Test | Command | Result |
|---|---|---|
| API (Node test runner + Supertest, real MongoDB) | `npm test` | 32 passing |
| UI unit tests (Vitest + React Testing Library) | `cd client && npm test` | 16 passing |
| End-to-end (Cypress, records a video) | start the app in production mode, then `npm run cy:run` (or `npm run cy:open`) | 3 specs |
| Performance (Lighthouse, local production build) | Chrome DevTools → Lighthouse | Performance 100 · Accessibility 100 · Best Practices 100 · SEO 100 |

To run Cypress against the deployed site: `set CYPRESS_BASE_URL=https://<your-app>.onrender.com` then `npm run cy:run`.

## Performance improvements
- Routes are lazy-loaded with `React.lazy` and `Suspense`, so the first visit downloads only the Home page code.
- Hashed JS/CSS files are cached for one year (`immutable`), and gzip compression is enabled on every response.
- The logo (the largest image on the home page) is preloaded; `robots.txt`, a meta description and a theme colour were added.
- Explicit image sizes prevent layout shift (CLS 0.005).

## Deployment (Render + MongoDB Atlas)
1. Create a free MongoDB Atlas cluster, a database user, and allow access from anywhere (`0.0.0.0/0`). Copy the connection string, adding `/resolveit` before `?`.
2. On Render choose **New → Blueprint**, select this repository, and Render reads `render.yaml`. Enter `MONGODB_URI` (Atlas) and `CLIENT_URL` (your Render URL).
3. Create the admin account in Atlas once from your PC: set `MONGODB_URI` in `.env` to the Atlas string and run `npm run seed`.
4. Every push or merge to `main` triggers a new deploy automatically (CI/CD).

## API
| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| GET | `/api/stats` | Public | Counts and recently resolved titles for the landing page (no personal data) |
| POST | `/api/users` | Public | Sign up |
| POST | `/auth/signin` | Public | Sign in, returns JWT |
| GET | `/auth/signout` | Public | Sign out (clears cookie) |
| GET | `/api/users` | Admin | List all users |
| GET | `/api/users/:userId` | Signed in | Read a profile |
| PUT | `/api/users/:userId` | Owner or admin | Update a profile (role: admin only) |
| DELETE | `/api/users/:userId` | Owner or admin | Delete an account |
| POST | `/api/incidents` | Signed in | Report an incident |
| GET | `/api/incidents` | Signed in | List own incidents (admin: all). Filters: `?status=` `?priority=` `?category=` |
| GET | `/api/incidents/:incidentId` | Reporter or admin | Read an incident |
| PUT | `/api/incidents/:incidentId` | Reporter or admin | Update details (status, assignment, notes: admin only) |
| DELETE | `/api/incidents/:incidentId` | Reporter or admin | Delete an incident |

## Security
- Passwords are hashed with scrypt and a random salt and are never returned. JWTs expire after one day; cookies are `httpOnly`, `sameSite=lax` and `secure` in production.
- Role checks on the server (`requireSignin`, `hasAuthorization`, `isAdmin`), with the matching checks in the UI (`PrivateRoute`).
- Helmet security headers, NoSQL-injection filtering, 10 kb body limit, and a sign-in rate limit (10 attempts per 15 minutes).
- Secrets live only in `.env` / the Render dashboard, never in Git.

## Team workflow
See [CONTRIBUTING.md](CONTRIBUTING.md): feature branches, pull requests with a review checklist, CI, and one-week sprints on Trello.

## Responsible use of AI
Claude (Anthropic) was used as an AI coding assistant to scaffold parts of the code, tests and documentation. All code was reviewed, run and tested by the developer, who can explain every part of it. No personal or confidential data was shared with the AI tool.
