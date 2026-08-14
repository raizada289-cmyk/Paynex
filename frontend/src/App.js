import React from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SimpleNavbar from './components/SimpleNavbar';
import IndependenceDayIntro from './components/IndependenceDayIntro';
import ScrollToTop from './components/ScrollToTop';
import Footer from './components/Footer';
import DraggableChat from './components/DraggableChat';
import NotificationBanner from './components/NotificationBanner';
import MobileBottomNav from './components/MobileBottomNav';
import { ToastProvider } from './components/ToastProvider';
import { AuthProvider, useAuth } from './utils/AuthContext';
import { NotificationProvider } from './utils/NotificationContext';
import ImprovedHomepage from './pages/ImprovedHomepage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import RedesignedDeposit from './pages/RedesignedDeposit';
import ImprovedWithdraw from './pages/ImprovedWithdraw';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';

const ADMIN_EMAIL = process.env.REACT_APP_ADMIN_EMAIL;

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const GuestRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : children;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.email !== ADMIN_EMAIL) return <Navigate to="/" replace />;
  return children;
};

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <SimpleNavbar />
      <Routes>
        <Route path="/" element={<ProtectedRoute><ImprovedHomepage /></ProtectedRoute>} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
        <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
        <Route path="/deposit" element={<ProtectedRoute><RedesignedDeposit /></ProtectedRoute>} />
        <Route path="/withdraw" element={<ProtectedRoute><ImprovedWithdraw /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
      <NotificationBanner />
      <DraggableChat />
      <MobileBottomNav />
    </>
  );
}

function App() {
  return (
    <div className="App">
      <IndependenceDayIntro />
      <BrowserRouter>
        <AuthProvider>
          <NotificationProvider>
            <ToastProvider>
              <AppRoutes />
            </ToastProvider>
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
