import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import BookingPage from './pages/BookingPage';
import CustomerDashboardPage from './pages/CustomerDashboardPage';
import CustomerProfilePage from './pages/CustomerProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import CustomerLoginPage from './pages/CustomerLoginPage';
import AdminLoginPage from './pages/AdminLoginPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Pages */}
              <Route path="/" element={<HomePage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/book" element={<BookingPage />} />

              {/* Separate Role Login Portals */}
              <Route path="/customer/login" element={<CustomerLoginPage initialMode="login" />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/register" element={<CustomerLoginPage initialMode="register" />} />
              <Route path="/forgot-password" element={<CustomerLoginPage initialMode="forgot" />} />
              <Route path="/login" element={<Navigate to="/customer/login" replace />} />

              {/* Protected Customer Routes */}
              <Route
                path="/customer/dashboard"
                element={
                  <ProtectedRoute allowedRole="CUSTOMER">
                    <CustomerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/profile"
                element={
                  <ProtectedRoute allowedRole="CUSTOMER">
                    <CustomerProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute allowedRole="CUSTOMER">
                    <CustomerDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Admin Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRole="ADMIN">
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRole="ADMIN">
                    <Navigate to="/admin/dashboard" replace />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
