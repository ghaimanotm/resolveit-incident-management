// E2E 3: an admin sees all incidents and manages users.
// Uses the admin account created by "npm run seed" (see cypress.config.js env).
describe('Admin workflow', () => {
  it('signs in as admin and opens the Users page', () => {
    cy.signIn(Cypress.env('adminEmail'), Cypress.env('adminPassword'))
    cy.get('nav').within(() => {
      cy.contains('a', 'All Incidents')
      cy.contains('a', 'Users').click()
    })
    cy.contains('h1', 'Users')
    cy.contains('td', Cypress.env('adminEmail'))
    cy.contains('(you)')
  })
})
