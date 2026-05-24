import { useState } from 'react';
import { Link } from 'react-router-dom';
import TicketQRCode from '../components/TicketQRCode.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { downloadTicketPdf } from '../utils/ticketPdf.js';
import { priceLabel } from '../utils/format.js';

export default function PaymentPage() {
  useDocumentTitle('Payment');
  const { user, addLoyaltyPoints } = useAuth();
  const { cartItems, subtotal, discountAmount, total, promo, clearCart, createOrder } = useCart();
  const [paidOrder, setPaidOrder] = useState(null);
  const [error, setError] = useState('');

  if (paidOrder) {
    return (
      <div className="success glass-card">
        <div className="success-icon">✓</div>
        <h1>Payment complete</h1>
        <p className="muted">Your digital ticket was created and saved in dashboard orders.</p>
        <div className="ticket-preview">
          <TicketQRCode value={paidOrder.id} />
          <div>
            <p className="eyebrow">Digital Ticket</p>
            <h2>{paidOrder.id}</h2>
            <p>Total: {priceLabel(paidOrder.total)}</p>
            <p>Loyalty earned: +{paidOrder.loyaltyPoints} points</p>
            {paidOrder.promoCode && <p>Promo: {paidOrder.promoCode}</p>}
          </div>
        </div>
        <div className="hero-actions centered-actions">
          <button className="btn primary" type="button" onClick={() => downloadTicketPdf(paidOrder)}>Download PDF ticket</button>
          <Link to="/dashboard/orders" className="btn primary">View my tickets</Link>
          <Link to="/events" className="btn">Back to events</Link>
        </div>
      </div>
    );
  }

  if (!cartItems.length) {
    return <div className="empty big"><h1>No tickets selected</h1><Link to="/events" className="btn primary">Choose events</Link></div>;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const cardNumber = data.cardNumber.replaceAll(' ', '');

    if (data.cardName.trim().length < 2) {
      setError('Enter the card holder name.');
      return;
    }

    if (!/^\d{12,19}$/.test(cardNumber)) {
      setError('Enter a valid demo card number.');
      return;
    }

    if (!/^\d{2}\/\d{2}$/.test(data.date.trim())) {
      setError('Enter expiration date in MM/YY format.');
      return;
    }

    if (!/^\d{3,4}$/.test(data.cvv.trim())) {
      setError('Enter a valid CVV.');
      return;
    }

    const order = createOrder(user.name, user.email);
    addLoyaltyPoints(order.loyaltyPoints);
    clearCart();
    setPaidOrder(order);
  }

  return (
    <>
      <div className="page-title">
        <p className="eyebrow">Checkout</p>
        <h1>Payment</h1>
        <p className="muted">After payment, a digital QR ticket and PDF ticket will be generated automatically.</p>
      </div>
      <form className="form-card glass-card" onSubmit={handleSubmit} noValidate>
        <div className="order-line"><span>Subtotal</span><b>{priceLabel(subtotal)}</b></div>
        <div className="order-line"><span>Discount {promo?.code ? `(${promo.code})` : ''}</span><b>-{priceLabel(discountAmount)}</b></div>
        <div className="order-line"><span>Total amount</span><b>{priceLabel(total)}</b></div>
        {error && <p className="field-error">{error}</p>}
        <input name="cardName" placeholder="Card holder name" defaultValue={user.name} />
        <input name="cardNumber" placeholder="4242 4242 4242 4242" />
        <div className="form-row">
          <input name="date" placeholder="MM/YY" />
          <input name="cvv" placeholder="CVV" />
        </div>
        <button className="btn primary full" type="submit">Pay and create QR ticket</button>
      </form>
    </>
  );
}
