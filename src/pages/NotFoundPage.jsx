import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFoundPage() {
  useDocumentTitle('Not found');

  return (
    <div className="empty big glass-card center-state">
      <h1>404</h1>
      <p className="muted">Page not found.</p>
      <Link to="/" className="btn primary">Home</Link>
    </div>
  );
}
