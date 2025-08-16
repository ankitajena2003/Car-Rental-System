import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ToastProvider from './components/ToastProvider';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import AOS from 'aos';
import 'aos/dist/aos.css';

// Debug environment in development
if (import.meta.env.DEV) {
  import('./utils/debugEnv.js');
}

AOS.init();

// Context
import { AuthProvider } from './context/AuthContext';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import BackToTopButton from './components/BackToTopButton';

// Pages - Public
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import BookingSuccess from './pages/BookingSuccess';
import Contact from './pages/Contact';
import AboutUs from './pages/AboutUs';

// Pages - User
import Cars from './pages/Cars';
import Bookings from './pages/Bookings';
import MyBookings from './pages/MyBookings';
import UserDashboard from './pages/UserDashboard';
import ProfileSettings from './pages/ProfileSettings';

// Pages - Admin
import ComprehensiveAdminDashboard from './pages/ComprehensiveAdminDashboard';
import AdminCars from './pages/AdminCars';
import AdminAnalytics from './pages/AdminAnalytics';
import AdminSettings from './pages/AdminSettings';
import CarForm from './pages/CarForm';
import AdminBookings from './pages/AdminBookings';
import AdminUsers from './pages/AdminUsers';
import AdminNotifications from './pages/AdminNotifications';

const AppRoutes = () => {
  const location = useLocation();

  // Improved: detect if current path starts with "/admin"
  const hideNavbar = /^\/admin/.test(location.pathname);

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/booking-success" element={<BookingSuccess />} />

        {/* User Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="user">
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile-settings"
          element={
            <ProtectedRoute role="user">
              <ProfileSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cars"
          element={
            <ProtectedRoute role="user">
              <Cars />
            </ProtectedRoute>
          }
        />
        <Route
          path="/book/:id"
          element={
            <ProtectedRoute role="user">
              <Bookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute role="user">
              <MyBookings />
            </ProtectedRoute>
          }
        />

        {/* Admin Protected Routes */}
        {/* <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute role="admin">
              <ComprehensiveAdminDashboard />
            </ProtectedRoute>
          }
        /> */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <ComprehensiveAdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/cars"
          element={
            <ProtectedRoute role="admin">
              <AdminCars />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/cars/new"
          element={
            <ProtectedRoute role="admin">
              <CarForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/cars/edit/:id"
          element={
            <ProtectedRoute role="admin">
              <CarForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute role="admin">
              <AdminBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute role="admin">
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute role="admin">
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute role="admin">
              <AdminSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/notifications"
          element={
            <ProtectedRoute role="admin">
              <AdminNotifications />
            </ProtectedRoute>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!hideNavbar && <BackToTopButton />}
    </>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <AppRoutes />
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;
