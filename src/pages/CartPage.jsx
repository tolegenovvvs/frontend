import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/Feedback.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { priceLabel } from '../utils/format.js';

export default function CartPage() {
  useDocumentTitle('Cart');
  const {
    cartItems,
    subtotal,
    discountAmount,
    total,
    promo,
    updateQuantity,
    removeFromCart,
    applyPromoCode,
    removePromoCode
  } = useCart();
  const [promoInput, setPromoInput] = useState('');

  if (!cartItems.length) {
    return <EmptyState title="Cart is empty" text="Add tickets from the events page." />;
  }

  function handlePromoSubmit(event) {
    event.preventDefault();
    if (applyPromoCode(promoInput)) setPromoInput('');
  }

  return (
    <div className="cart-layout">
      <section>
        <div className="page-title">
          <p className="eyebrow">Tickets</p>
          <h1>Cart</h1>
        </div>
        <div className="cart-list">
          {cartItems.map(({ event, qty, seats }) => (
            <article key={event.id} className="cart-row glass-card">
              <div className="event-icon small">{event.icon}</div>
              <div className="cart-info">
                <h3>{event.title}</h3>
                <p className="muted">{event.date} • {event.place}</p>
                {seats?.length ? <p className="seat-note">Seats: {seats.join(', ')}</p> : null}
              </div>
              <b>{priceLabel(event.price)}</b>
              <div className="qty">
                <button type="button" onClick={() => updateQuantity(event.id, -1)} disabled={Boolean(seats?.length)}>-</button>
                <span>{qty}</span>
                <button type="button" onClick={() => updateQuantity(event.id, 1)} disabled={Boolean(seats?.length)}>+</button>
              </div>
              <button className="remove" type="button" onClick={() => removeFromCart(event.id)}>×</button>
            </article>
          ))}
        </div>
      </section>
      <aside className="summary glass-card">
        <h2>Summary</h2>
        <form className="promo-box" onSubmit={handlePromoSubmit}>
          <input value={promoInput} onChange={(event) => setPromoInput(event.target.value)} placeholder="Promo: EVENT10" />
          <button className="btn" type="submit">Apply</button>
        </form>
        {promo && (
          <div className="promo-applied">
            <span>{promo.code} −{promo.discountPercent}%</span>
            <button type="button" onClick={removePromoCode}>Remove</button>
          </div>
        )}
        <div className="summary-total small"><span>Subtotal</span><b>{priceLabel(subtotal)}</b></div>
        <div className="summary-total small"><span>Discount</span><b>-{priceLabel(discountAmount)}</b></div>
        <div className="summary-total"><span>Total</span><b>{priceLabel(total)}</b></div>
        <Link className="btn primary full" to="/payment">Checkout</Link>
      </aside>
    </div>
  );
}
