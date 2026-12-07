// Reusable commands for the ResolveIT E2E tests
Cypress.Commands.add('signIn', (email, password) => {
  cy.visit('/signin')
  cy.get('#email').clear().type(email)
  cy.get('#password').clear().type(password, { log: false })
  cy.contains('button', 'Sign In').click()
  cy.location('pathname').should('eq', '/incidents')
})
