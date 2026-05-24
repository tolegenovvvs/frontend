import PropTypes from 'prop-types';
import { createContext, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useEvents } from './EventContext.jsx';
import { useToast } from './ToastContext.jsx';

const CartContext = createContext(null);
const PROMO_CODES = {
  EVENT10: 10,
  STUDENT15: 15,
  SESSION20: 20
};

function uniqueSeats(seats = []) {
  return [...new Set(seats)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage('eventify-cart', []);
  const [orders, setOrders] = useLocalStorage('eventify-orders', []);
  const [promo, setPromo, clearPromo] = useLocalStorage('eventify-promo', null);
  const { events } = useEvents();
  const { showToast } = useToast();

  function addToCart(eventId, selectedSeats = []) {
    const event = events.find((item) => String(item.id) === String(eventId));
    const normalizedSeats = uniqueSeats(selectedSeats);

    setCart((items) => {
      const existingItem = items.find((item) => String(item.id) === String(eventId));

      if (existingItem) {
        const mergedSeats = uniqueSeats([...(existingItem.seats || []), ...normalizedSeats]);
        const nextQty = normalizedSeats.length ? Math.max(existingItem.qty, mergedSeats.length) : existingItem.qty + 1;
        return items.map((item) => (
          String(item.id) === String(eventId) ? { ...item, qty: nextQty, seats: mergedSeats } : item
        ));
      }

      return [...items, { id: Number(eventId), qty: normalizedSeats.length || 1, seats: normalizedSeats }];
    });

    showToast(event ? `${event.title} added to cart` : 'Ticket added to cart');
  }

  function updateQuantity(eventId, delta) {
    setCart((items) => items
      .map((item) => {
        if (String(item.id) !== String(eventId)) return item;
        if (item.seats?.length) return item;
        return { ...item, qty: item.qty + delta };
      })
      .filter((item) => item.qty > 0));
  }

  function removeFromCart(eventId) {
    setCart((items) => items.filter((item) => String(item.id) !== String(eventId)));
    showToast('Removed from cart');
  }

  function clearCart() {
    setCart([]);
    clearPromo();
  }

  function applyPromoCode(code) {
    const normalizedCode = code.trim().toUpperCase();
    const discountPercent = PROMO_CODES[normalizedCode];

    if (!discountPercent) {
      showToast('Invalid promo code', 'error');
      return false;
    }

    setPromo({ code: normalizedCode, discountPercent });
    showToast(`${normalizedCode} promo applied: -${discountPercent}%`);
    return true;
  }

  function removePromoCode() {
    clearPromo();
    showToast('Promo code removed');
  }

  function transferTicket(orderId, ticketId, friendEmail) {
    const email = friendEmail.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Enter a valid friend email', 'error');
      return false;
    }

    let transferred = false;
    setOrders((items) => items.map((order) => {
      if (String(order.id) !== String(orderId)) return order;

      return {
        ...order,
        tickets: order.tickets.map((ticket) => {
          if (String(ticket.id) !== String(ticketId)) return ticket;
          transferred = true;
          return { ...ticket, ownerEmail: email, transferredAt: new Date().toISOString() };
        })
      };
    }));

    if (transferred) showToast(`Ticket transferred to ${email}`);
    return transferred;
  }

  function createOrder(customerName, customerEmail) {
    const loyaltyPoints = Math.max(10, Math.round(total));
    const order = {
      id: `EVT-${Date.now()}`,
      createdAt: new Date().toISOString(),
      customerName,
      customerEmail,
      loyaltyPoints,
      subtotal,
      discountAmount,
      promoCode: promo?.code || '',
      total,
      tickets: cartItems.map(({ event, qty, seats }) => ({
        id: `${event.id}-${Date.now()}`,
        eventId: event.id,
        title: event.title,
        date: event.date,
        time: event.time,
        place: event.place,
        price: event.price,
        qty,
        seats: seats || [],
        icon: event.icon,
        ownerEmail: customerEmail,
        transferredAt: ''
      }))
    };

    setOrders((items) => [order, ...items]);
    showToast('Digital QR ticket created');
    return order;
  }

  const cartItems = useMemo(() => cart
    .map((item) => ({ ...item, event: events.find((event) => String(event.id) === String(item.id)) }))
    .filter((item) => item.event), [cart, events]);

  const subtotal = useMemo(() => cartItems.reduce((sum, item) => sum + item.event.price * item.qty, 0), [cartItems]);
  const discountAmount = useMemo(() => Math.round((subtotal * (promo?.discountPercent || 0)) / 100), [promo, subtotal]);
  const total = useMemo(() => Math.max(subtotal - discountAmount, 0), [discountAmount, subtotal]);
  const count = useMemo(() => cartItems.reduce((sum, item) => sum + item.qty, 0), [cartItems]);

  const value = useMemo(() => ({
    cart,
    orders,
    cartItems,
    count,
    subtotal,
    discountAmount,
    total,
    promo,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    createOrder,
    applyPromoCode,
    removePromoCode,
    transferTicket
  }), [cart, cartItems, count, discountAmount, orders, promo, subtotal, total]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

CartProvider.propTypes = {
  children: PropTypes.node.isRequired
};

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}
