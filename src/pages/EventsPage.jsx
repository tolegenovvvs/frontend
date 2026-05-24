import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EventCard from '../components/EventCard.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx';
import SuccessAlert from '../components/SuccessAlert.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useEvents } from '../context/EventContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { normalizeText } from '../utils/format.js';

export default function EventsPage() {
  useDocumentTitle('Events');
  const { isAdmin } = useAuth();
  const { events, loading, error, success, loadEvents, removeEvent, clearMessage } = useEvents();
  const { favorites } = useFavorites();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [priceFilter, setPriceFilter] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const debouncedSearch = useDebounce(search, 250);

  const categories = useMemo(() => ['All', ...new Set(events.map((event) => event.category))], [events]);

  const filteredEvents = useMemo(() => {
    const term = normalizeText(debouncedSearch);

    return events
      .filter((event) => {
        const text = `${event.title} ${event.place} ${event.category}`;
        const matchesText = normalizeText(text).includes(term);
        const matchesCategory = category === 'All' || event.category === category;
        const matchesPrice = priceFilter === 'All'
          || (priceFilter === 'Free' && event.price === 0)
          || (priceFilter === 'Paid' && event.price > 0)
          || (priceFilter === 'Budget' && event.price > 0 && event.price <= 15);
        return matchesText && matchesCategory && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'cheapest') return a.price - b.price;
        if (sortBy === 'premium') return b.price - a.price;
        if (sortBy === 'seats') return b.seats - a.seats;
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      });
  }, [category, debouncedSearch, events, priceFilter, sortBy]);

  if (loading) return <LoadingState label="Loading events..." />;
  if (error) return <ErrorState message={error} onRetry={() => loadEvents()} />;

  return (
    <>
      <SuccessAlert message={success} onClose={clearMessage} />
      <div className="page-title">
        <p className="eyebrow">Marketplace</p>
        <h1>Events</h1>
        <p className="muted">Search, filter by category/price, sort events, and save favorites.</p>
      </div>

      <div className="toolbar advanced-toolbar">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search event..." />
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select value={priceFilter} onChange={(event) => setPriceFilter(event.target.value)}>
          <option value="All">All prices</option>
          <option value="Free">Free</option>
          <option value="Budget">Budget ≤ $15</option>
          <option value="Paid">Paid</option>
        </select>
        <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
          <option value="featured">Featured first</option>
          <option value="cheapest">Cheapest first</option>
          <option value="premium">Premium first</option>
          <option value="seats">Most seats</option>
        </select>
        <button className="btn" type="button" onClick={() => loadEvents({ shouldFail: true })}>Show error</button>
      </div>

      <div className="mini-summary">
        <span>Found: <b>{filteredEvents.length}</b></span>
        <span>Favorites: <b>{favorites.length}</b></span>
        <span>Categories: <b>{categories.length - 1}</b></span>
      </div>

      {filteredEvents.length ? (
        <div className="cards-grid">
          {filteredEvents.map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      ) : (
        <EmptyState title="No events found" text="Change the search text, category, price or sorting settings." />
      )}

      {isAdmin && (
        <>
          <section className="section-title">
            <h2>Manage events</h2>
            <span className="muted">Admin-only CRUD actions are saved in localStorage.</span>
          </section>
          <div className="timeline">
            {events.slice(0, 4).map((event) => (
              <div key={event.id} className="timeline-row glass-card">
                <b>{event.date}</b>
                <span>{event.time}</span>
                <h3>{event.title}</h3>
                <div className="row-actions">
                  <Link className="btn" to={`/events/${event.id}/edit`}>Edit</Link>
                  <button className="btn danger" type="button" onClick={() => removeEvent(event.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
