import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, ArrowDownToLine, ArrowUpFromLine, User } from 'lucide-react';
import { useAuth } from '../utils/AuthContext';

const MobileBottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  if (!user) return null;

  const navItems = [
    { icon: Home, label: 'Home', path: '/', testId: 'mobile-nav-home' },
    { icon: ArrowDownToLine, label: 'Deposit', path: '/deposit', testId: 'mobile-nav-deposit' },
    { icon: ArrowUpFromLine, label: 'Withdraw', path: '/withdraw', testId: 'mobile-nav-withdraw' },
    { icon: User, label: 'Profile', path: '/profile', testId: 'mobile-nav-profile' }
  ];

  return (
    <div
      className="md:hidden fixed bottom-0 left-0 right-0 z-[10000] bg-black/95 backdrop-blur-xl border-t border-slate-800"
      data-testid="mobile-bottom-nav"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-4 h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <button
              key={item.path}
              onClick={() => {
                if (location.pathname !== item.path) {
                  navigate(item.path);
                }
              }}
              className={`flex flex-col items-center justify-center gap-1 transition-colors relative ${
                isActive ? 'text-blue-500' : 'text-slate-500'
              }`}
              data-testid={item.testId}
            >
              <Icon size={20} />
              <span className="text-xs font-medium">{item.label}</span>
              {isActive && (
                <div className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-blue-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MobileBottomNav;
