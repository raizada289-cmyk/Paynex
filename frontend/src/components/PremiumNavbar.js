import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Wallet, LogOut, ChevronDown, TrendingUp, TrendingDown, Menu, X } from 'lucide-react';
import { getUser, clearUser, getBalance, getDeposits, getWithdrawals } from '../utils/storage';
import { useToast } from './ToastProvider';

const PremiumNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const user = getUser();
  const balance = getBalance();
  
  const [showAssetsDropdown, setShowAssetsDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  
  const assetsRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    // Load recent transactions for notifications
    const deposits = getDeposits().slice(0, 5);
    const withdrawals = getWithdrawals().slice(0, 5);
    const combined = [...deposits.map(d => ({ ...d, type: 'deposit' })), ...withdrawals.map(w => ({ ...w, type: 'withdrawal' }))]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 5);
    setNotifications(combined);
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (assetsRef.current && !assetsRef.current.contains(event.target)) {
        setShowAssetsDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    clearUser();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const menuItems = [
    { label: 'Home', path: '/' },
    { label: 'Deposit', path: '/deposit', protected: true },
    { label: 'Withdraw', path: '/withdraw', protected: true },
    { label: 'Profile', path: '/profile', protected: true }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'text-green-400';
      case 'Processing': return 'text-blue-400';
      case 'Pending': return 'text-yellow-400';
      default: return 'text-slate-400';
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-black/80 border-b border-slate-800/50" data-testid="premium-navbar">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group" data-testid="navbar-logo">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all">
              <span className="text-white font-bold text-xl">P</span>
            </div>
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Paynex
            </h1>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            {menuItems.map((item) => {
              if (item.protected && !user) return null;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`text-sm font-medium transition-colors relative group ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  {item.label}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute -bottom-5 left-0 right-0 h-0.5 bg-blue-500"
                    />
                  )}
                </Link>
              );
            })}

            {/* Assets Dropdown */}
            {user && (
              <div className="relative" ref={assetsRef}>
                <button
                  onClick={() => setShowAssetsDropdown(!showAssetsDropdown)}
                  className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
                  data-testid="assets-dropdown-button"
                >
                  <Wallet size={18} />
                  Assets
                  <ChevronDown size={16} className={`transition-transform ${showAssetsDropdown ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {showAssetsDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-80 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-xl shadow-2xl overflow-hidden"
                      data-testid="assets-dropdown"
                    >
                      <div className="p-4 border-b border-slate-800">
                        <p className="text-slate-400 text-xs mb-1">Total Balance</p>
                        <p className="text-white text-3xl font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          ₹{balance.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="p-2">
                        <button
                          onClick={() => {
                            navigate('/deposit');
                            setShowAssetsDropdown(false);
                          }}
                          className="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-800 text-white transition-colors flex items-center gap-3"
                          data-testid="assets-deposit-button"
                        >
                          <TrendingDown className="text-green-500" size={20} />
                          Deposit
                        </button>
                        <button
                          onClick={() => {
                            navigate('/withdraw');
                            setShowAssetsDropdown(false);
                          }}
                          className="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-800 text-white transition-colors flex items-center gap-3"
                          data-testid="assets-withdraw-button"
                        >
                          <TrendingUp className="text-blue-500" size={20} />
                          Withdraw
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {/* Notifications */}
                <div className="relative hidden md:block" ref={notifRef}>
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2 rounded-lg hover:bg-slate-800 transition-colors"
                    data-testid="notification-button"
                  >
                    <Bell size={20} className="text-slate-400" />
                    {notifications.length > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full" />
                    )}
                  </button>

                  <AnimatePresence>
                    {showNotifications && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-96 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-xl shadow-2xl overflow-hidden"
                        data-testid="notifications-dropdown"
                      >
                        <div className="p-4 border-b border-slate-800">
                          <h3 className="text-white font-semibold">Notifications</h3>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <p className="text-slate-400 text-center py-8 text-sm">No notifications</p>
                          ) : (
                            notifications.map((notif, idx) => (
                              <div key={idx} className="p-4 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                                <div className="flex justify-between items-start mb-1">
                                  <p className="text-white text-sm font-medium">
                                    {notif.type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                                  </p>
                                  <span className={`text-xs ${getStatusColor(notif.status)}`}>
                                    {notif.status}
                                  </span>
                                </div>
                                <p className="text-slate-400 text-sm">
                                  {notif.type === 'deposit' 
                                    ? `${notif.amount} USDT`
                                    : `₹${notif.amount.toLocaleString('en-IN')}`
                                  }
                                </p>
                                <p className="text-slate-500 text-xs mt-1">{formatTime(notif.timestamp)}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  onClick={handleLogout}
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors text-sm"
                  data-testid="logout-button"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden md:block text-slate-400 hover:text-white transition-colors text-sm font-medium"
                  data-testid="nav-login"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="hidden md:block px-6 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-all text-sm font-medium"
                  data-testid="nav-register"
                >
                  Register
                </Link>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-800 transition-colors"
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
                    className="block px-4 py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors text-center"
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

export default PremiumNavbar;