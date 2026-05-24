import { useState } from 'react';
import TicketQRCode from '../../components/TicketQRCode.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { priceLabel } from '../../utils/format.js';
import { downloadTicketPdf } from '../../utils/ticketPdf.js';

export default function OrdersPage() {
  const { cartItems, orders, total, transferTicket } = useCart();
  const [transferEmails, setTransferEmails] = useState({});

  function handleTransfer(orderId, ticketId) {
    const key = `${orderId}-${ticketId}`;
    const success = transferTicket(orderId, ticketId, transferEmails[key] || '');
    if (success) setTransferEmails((items) => ({ ...items, [key]: '' }));
  }

  return (
    <div className="orders-page">
      <div className="glass-card">
        <h1>Orders & QR Tickets</h1>
        <p className="muted">Completed orders are stored in localStorage. You can download PDF tickets or transfer a ticket to a friend.</p>
      </div>

      {orders.length ? (
        <div className="ticket-list">
          {orders.map((order) => (
            <article key={order.id} className="ticket-card glass-card">
              <TicketQRCode value={order.id} />
              <div className="ticket-content">
                <p className="eyebrow">Digital Ticket</p>
                <h2>{order.id}</h2>
                <p className="muted">Created: {new Date(order.createdAt).toLocaleString()}</p>
                <p><b>Customer:</b> {order.customerName}</p>
                {order.loyaltyPoints ? <p><b>Loyalty earned:</b> +{order.loyaltyPoints} points</p> : null}
                {order.tickets.map((ticket) => {
                  const key = `${order.id}-${ticket.id}`;
                  return (
                    <div key={ticket.id} className="ticket-row transfer-ticket-row">
                      <span>{ticket.icon}</span>
                      <div>
                        <b>{ticket.title}</b>
                        <p className="muted">{ticket.date} • {ticket.time} • {ticket.place} × {ticket.qty}</p>
                        {ticket.seats?.length ? <p className="seat-note">Seats: {ticket.seats.join(', ')}</p> : null}
                        <p className="muted"><b>Owner:</b> {ticket.ownerEmail || order.customerEmail || 'Current user'}</p>
                        {ticket.transferredAt && <p className="transfer-note">Transferred: {new Date(ticket.transferredAt).toLocaleString()}</p>}
                        <div className="transfer-form">
                          <input
                            value={transferEmails[key] || ''}
                            onChange={(event) => setTransferEmails((items) => ({ ...items, [key]: event.target.value }))}
                            placeholder="Friend email"
                          />
                          <button className="btn" type="button" onClick={() => handleTransfer(order.id, ticket.id)}>Transfer</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {order.promoCode && <p><b>Promo:</b> {order.promoCode} saved {priceLabel(order.discountAmount)}</p>}
                <h3>Total: {priceLabel(order.total)}</h3>
                <button className="btn primary" type="button" onClick={() => downloadTicketPdf(order)}>Download PDF ticket</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="glass-card">
          <p className="muted">No completed orders yet.</p>
          {cartItems.length ? (
            <p>Current cart: {cartItems.length} event type(s), total {priceLabel(total)}.</p>
          ) : (
            <p>Add tickets to cart and complete checkout to see QR tickets here.</p>
          )}
        </div>
      )}
    </div>
  );
}
