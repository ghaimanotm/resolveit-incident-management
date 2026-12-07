// Admin user management (READ all + UPDATE role + DELETE).
// Together with Sign Up (create) and My Profile (read/update/delete own
// account), this gives full CRUD on the user object from the front end.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listUsers, removeUser, updateUser } from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Badge from '../components/Badge.jsx'
import Loading from '../components/Loading.jsx'
import { formatDate } from '../utils/validate.js'

export default function Users () {
  const { session } = useAuth()
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    listUsers().then(setUsers).catch((err) => setError(err.message))
  }, [])

  const changeRole = async (user, role) => {
    setError(''); setMessage('')
    try {
      const updated = await updateUser(user._id, { role })
      setUsers(users.map((u) => (u._id === user._id ? { ...u, role: updated.role } : u)))
      setMessage(`${user.name} is now ${role === 'admin' ? 'an admin' : 'a user'}.`)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete the account of ${user.name}? This cannot be undone.`)) return
    setError(''); setMessage('')
    try {
      await removeUser(user._id)
      setUsers(users.filter((u) => u._id !== user._id))
      setMessage(`Deleted ${user.name}.`)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="card">
      <div className="page-head">
        <div><h1>Users</h1><p className="muted">Manage accounts and roles.</p></div>
        {users && <span className="muted">{users.length} accounts</span>}
      </div>
      {message && <p className="success" role="status">{message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!users
        ? (!error && <Loading />)
        : (
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Joined</th><th scope="col">Actions</th></tr></thead>
              <tbody>
                {users.map((u) => {
                  const isMe = u._id === session.user._id
                  return (
                    <tr key={u._id}>
                      <td><Link className="title-link" to={`/profile/${u._id}`}>{u.name}</Link>{isMe && <small className="muted"> (you)</small>}</td>
                      <td>{u.email}</td>
                      <td>
                        {isMe
                          ? <Badge value={u.role} />
                          : (
                            <label className="sr-only" htmlFor={`role-${u._id}`}>Role for {u.name}</label>
                            )}
                        {!isMe && (
                          <select id={`role-${u._id}`} value={u.role} onChange={(e) => changeRole(u, e.target.value)} style={{ width: 'auto' }}>
                            <option value="user">user</option>
                            <option value="admin">admin</option>
                          </select>
                        )}
                      </td>
                      <td>{formatDate(u.created)}</td>
                      <td><div className="actions-cell">
                        <Link to={`/profile/${u._id}`}>Edit</Link>
                        {!isMe && <button type="button" className="link danger" onClick={() => handleDelete(u)}>Delete</button>}
                      </div></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          )}
    </section>
  )
}
