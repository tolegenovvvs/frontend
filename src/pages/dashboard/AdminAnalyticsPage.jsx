import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useEvents } from '../../context/EventContext.jsx';
import { priceLabel } from '../../utils/format.js';

export default function AdminAnalyticsPage() {
  const { events } = useEvents();
  const { orders } = useCart();

  const analytics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const soldTickets = orders.reduce((sum, order) => sum + order.tickets.reduce((ticketSum, ticket) => ticketSum + ticket.qty, 0), 0);
    const categoryMap = events.reduce((map, event) => ({ ...map, [event.category]: (map[event.category] || 0) + 1 }), {});
    const popularCategory = Object.entries(categoryMap).sort((a, b) => b[1] - a[1])[0]?.[0] || 'No data';
    const mostOrderedEvent = orders
      .flatMap((order) => order.tickets)
      .reduce((map, ticket) => ({ ...map, [ticket.title]: (map[ticket.title] || 0) + ticket.qty }), {});
    const topEvent = Object.entries(mostOrderedEvent).sort((a, b) => b[1] - a[1])[0]?.[0] || 'No orders yet';

    return { totalRevenue, soldTickets, popularCategory, topEvent };
  }, [events, orders]);

  return (
    <div className="admin-page">
      <div className="glass-card">
        <p className="eyebrow">Admin analytics</p>
        <h1>Event dashboard</h1>
        <p className="muted">Only admin users can access this route. Data is calculated from localStorage orders and events.</p>
      </div>

      <div className="analytics-grid">
        <div className="stat"><b>{events.length}</b><span>Total events</span></div>
        <div className="stat"><b>{orders.length}</b><span>Total orders</span></div>
        <div className="stat"><b>{analytics.soldTickets}</b><span>Tickets sold</span></div>
        <div className="stat"><b>{priceLabel(analytics.totalRevenue)}</b><span>Total revenue</span></div>
      </div>

      <div className="glass-card admin-insights">
        <h2>Insights</h2>
        <p><b>Most common category:</b> {analytics.popularCategory}</p>
        <p><b>Most ordered event:</b> {analytics.topEvent}</p>
        <div className="hero-actions">
          <Link className="btn primary" to="/add-event">Create new event</Link>
          <Link className="btn" to="/events">Manage events</Link>
        </div>
      </div>
    </div>
  );
}
