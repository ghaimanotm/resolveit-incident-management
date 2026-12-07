// Cypress end-to-end (E2E) test settings.
// Local run:  start the app (npm run build, then NODE_ENV=production npm start)
//             then: npm run cy:run      (headless, records a video)
//             or:   npm run cy:open     (interactive, use Cypress Studio to record steps)
// Deployed run: CYPRESS_BASE_URL=https://<your-app>.onrender.com npm run cy:run
import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    experimentalStudio: true, // lets you record new steps by clicking in the app
    defaultCommandTimeout: 10000
  },
  video: true, // saves an .mp4 recording of every spec in cypress/videos
  screenshotOnRunFailure: true,
  viewportWidth: 1280,
  viewportHeight: 800,
  env: {
    adminEmail: 'admin@resolveit.com',
    adminPassword: 'Admin123!'
  }
})
