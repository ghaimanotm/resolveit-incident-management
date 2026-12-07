// Client-side form checks. The server validates again; these only give the
// user instant, friendly feedback before a request is sent.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateSignin ({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = 'Email is required'
  else if (!EMAIL.test(email)) errors.email = 'Enter a valid email address'
  if (!password) errors.password = 'Password is required'
  return errors
}

export function validateSignup ({ name, email, password }) {
  const errors = validateSignin({ email, password })
  if (!name.trim()) errors.name = 'Full name is required'
  if (password && password.length < 6) errors.password = 'Password must be at least 6 characters'
  return errors
}

export function validateIncident ({ title, description }) {
  const errors = {}
  if (!title.trim()) errors.title = 'Title is required'
  else if (title.length > 120) errors.title = 'Title must be 120 characters or fewer'
  if (!description.trim()) errors.description = 'Description is required'
  return errors
}

export const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed']
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical']
export const CATEGORIES = ['IT', 'Facilities', 'Security', 'Health & Safety', 'Other']

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—')
export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('')
