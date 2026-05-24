# Eventify

Eventify is a React single-page application for browsing events, viewing details, creating events, adding tickets to a cart, and completing a demo checkout.

## Tech stack

- React + Vite
- React Router v6
- Context API
- Custom hooks
- Mock API service
- localStorage persistence
- PropTypes
- Responsive CSS

## New unusual features added

1. **QR ticket after payment** — checkout creates a digital ticket with a generated QR-style code.
2. **Favorite events** — users can save events with the heart button; favorites are persisted in localStorage.
3. **Toast notifications** — cart, favorites, and ticket actions show user-friendly notifications.
4. **Dark / light theme toggle** — theme is persisted after page reload.
5. **Recommended events** — the event detail page recommends similar events by category.
6. **Countdown timer** — event detail page shows live countdown with useEffect cleanup.
7. **Advanced filters** — category, price filter, sorting, debounced search, and useMemo optimization.

## Features

- Authentication simulation with login/logout and localStorage
- Protected routes for dashboard, event creation, edit, and checkout
- Nested dashboard routes
- Dynamic event detail route: `/events/:id`
- Event list with search, category filter, price filter, and sorting
- Full CRUD-style event operations: read, create, update through `/events/:id/edit`, and delete
- Cart with quantity management
- Digital QR tickets in `/dashboard/orders`
- Favorite events in dashboard profile
- Loading, error, empty, success, and toast states
- Form validation with user-friendly messages
- Theme persistence
- 404 page

## Project structure

```txt
src/
  components/
  context/
  data/
  hooks/
  pages/
  pages/dashboard/
  routes/
  services/
  utils/
```

## Routes

- `/`
- `/events`
- `/events/:id`
- `/add-event`
- `/events/:id/edit`
- `/cart`
- `/payment`
- `/auth`
- `/gallery`
- `/schedule`
- `/pricing`
- `/dashboard/profile`
- `/dashboard/orders`
- `*` custom 404 page

## Setup

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The production build was tested successfully with Vite.

## Defense notes

- Context API is used because the app has clear global state domains: auth, events, cart, favorites, and toast notifications.
- API logic is isolated in `src/services/eventService.js`.
- Persistence logic is isolated in `useLocalStorage` and used for auth, cart, events, orders, favorites, and theme.
- Search and filtering use `useMemo` and `useDebounce`.
- Countdown uses `useEffect` with `setInterval` and cleanup through `clearInterval`.
- Data loading uses `useEffect` with `AbortController` cleanup.
- Error handling can be shown with the **Show error** button on the Events page.
- QR tickets can be demonstrated by logging in, adding a ticket to cart, completing checkout, and opening `/dashboard/orders`.


## Extra endterm features added

- Role-based access control: Buyer and Admin accounts.
- Admin analytics dashboard with total events, orders, tickets sold and revenue.
- Seat selection on the event detail page with selected/taken states.
- Reviews and star ratings for each event, stored in localStorage.
- Promo codes in cart: `EVENT10`, `STUDENT15`, `SESSION20`.
- Downloadable PDF ticket generated in the browser after checkout.

## Second unusual feature pack

- **Eventify Assistant** at `/assistant` recommends events by interest and budget using current data.
- **Loyalty points** are earned after every paid order and shown in the user profile.
- **Ticket transfer** in `/dashboard/orders` lets a user transfer a ticket owner email to a friend.
- **Almost sold out animation** appears on event cards and event detail pages when only a few seats are left.
