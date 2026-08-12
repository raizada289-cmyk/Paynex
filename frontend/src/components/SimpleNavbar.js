import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Menu, X, Shield } from 'lucide-react';
import { useAuth } from '../utils/AuthContext';
import { useToast } from './ToastProvider';
import NotificationBell from './NotificationBell';

const ADMIN_EMAIL = "raizada289@gmail.com";

const SimpleNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { user, logout } = useAuth();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const isAdmin = user?.email === ADMIN_EMAIL;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const menuItems = [
    { label: 'Home', path: '/' },
    { label: 'Deposit', path: '/deposit', protected: true },
    { label: 'Withdraw', path: '/withdraw', protected: true },
    { label: 'Profile', path: '/profile', protected: true }
  ];

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-black/90 border-b border-slate-800/50" data-testid="simple-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to={user ? '/' : '/login'} className="flex items-center gap-3 group" data-testid="navbar-logo">
            <img
              src="/paynex-logo.png"
              alt="Paynex Logo"
              className="h-12 w-12 object-contain transition-transform group-hover:scale-110"
            />
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Paynex
            </h1>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {menuItems.map((item) => {
              if (item.protected && !user) return null;
              if (!user && item.path === '/') return null;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`text-sm font-medium transition-all relative ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  {item.label}
                  {isActive && (
                    <div className="absolute -bottom-6 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500" />
                  )}
                </Link>
              );
            })}

            {user ? (
              <div className="flex items-center gap-4">
                <NotificationBell />
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white transition-all text-sm font-medium hover:shadow-lg hover:shadow-purple-500/30"
                    data-testid="admin-link"
                  >
                    <Shield size={16} />
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-all text-sm font-medium"
                  data-testid="logout-button"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-slate-400 hover:text-white transition-colors text-sm font-medium"
                  data-testid="nav-login"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white transition-all text-sm font-medium hover:shadow-lg hover:shadow-blue-500/30"
                  data-testid="nav-register"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            {user && <NotificationBell />}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="p-2 rounded-lg hover:bg-slate-800 transition-colors"
              data-testid="mobile-menu-button"
            >
              {showMobileMenu ? <X size={24} className="text-white" /> : <Menu size={24} className="text-white" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {showMobileMenu && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-800"
            data-testid="mobile-menu"
          >
            <div className="p-4 space-y-2">
              {menuItems.map((item) => {
                if (item.protected && !user) return null;
                if (!user && item.path === '/') return null;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setShowMobileMenu(false)}
                    className="block px-4 py-3 rounded-lg hover:bg-slate-800 text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                );
              })}
              {user ? (
                <>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setShowMobileMenu(false)}
                      className="block px-4 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white transition-colors flex items-center gap-2"
                    >
                      <Shield size={18} />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout();
                      setShowMobileMenu(false);
                    }}
                    className="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-800 text-white transition-colors flex items-center gap-2"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </>
              ) : (
                <div className="space-y-2 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setShowMobileMenu(false)}
                    className="block px-4 py-3 rounded-lg hover:bg-slate-800 text-white transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setShowMobileMenu(false)}
                    className="block px-4 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white transition-colors text-center"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default SimpleNavbar;
