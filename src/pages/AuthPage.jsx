import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function AuthPage() {
  useDocumentTitle('Login');
  const { user, login, logout } = useAuth();
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const location = useLocation();

  function validate(data) {
    const nextErrors = {};

    if (data.name.trim().length < 2) nextErrors.name = 'Name is required.';
    if (!/^\S+@\S+\.\S+$/.test(data.email)) nextErrors.email = 'Enter a valid email.';
    if (data.password.length < 4) nextErrors.password = 'Password must contain at least 4 characters.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));

    if (!validate(data)) return;

    login(data);
    navigate(location.state?.from || (data.role === 'admin' ? '/dashboard/admin' : '/dashboard/profile'));
  }

  return (
    <>
      <div className="page-title">
        <p className="eyebrow">Account</p>
        <h1>Login</h1>
        <p className="muted">Choose Buyer to buy tickets or Admin to manage events and analytics.</p>
      </div>
      <form className="form-card glass-card" onSubmit={handleSubmit} noValidate>
        <label>
          <input name="name" placeholder="Name" defaultValue={user?.name || ''} />
          {errors.name && <small className="field-error">{errors.name}</small>}
        </label>
        <label>
          <input name="email" type="email" placeholder="Email" defaultValue={user?.email || ''} />
          {errors.email && <small className="field-error">{errors.email}</small>}
        </label>
        <label>
          <input name="password" type="password" placeholder="Password" />
          {errors.password && <small className="field-error">{errors.password}</small>}
        </label>
        <label>
          <select name="role" defaultValue={user?.role || 'buyer'}>
            <option value="buyer">Buyer account</option>
            <option value="admin">Admin account</option>
          </select>
        </label>
        <button className="btn primary full" type="submit">Login</button>
        {user && <button type="button" className="btn full" onClick={logout}>Logout</button>}
      </form>
    </>
  );
}
