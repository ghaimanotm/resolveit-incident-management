// E2E 1: landing page, form validation and protected routes (signed out)
describe('Public pages and route protection', () => {
  it('shows the landing page with the site name, logo, stats and lists', () => {
    cy.visit('/')
    cy.contains('h1', 'Report it. Track it. Resolve it.')
    cy.get('img[alt="Team ResolveIT logo"]').should('be.visible')
    cy.get('[data-testid=stats]').should('contain', 'Incidents reported')
    cy.contains('h2', 'Recently resolved')
    cy.contains('h2', 'Incidents by category')
    cy.get('nav').within(() => {
      cy.contains('a', 'Home').should('have.class', 'active')
      cy.contains('a', 'Sign In')
      cy.contains('a', 'Sign Up')
    })
  })

  it('validates the sign-in form before calling the API', () => {
    cy.visit('/signin')
    cy.contains('button', 'Sign In').click()
    cy.contains('Email is required')
    cy.contains('Password is required')
  })

  it('redirects a signed-out visitor from a private page to Sign In', () => {
    cy.visit('/incidents')
    cy.location('pathname').should('eq', '/signin')
  })

  it('shows a friendly 404 page for unknown addresses', () => {
    cy.visit('/this-page-does-not-exist')
    cy.contains('h1', 'Page not found')
  })
})
