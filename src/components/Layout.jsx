import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const [theme, setTheme] = useLocalStorage('eventify-theme', 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className="app-shell">
      <header className="header">
        <NavLink to="/" className="brand"><span>✦</span> Eventify</NavLink>
        <nav className="nav" aria-label="Main navigation">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/events">Events</NavLink>
          <NavLink to="/assistant">Assistant</NavLink>
          {isAdmin && <NavLink to="/add-event">Add</NavLink>}
          {isAdmin && <NavLink to="/dashboard/admin">Analytics</NavLink>}
          <NavLink to="/cart">Cart {count ? `(${count})` : ''}</NavLink>
          <NavLink to="/schedule">Schedule</NavLink>
          <NavLink to="/dashboard/profile">Dashboard</NavLink>
          <NavLink to="/dashboard/orders">Tickets</NavLink>
        </nav>
        <div className="header-actions">
          <NavLink to="/auth" className="small-pill">{user ? `${user.name} (${user.role || 'buyer'})` : 'Login'}</NavLink>
          {user && <button className="small-pill" type="button" onClick={logout}>Logout</button>}
          <button className="theme-btn" type="button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>
      </header>
      <main className="page"><Outlet /></main>
      <footer className="footer">Eventify © 2026</footer>
    </div>
  );
}
