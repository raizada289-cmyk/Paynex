import React from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SimpleNavbar from './components/SimpleNavbar';
import Footer from './components/Footer';
import DraggableChat from './components/DraggableChat';
import MobileBottomNav from './components/MobileBottomNav';
import { ToastProvider } from './components/ToastProvider';
import SimpleHomepage from './pages/SimpleHomepage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdvancedDeposit from './pages/AdvancedDeposit';
import Withdraw from './pages/Withdraw';
import Profile from './pages/Profile';
import { getUser } from './utils/storage';

const ProtectedRoute = ({ children }) => {
  const user = getUser();
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <ToastProvider>
          <SimpleNavbar />
          <Routes>
            <Route path="/" element={<SimpleHomepage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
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
                  <AdvancedDeposit />
                </ProtectedRoute>
              }
            />
            <Route
              path="/withdraw"
              element={
                <ProtectedRoute>
                  <Withdraw />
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