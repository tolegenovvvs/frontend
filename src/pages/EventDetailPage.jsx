import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import EventCard from '../components/EventCard.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useEvents } from '../context/EventContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useCountdown } from '../hooks/useCountdown.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getEventById } from '../services/eventService.js';
import { priceLabel } from '../utils/format.js';

function buildSeats(totalSeats) {
  const safeTotal = Math.min(Number(totalSeats) || 0, 48);
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  return Array.from({ length: safeTotal }, (_, index) => `${rows[Math.floor(index / 8)]}${(index % 8) + 1}`);
}

function readReviews(eventId) {
  const saved = localStorage.getItem(`eventify-reviews-${eventId}`);
  return saved ? JSON.parse(saved) : [];
}

export default function EventDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const { addToCart, orders, cartItems } = useCart();
  const { events } = useEvents();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewError, setReviewError] = useState('');
  const countdown = useCountdown(event?.date || 'May 12', event?.time || '10:00');
  useDocumentTitle(event?.title || 'Event details');

  const recommendedEvents = useMemo(() => {
    if (!event) return [];
    return events
      .filter((item) => String(item.id) !== String(event.id) && item.category === event.category)
      .slice(0, 3);
  }, [event, events]);

  const seatMap = useMemo(() => buildSeats(event?.seats), [event]);
  const occupiedSeats = useMemo(() => {
    const orderSeats = orders
      .flatMap((order) => order.tickets)
      .filter((ticket) => String(ticket.eventId) === String(id))
      .flatMap((ticket) => ticket.seats || []);
    const cartSeats = cartItems
      .filter((item) => String(item.event.id) === String(id))
      .flatMap((item) => item.seats || []);
    return new Set([...orderSeats, ...cartSeats]);
  }, [cartItems, id, orders]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length;
  }, [reviews]);

  const soldCount = useMemo(() => orders
    .flatMap((order) => order.tickets)
    .filter((ticket) => String(ticket.eventId) === String(id))
    .reduce((sum, ticket) => sum + (ticket.seats?.length || ticket.qty || 0), 0), [id, orders]);
  const availableSeats = event ? Math.max((event.seats || 0) - soldCount, 0) : 0;
  const almostSoldOut = event && availableSeats > 0 && availableSeats <= Math.max(3, Math.ceil(event.seats * 0.2));
  const soldPercent = event?.seats ? Math.min(Math.round((soldCount / event.seats) * 100), 100) : 0;

  useEffect(() => {
    const controller = new AbortController();

    async function loadEvent() {
      setLoading(true);
      setError('');

      try {
        const data = await getEventById(id, { signal: controller.signal });
        setEvent(data);
        setReviews(readReviews(id));
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadEvent();
    return () => controller.abort();
  }, [id]);

  function toggleSeat(seat) {
    if (occupiedSeats.has(seat)) return;
    setSelectedSeats((items) => (items.includes(seat) ? items.filter((item) => item !== seat) : [...items, seat]));
  }

  function handleSeatAdd() {
    if (!selectedSeats.length) {
      showToast('Choose at least one seat first', 'error');
      return;
    }
    addToCart(event.id, selectedSeats);
    setSelectedSeats([]);
  }

  function handleReviewSubmit(submitEvent) {
    submitEvent.preventDefault();
    const data = Object.fromEntries(new FormData(submitEvent.currentTarget));

    if (!data.comment.trim()) {
      setReviewError('Write a short review.');
      return;
    }

    const nextReview = {
      id: Date.now(),
      author: user?.name || 'Guest',
      rating: Number(data.rating),
      comment: data.comment.trim(),
      createdAt: new Date().toISOString()
    };
    const nextReviews = [nextReview, ...reviews];
    setReviews(nextReviews);
    localStorage.setItem(`eventify-reviews-${id}`, JSON.stringify(nextReviews));
    submitEvent.currentTarget.reset();
    setReviewError('');
    showToast('Review added');
  }

  if (loading) return <LoadingState label="Loading event details..." />;
  if (error) return <ErrorState message={error} />;
  if (!event) return <EmptyState title="Event not found" />;

  return (
    <>
      <div className="profile-layout">
        <div className="glass-card profile-card">
          <div className="avatar">{event.icon}</div>
          <p className="eyebrow">{event.category}</p>
          {almostSoldOut && <div className="sold-badge detail">🔥 Almost sold out — only {availableSeats} left</div>}
          <h1>{event.title}</h1>
          <p className="muted">{event.date} • {event.time} • {event.place}</p>
          <h2>{priceLabel(event.price)}</h2>
          <div className="rating-line">★ {averageRating ? averageRating.toFixed(1) : 'No ratings yet'} <span>({reviews.length} reviews)</span></div>
          <div className="countdown-box">
            <span>{countdown.isFinished ? 'Event started' : 'Starts in'}</span>
            <b>{countdown.days}d {countdown.hours}h {countdown.minutes}m {countdown.seconds}s</b>
          </div>
          <button className="btn primary full" type="button" onClick={handleSeatAdd}>Add selected seats to cart</button>
          <button className="btn full" type="button" onClick={() => addToCart(event.id)}>Quick add without seat</button>
          <button className="btn full" type="button" onClick={() => toggleFavorite(event)}>
            {isFavorite(event.id) ? '♥ Remove from favorites' : '♡ Add to favorites'}
          </button>
        </div>
        <div className="glass-card detail-panel">
          <h2>Event information</h2>
          <p><b>Date:</b> {event.date}</p>
          <p><b>Time:</b> {event.time}</p>
          <p><b>Location:</b> {event.place}</p>
          <p><b>Seats available:</b> {availableSeats} / {event.seats}</p>
          <div className="capacity-line"><span style={{ width: `${soldPercent}%` }} /></div>
          <p className="muted">The countdown uses useEffect with setInterval and cleanup by clearInterval.</p>
          <div className="detail-actions">
            <Link to="/events" className="btn">Back to events</Link>
            {isAdmin && <Link to={`/events/${event.id}/edit`} className="btn primary">Edit event</Link>}
          </div>
        </div>
      </div>

      <section className="glass-card seat-panel">
        <div className="section-title no-margin">
          <h2>Choose seats</h2>
          <span className="muted">Selected: {selectedSeats.join(', ') || 'none'}</span>
        </div>
        <div className="seat-map">
          {seatMap.map((seat) => {
            const isSelected = selectedSeats.includes(seat);
            const isTaken = occupiedSeats.has(seat);
            return (
              <button
                key={seat}
                type="button"
                className={`seat ${isSelected ? 'selected' : ''} ${isTaken ? 'taken' : ''}`}
                onClick={() => toggleSeat(seat)}
                disabled={isTaken}
              >
                {seat}
              </button>
            );
          })}
        </div>
        <div className="seat-legend">
          <span><i /> Available</span>
          <span><i className="selected" /> Selected</span>
          <span><i className="taken" /> Taken</span>
        </div>
      </section>

      <section className="reviews-layout">
        <div className="glass-card">
          <h2>Leave a review</h2>
          <form className="review-form" onSubmit={handleReviewSubmit} noValidate>
            <select name="rating" defaultValue="5">
              <option value="5">★★★★★ 5</option>
              <option value="4">★★★★ 4</option>
              <option value="3">★★★ 3</option>
              <option value="2">★★ 2</option>
              <option value="1">★ 1</option>
            </select>
            <textarea name="comment" placeholder="Write your opinion about this event..." />
            {reviewError && <small className="field-error">{reviewError}</small>}
            <button className="btn primary full" type="submit">Submit review</button>
          </form>
        </div>
        <div className="glass-card review-list">
          <h2>Reviews</h2>
          {reviews.length ? reviews.map((review) => (
            <article key={review.id} className="review-card">
              <b>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</b>
              <p>{review.comment}</p>
              <span className="muted">{review.author} • {new Date(review.createdAt).toLocaleDateString()}</span>
            </article>
          )) : <p className="muted">No reviews yet. Be the first one.</p>}
        </div>
      </section>

      <section className="section-title">
        <h2>Recommended events</h2>
        <span className="muted">Based on the current event category.</span>
      </section>
      {recommendedEvents.length ? (
        <div className="cards-grid recommended-grid">
          {recommendedEvents.map((item) => <EventCard key={item.id} event={item} />)}
        </div>
      ) : (
        <EmptyState title="No similar events yet" text="Add more events in this category to see recommendations." />
      )}
    </>
  );
}
