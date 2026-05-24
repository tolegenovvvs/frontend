import { Link } from 'react-router-dom';
import EventCard from '../../components/EventCard.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useEvents } from '../../context/EventContext.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';

export default function ProfilePage() {
  const { user, loyaltyPoints, loyaltyLevel } = useAuth();
  const { count, orders } = useCart();
  const { events } = useEvents();
  const { favorites } = useFavorites();

  const favoriteEvents = events.filter((event) => favorites.some((id) => String(id) === String(event.id)));

  return (
    <>
      <div className="glass-card profile-card">
        <div className="avatar">{user.name[0].toUpperCase()}</div>
        <h1>{user.name}</h1>
        <p className="muted">{user.email}</p>
        <div className="stats-mini">
          <div><b>{events.length}</b><span>Events</span></div>
          <div><b>{count}</b><span>Cart tickets</span></div>
          <div><b>{orders.length}</b><span>QR orders</span></div>
          <div><b>{loyaltyPoints}</b><span>Points</span></div>
        </div>
        <div className="loyalty-card">
          <div>
            <p className="eyebrow">Loyalty program</p>
            <h2>{loyaltyLevel} member</h2>
            <p className="muted">Earn points after every completed order. Silver starts at 200, Gold starts at 500.</p>
          </div>
          <strong>{loyaltyPoints} pts</strong>
        </div>
        <div className="hero-actions centered-actions">
          <Link className="btn primary" to="/dashboard/orders">Open QR tickets</Link>
          <Link className="btn" to="/events">Find more events</Link>
        </div>
      </div>

      <section className="section-title">
        <h2>Favorite events</h2>
        <span className="muted">Saved in localStorage.</span>
      </section>
      {favoriteEvents.length ? (
        <div className="cards-grid recommended-grid">
          {favoriteEvents.map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      ) : (
        <div className="glass-card"><p className="muted">You have no favorite events yet. Use the heart button on event cards.</p></div>
      )}
    </>
  );
}
