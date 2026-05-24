import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';

export default function DashboardLayout() {
  useDocumentTitle('Dashboard');
  const { isAdmin } = useAuth();

  return (
    <div className="profile-layout">
      <aside className="glass-card">
        <p className="eyebrow">Dashboard</p>
        <h2>Account</h2>
        <div className="check-list">
          <NavLink className="btn full" to="profile">Profile</NavLink>
          <NavLink className="btn full" to="orders">Orders</NavLink>
          {isAdmin && <NavLink className="btn full" to="admin">Admin analytics</NavLink>}
        </div>
      </aside>
      <Outlet />
    </div>
  );
}
