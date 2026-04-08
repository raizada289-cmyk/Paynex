import React from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import SimpleNavbar from './components/SimpleNavbar';
import Footer from './components/Footer';
import DraggableChat from './components/DraggableChat';
import MobileBottomNav from './components/MobileBottomNav';
import FluidCursor from './components/FluidCursor';
import { ToastProvider } from './components/ToastProvider';
import { AuthProvider, useAuth } from './utils/AuthContext';
import ImprovedHomepage from './pages/ImprovedHomepage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import RedesignedDeposit from './pages/RedesignedDeposit';
import ImprovedWithdraw from './pages/ImprovedWithdraw';
import Profile from './pages/Profile';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const GuestRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : children;
};

const CURSOR_PAGES = new Set(['/', '/deposit', '/withdraw', '/login', '/register', '/forgot-password']);

function CursorLayer() {
  const { pathname } = useLocation();
  if (!CURSOR_PAGES.has(pathname)) return null;
  return <FluidCursor />;
}

function AppRoutes() {
  return (
    <>
      <CursorLayer />
      <SimpleNavbar />
      <Routes>
        <Route path="/" element={<ProtectedRoute><ImprovedHomepage /></ProtectedRoute>} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
        <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
        <Route path="/deposit" element={<ProtectedRoute><RedesignedDeposit /></ProtectedRoute>} />
        <Route path="/withdraw" element={<ProtectedRoute><ImprovedWithdraw /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
      <DraggableChat />
      <MobileBottomNav />
    </>
  );
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
