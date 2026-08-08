import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="navbar">
      <button
        className="navbar-brand navbar-brand-button"
        onClick={() => navigate('/dashboard')}
        type="button"
      >
        <span className="dot" />
        TaskFlow
      </button>

      <nav className="navbar-nav">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/todos"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          Todos
        </NavLink>

        <NavLink
          to="/admin/create-user"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          Add User
        </NavLink>

        <NavLink
          to="/reset-password"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          Change Password
        </NavLink>
      </nav>

      <div className="navbar-user">
        <span className="session-badge">
          <span className="dot" />
          {user?.username || 'session active'}
        </span>

        <button className="btn-ghost logout-btn" onClick={handleLogout} type="button">
          Logout
        </button>
      </div>
    </header>
  )
}
