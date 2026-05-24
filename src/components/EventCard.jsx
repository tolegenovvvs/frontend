import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { priceLabel } from '../utils/format.js';

export default function EventCard({ event }) {
  const { addToCart, orders } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(event.id);
  const soldCount = orders
    .flatMap((order) => order.tickets)
    .filter((ticket) => String(ticket.eventId) === String(event.id))
    .reduce((sum, ticket) => sum + (ticket.seats?.length || ticket.qty || 0), 0);
  const availableSeats = Math.max((event.seats || 0) - soldCount, 0);
  const soldPercent = event.seats ? Math.min(Math.round((soldCount / event.seats) * 100), 100) : 0;
  const almostSoldOut = availableSeats > 0 && availableSeats <= Math.max(3, Math.ceil(event.seats * 0.2));

  return (
    <article className="event-card glass-card">
      {almostSoldOut && <div className="sold-badge">🔥 Almost sold out</div>}
      <button
        className={`favorite-btn ${favorite ? 'active' : ''}`}
        type="button"
        aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
        onClick={() => toggleFavorite(event)}
      >
        {favorite ? '♥' : '♡'}
      </button>
      <div className="event-icon" aria-hidden="true">{event.icon}</div>
      <div>
        <span className="tag">{event.category}</span>
        <h3>{event.title}</h3>
        <p className="muted">{event.date} • {event.time} • {event.place}</p>
      </div>
      <div className="card-bottom">
        <b>{priceLabel(event.price)}</b>
        <span>{availableSeats} / {event.seats} left</span>
      </div>
      <div className="capacity-mini" aria-label="Event capacity">
        <span style={{ width: `${soldPercent}%` }} />
      </div>
      <Link className="btn full" to={`/events/${event.id}`}>Details</Link>
      <button className="btn primary full" type="button" onClick={() => addToCart(event.id)} disabled={availableSeats === 0}>
        {availableSeats === 0 ? 'Sold out' : 'Add to cart'}
      </button>
    </article>
  );
}

EventCard.propTypes = {
  event: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
    title: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    time: PropTypes.string.isRequired,
    place: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    seats: PropTypes.number.isRequired,
    icon: PropTypes.string.isRequired
  }).isRequired
};
