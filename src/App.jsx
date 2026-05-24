import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import EventDetailPage from './pages/EventDetailPage.jsx';
import AddEventPage from './pages/AddEventPage.jsx';
import EditEventPage from './pages/EditEventPage.jsx';
import CartPage from './pages/CartPage.jsx';
import PaymentPage from './pages/PaymentPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import SchedulePage from './pages/SchedulePage.jsx';
import PricingPage from './pages/PricingPage.jsx';
import EventAssistantPage from './pages/EventAssistantPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import DashboardLayout from './pages/dashboard/DashboardLayout.jsx';
import ProfilePage from './pages/dashboard/ProfilePage.jsx';
import OrdersPage from './pages/dashboard/OrdersPage.jsx';
import AdminAnalyticsPage from './pages/dashboard/AdminAnalyticsPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/assistant" element={<EventAssistantPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/add-event" element={<AddEventPage />} />
          <Route path="/events/:id/edit" element={<EditEventPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Navigate to="profile" replace />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="admin" element={<AdminAnalyticsPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
