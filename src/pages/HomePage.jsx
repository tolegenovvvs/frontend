import { Link } from 'react-router-dom';
import EventCard from '../components/EventCard.jsx';
import { LoadingState } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useEvents } from '../context/EventContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function HomePage() {
  useDocumentTitle('Home');
  const { events, loading } = useEvents();
  const { count } = useCart();
  const { user } = useAuth();
  const featuredEvents = events.filter((event) => event.featured).slice(0, 4);

  if (loading) return <LoadingState label="Loading events..." />;

  return (
    <>
      <section className="hero-grid">
        <div className="hero">
          <p className="eyebrow">Events and tickets</p>
          <h1>Find your next event.</h1>
          <p className="muted">Browse concerts, conferences, workshops and sports events in one responsive React app.</p>
          <div className="hero-actions">
            <Link to="/events" className="btn primary">Browse events</Link>
            <Link to="/add-event" className="btn">Create event</Link>
          </div>
        </div>
        <div className="glass-card progress-card">
          <h2>Quick stats</h2>
          <div className="stats-mini">
            <div><b>{events.length}</b><span>Events</span></div>
            <div><b>{count}</b><span>Tickets</span></div>
            <div><b>{user ? 'Member' : 'Guest'}</b><span>Status</span></div>
          </div>
        </div>
      </section>

      <section className="section-title">
        <h2>Featured events</h2>
        <Link to="/events">View all →</Link>
      </section>
      <div className="cards-grid">
        {featuredEvents.map((event) => <EventCard key={event.id} event={event} />)}
      </div>
    </>
  );
}
