import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <Navbar />

      <main className="dashboard">
        <div className="dashboard-header">
          <p className="eyebrow">TaskFlow</p>
          <h1>Welcome, {user?.username || "User"}</h1>
          <p>Choose what you want to do from your workspace.</p>
        </div>

        <div className="dashboard-cards">
          <Link to="/todos" className="dashboard-card">
            <span className="dashboard-card-icon">✓</span>
            <h2>My Todos</h2>
            <p>View existing todos and add new tasks.</p>
            <span className="dashboard-card-link">Open Todos →</span>
          </Link>

          <Link to="/todos" className="dashboard-card">
            <span className="dashboard-card-icon">+</span>
            <h2>Add Todo</h2>
            <p>Create a new task in your todo workspace.</p>
            <span className="dashboard-card-link">Add Task →</span>
          </Link>

          <Link to="/admin/create-user" className="dashboard-card">
            <span className="dashboard-card-icon">♙</span>
            <h2>Add Other User</h2>
            <p>Admin can provision another person's username and email.</p>
            <span className="dashboard-card-link">Create User →</span>
          </Link>

          <Link to="/reset-password" className="dashboard-card">
            <span className="dashboard-card-icon">⌁</span>
            <h2>Change Password</h2>
            <p>Update your password using the existing backend flow.</p>
            <span className="dashboard-card-link">Settings →</span>
          </Link>
        </div>

        <div className="account-summary">
          <p className="eyebrow">Current session</p>
          <h2>{user?.username || "User"}</h2>
          <p>
            {user?.email_id || user?.email || "Email stored by the backend"}
          </p>
          <p className="account-id">User ID: {user?.sql_id || "—"}</p>
        </div>
      </main>
    </div>
  );
}
