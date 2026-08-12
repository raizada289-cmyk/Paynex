import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../utils/AuthContext';
import { auth } from '../lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { ensureUserProfile, updateUserLastLogin } from '../services/firebaseService';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setShowForgotPassword(false);

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      setShakeKey(prev => prev + 1);
      return;
    }

    setLoading(true);

    try {
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Fetch or auto-create Firestore profile (retries 3× with 500ms delay)
      const result = await ensureUserProfile(firebaseUser, 3);
      
      if (!result.success) {
        throw new Error('Unable to load profile. Please try again.');
      }

      const userData = result.data;

      // Check if user is banned
      if (userData.isBanned) {
        setError('Your account has been banned. Please contact support.');
        setShowForgotPassword(true);
        setShakeKey(prev => prev + 1);
        setLoading(false);
        return;
      }

      // Check if user is active
      if (userData.isActive === false) {
        setError('Your account has been disabled. Please contact support.');
        setShowForgotPassword(true);
        setShakeKey(prev => prev + 1);
        setLoading(false);
        return;
      }

      // Update last login (fire-and-forget)
      updateUserLastLogin(firebaseUser.uid);

      // Build local user state from Firestore data
      const user = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        userId: userData.userId || '',
        name: userData.name || '',
        balanceUsdt: userData.balanceUsdt || 0,
        isAuthenticated: true
      };
      
      login(user);
      navigate('/');
    } catch (err) {
      console.error('Login error:', err);
      let errorMessage = 'Invalid email or password';
      
      if (err.code === 'auth/user-not-found') {
        errorMessage = 'Invalid email or password';
      } else if (err.code === 'auth/wrong-password') {
        errorMessage = 'Invalid email or password';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email or password';
      } else if (err.code === 'auth/too-many-requests') {
        errorMessage = 'Too many attempts. Please try again later';
      } else if (err.code === 'auth/invalid-credential') {
        errorMessage = 'Invalid email or password';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setShowForgotPassword(true); // Show forgot password link on any error
      setShakeKey(prev => prev + 1);
    } finally {
      setLoading(false);
    }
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
                  onChange={e => { setEmail(e.target.value); setError(''); setShowForgotPassword(false); }}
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
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); setShowForgotPassword(false); }}
                  required
                  placeholder="Enter your password"
                  className={`w-full bg-slate-950 rounded-lg pl-10 pr-11 py-3 text-white placeholder-slate-500 focus:outline-none transition-all ${
                    error
                      ? 'border-2 border-red-500/70 focus:border-red-500 focus:ring-1 focus:ring-red-500/30'
                      : 'border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  data-testid="login-password-toggle"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3"
                data-testid="login-error"
              >
                <AlertCircle size={16} className="text-red-400" />
                <span className="text-sm font-medium text-red-400">{error}</span>
              </motion.div>
            )}

            <button
              data-testid="login-submit-button"
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-60 disabled:cursor-wait text-white py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  Login
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </motion.form>

          {/* Show forgot password link after wrong password */}
          {showForgotPassword && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 text-center bg-slate-800/50 border border-slate-700 rounded-lg p-3"
            >
              <p className="text-slate-300 text-sm mb-2">Forgot password?</p>
              <a
                href={process.env.REACT_APP_SUPPORT_URL || "https://t.me/paynex_support"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors inline-flex items-center gap-1"
                data-testid="login-contact-support"
              >
                Contact Support →
              </a>
            </motion.div>
          )}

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
