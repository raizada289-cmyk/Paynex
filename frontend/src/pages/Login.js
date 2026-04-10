import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { getUser } from '../utils/storage';
import { useAuth } from '../utils/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      setShakeKey(prev => prev + 1);
      return;
    }

    if (password.length < 4) {
      setError('Invalid email or password');
      setShakeKey(prev => prev + 1);
      return;
    }

    setLoading(true);

    // Simulate network delay for realism
    setTimeout(() => {
      const existingUser = getUser();
      if (existingUser && existingUser.email === email) {
        login(existingUser);
        navigate('/');
      } else if (existingUser && existingUser.email !== email) {
        setError('No account found with this email');
        setShakeKey(prev => prev + 1);
        setLoading(false);
      } else {
        // First-time user — auto create
        const userId = `PX${Math.floor(10000 + Math.random() * 90000)}`;
        const user = {
          email,
          userId,
          joinDate: new Date().toISOString(),
          isAuthenticated: true
        };
        login(user);
        navigate('/');
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" data-testid="login-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="flex justify-center mb-5">
            <img src="/paynex-logo.png" alt="Paynex Logo" className="h-16 w-16 object-contain" />
          </div>

          <div className="text-center mb-8">
            <h2
              className="text-2xl font-bold text-white mb-1"
              style={{ fontFamily: 'Outfit, sans-serif' }}
              data-testid="login-heading"
            >
              Welcome Back
            </h2>
            <p className="text-slate-400 text-sm">Login to your Paynex account</p>
          </div>

          <motion.form
            key={shakeKey}
            animate={error ? { x: [0, -6, 6, -4, 4, -2, 2, 0] } : {}}
            transition={{ duration: 0.35 }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <div>
              <label className="block text-slate-300 mb-2 text-sm font-medium">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  data-testid="login-email-input"
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
                  required
                  placeholder="Enter your email"
                  className={`w-full bg-slate-950 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none transition-all ${
                    error
                      ? 'border-2 border-red-500/70 focus:border-red-500 focus:ring-1 focus:ring-red-500/30'
                      : 'border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-2 text-sm font-medium">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  data-testid="login-password-input"
                  type="password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  required
                  placeholder="Enter your password"
                  className={`w-full bg-slate-950 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none transition-all ${
                    error
                      ? 'border-2 border-red-500/70 focus:border-red-500 focus:ring-1 focus:ring-red-500/30'
                      : 'border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                  }`}
                />
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3"
                data-testid="login-error"
              >
                <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
                <span className="text-red-400 text-sm font-medium">{error}</span>
              </motion.div>
            )}

            <button
              data-testid="login-submit-button"
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-60 disabled:cursor-wait text-white py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Login
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </motion.form>

          <div className="mt-4 text-center">
            <Link
              to="/forgot-password"
              className="text-slate-400 hover:text-blue-400 text-sm transition-colors"
              data-testid="login-forgot-password-link"
            >
              Forgot Password?
            </Link>
          </div>

          <div className="mt-4 text-center">
            <p className="text-slate-400 text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-500 hover:text-blue-400 font-medium" data-testid="login-register-link">
                Register here
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
