import React from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SimpleNavbar from './components/SimpleNavbar';
import Footer from './components/Footer';
import DraggableChat from './components/DraggableChat';
import MobileBottomNav from './components/MobileBottomNav';
import { ToastProvider } from './components/ToastProvider';
import ImprovedHomepage from './pages/ImprovedHomepage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import RedesignedDeposit from './pages/RedesignedDeposit';
import ImprovedWithdraw from './pages/ImprovedWithdraw';
import Profile from './pages/Profile';
import { getUser } from './utils/storage';

const ProtectedRoute = ({ children }) => {
  const user = getUser();
  return user ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <ToastProvider>
          <SimpleNavbar />
          <Routes>
            <Route path="/" element={<ImprovedHomepage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/deposit"
              element={
                <ProtectedRoute>
                  <RedesignedDeposit />
                </ProtectedRoute>
              }
            />
            <Route
              path="/withdraw"
              element={
                <ProtectedRoute>
                  <ImprovedWithdraw />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
          </Routes>
          <Footer />
          <DraggableChat />
          <MobileBottomNav />
        </ToastProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;