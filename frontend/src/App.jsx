import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ToastProvider } from './context/ToastContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import PageTransition from './components/PageTransition';

// Passenger pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PassengerDashboard from './pages/PassengerDashboard';
import TrainSearchPage from './pages/TrainSearchPage';
import LiveTrackingPage from './pages/LiveTrackingPage';
import NotificationsPage from './pages/NotificationsPage';
import UserProfilePage from './pages/UserProfilePage';

// Admin pages
import AdminDashboard from './pages/AdminDashboard';
import AdminTrainManagement from './pages/AdminTrainManagement';
import AdminScheduleManagement from './pages/AdminScheduleManagement';
import AdminNetworkPage from './pages/AdminNetworkPage';
import AdminMonitoringPage from './pages/AdminMonitoringPage';
import AdminReportsPage from './pages/AdminReportsPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <ToastProvider>
            <div className="flex min-h-screen flex-col bg-[#F5F7FB] text-slate-800">
              <Navbar />
              <main className="flex-1">
                <PageTransition>
                  <Routes>
                    {/* Public & passenger routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/search" element={<TrainSearchPage />} />
                    <Route path="/tracking/:trainNumber" element={<LiveTrackingPage />} />
                    <Route path="/notifications" element={<NotificationsPage />} />

                    {/* Protected passenger routes */}
                    <Route
                      path="/dashboard"
                      element={
                        <ProtectedRoute>
                          <PassengerDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <UserProfilePage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Protected admin workspace */}
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute requireAdmin>
                          <AdminLayout>
                            <Outlet />
                          </AdminLayout>
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<Navigate to="/admin/dashboard" replace />} />
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="trains" element={<AdminTrainManagement />} />
                      <Route path="schedules" element={<AdminScheduleManagement />} />
                      <Route path="network" element={<AdminNetworkPage />} />
                      <Route path="monitoring" element={<AdminMonitoringPage />} />
                      <Route path="reports" element={<AdminReportsPage />} />
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </PageTransition>
              </main>
              <Footer />
            </div>
          </ToastProvider>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
