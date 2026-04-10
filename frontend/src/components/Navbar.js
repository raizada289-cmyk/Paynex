import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { getUser, clearUser } from '../utils/storage';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();
  const isDashboard = location.pathname.includes('dashboard') || 
                       location.pathname.includes('deposit') || 
                       location.pathname.includes('withdraw') || 
                       location.pathname.includes('profile');

  const handleLogout = () => {
    clearUser();
    navigate('/login');
  };

  return (
    <nav className="backdrop-blur-xl bg-slate-950/60 border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to={user ? '/dashboard' : '/'} className="flex items-center" data-testid="navbar-logo">
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Paynex
            </h1>
          </Link>

          {/* Navigation */}
          <div className="flex items-center gap-6">
            {user ? (
              <>
                {!isDashboard && (
                  <Link
                    to="/dashboard"
                    data-testid="nav-dashboard"
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    Dashboard
                  </Link>
                )}
                <span className="text-slate-400 text-sm" data-testid="nav-user-email">{user.email}</span>
                <button
                  onClick={handleLogout}
                  data-testid="nav-logout-button"
                  className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  data-testid="nav-login"
                  className="text-slate-300 hover:text-white transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  data-testid="nav-register"
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;