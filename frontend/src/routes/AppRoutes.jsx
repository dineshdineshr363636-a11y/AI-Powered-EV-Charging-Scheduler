import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { MainLayout } from '../layouts/MainLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminRoute } from './AdminRoute';

// Public pages
import { LandingPage } from '../pages/public/LandingPage';
import { Login } from '../pages/public/Login';
import { Register } from '../pages/public/Register';
import { ForgotPassword } from '../pages/public/ForgotPassword';
import { ResetPassword } from '../pages/public/ResetPassword';

// User pages
import { FindStations } from '../pages/user/FindStations';
import { StationDetails } from '../pages/user/StationDetails';
import { SlotBooking } from '../pages/user/SlotBooking';
import { UserDashboard } from '../pages/user/UserDashboard';
import { BookingHistory } from '../pages/user/BookingHistory';
import { BookingDetails } from '../pages/user/BookingDetails';
import { Profile } from '../pages/user/Profile';
import { Notifications } from '../pages/user/Notifications';
import { AIRecommendations } from '../pages/user/AIRecommendations';
import { UserAnalytics } from '../pages/user/UserAnalytics';

// Admin pages
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { ManageStations } from '../pages/admin/ManageStations';
import { ManagePorts } from '../pages/admin/ManagePorts';
import { ManageUsers } from '../pages/admin/ManageUsers';
import { ManageBookings } from '../pages/admin/ManageBookings';
import { AdminPayments } from '../pages/admin/AdminPayments';
import { AdminAIAnalytics } from '../pages/admin/AdminAIAnalytics';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public and User routes wrapped by MainLayout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/stations" element={<FindStations />} />
        <Route path="/stations/:id" element={<StationDetails />} />
        <Route path="/ai-recommendations" element={<AIRecommendations />} />

        {/* Authenticated User Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/stations/:id/book" element={<SlotBooking />} />
          <Route path="/bookings" element={<BookingHistory />} />
          <Route path="/bookings/:id" element={<BookingDetails />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/analytics" element={<UserAnalytics />} />
        </Route>
      </Route>

      {/* Admin Panel wrapped by AdminLayout */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/stations" element={<ManageStations />} />
          <Route path="/admin/ports" element={<ManagePorts />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/bookings" element={<ManageBookings />} />
          <Route path="/admin/payments" element={<AdminPayments />} />
          <Route path="/admin/ai-analytics" element={<AdminAIAnalytics />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
