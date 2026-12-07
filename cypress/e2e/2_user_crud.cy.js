// E2E 2: a new user signs up, signs in, and performs full CRUD on an
// incident (create, read, update, delete), then updates the profile and
// signs out. A unique email is used so the test can run repeatedly.
describe('User journey: sign up, incident CRUD, profile, sign out', () => {
  const stamp = Date.now()
  const user = { name: 'Cypress Tester', email: `cypress${stamp}@test.com`, password: 'Cypress123!' }
  const title = `Projector not working ${stamp}`

  it('completes the full journey', () => {
    // CREATE user (sign up)
    cy.visit('/signup')
    cy.get('#name').type(user.name)
    cy.get('#email').type(user.email)
    cy.get('#password').type(user.password)
    cy.contains('button', 'Sign Up').click()
    cy.location('pathname').should('eq', '/signin')
    cy.contains('Account created. Please sign in.')

    // Sign in: the authenticated menu appears
    cy.signIn(user.email, user.password)
    cy.get('nav').within(() => {
      cy.contains(user.name)
      cy.contains('a', 'My Profile')
      cy.contains('button', 'Sign Out')
      cy.contains('a', 'My Incidents').should('have.class', 'active')
    })

    // CREATE incident
    cy.contains('a', 'Report Incident').click()
    cy.get('#title').type(title)
    cy.get('#description').type('The projector in Room 101 shows no signal.')
    cy.get('#category').select('IT')
    cy.get('#priority').select('Medium')
    cy.get('#location').type('Room 101')
    cy.contains('button', 'Submit incident').click()

    // READ incident (details page)
    cy.contains('h1', title)
    cy.contains('Room 101')
    cy.contains('.badge', 'Open')

    // UPDATE incident
    cy.contains('a', 'Edit incident').click()
    cy.get('#priority').select('High')
    cy.get('#location').clear().type('Room 102')
    cy.contains('button', 'Save changes').click()
    cy.contains('h1', title)
    cy.contains('.badge', 'High')
    cy.contains('Room 102')

    // READ list + search
    cy.contains('a', 'My Incidents').click()
    cy.get('input[type=search]').type('Projector not working')
    cy.contains('td', title)

    // DELETE incident (the confirm dialog is accepted automatically)
    cy.contains('a', title).click()
    cy.contains('button', 'Delete').click()
    cy.location('pathname').should('eq', '/incidents')
    cy.contains(title).should('not.exist')

    // UPDATE user (profile)
    cy.contains('a', 'My Profile').click()
    cy.get('#name').clear().type('Cypress Tester Updated')
    cy.contains('button', 'Save changes').click()
    cy.contains('Profile updated.')
    cy.get('nav').contains('Cypress Tester Updated')

    // Sign out
    cy.contains('button', 'Sign Out').click()
    cy.contains('You have signed out.')
    cy.get('nav').contains('a', 'Sign In')
  })
})
