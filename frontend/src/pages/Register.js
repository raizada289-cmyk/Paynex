import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ArrowRight, User, Loader2, AlertCircle } from 'lucide-react';
import { generateUserId } from '../utils/storage';
import { useAuth } from '../utils/AuthContext';
import { auth } from '../lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { createUser } from '../services/firebaseService';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!name.trim()) { 
      setError('Please enter your name'); 
      setShakeKey(prev => prev + 1);
      return; 
    }
    if (!email.trim()) { 
      setError('Please enter your email'); 
      setShakeKey(prev => prev + 1);
      return; 
    }
    if (!password.trim()) { 
      setError('Please enter a password'); 
      setShakeKey(prev => prev + 1);
      return; 
    }
    if (password.length < 6) { 
      setError('Password must be at least 6 characters'); 
      setShakeKey(prev => prev + 1);
      return; 
    }
    if (password !== confirmPassword) { 
      setError('Passwords do not match'); 
      setShakeKey(prev => prev + 1);
      return; 
    }

    setLoading(true);

    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const fbUser = userCredential.user;

      // Generate userId
      const userId = generateUserId();

      // Save user to Firestore (only clean fields)
      const result = await createUser(fbUser.uid, {
        name: name.trim(),
        email: fbUser.email,
        userId
      });
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to create user profile');
      }

      // Build local user state from what we know
      const userData = {
        uid: fbUser.uid,
        email: fbUser.email,
        name: name.trim(),
        userId,
        balanceUsdt: 0,
        isAuthenticated: true
      };

      // Login and navigate
      login(userData);
      navigate('/');
    } catch (err) {
      console.error('Registration error:', err);
      let errorMessage = 'Registration failed. Please try again.';
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered. Please login instead.';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (err.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak';
      } else if (err.message) {
        errorMessage = err.message;
      }
      setError(errorMessage);
      setShakeKey(prev => prev + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" data-testid="register-page">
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

          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="register-heading">
              Create Account
            </h2>
            <p className="text-slate-400 text-sm">Join Paynex today</p>
          </div>

          <motion.form
            key={shakeKey}
            animate={error ? { x: [0, -6, 6, -4, 4, -2, 2, 0] } : {}}
            transition={{ duration: 0.35 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div>
              <label className="block text-slate-300 mb-2 text-sm font-medium">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  data-testid="register-name-input"
                  type="text"
                  value={name}
                  onChange={e => { setName(e.target.value); setError(''); }}
                  placeholder="Enter your full name"
                  className={`w-full bg-slate-950 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none transition-all ${
                    error
                      ? 'border-2 border-red-500/70 focus:border-red-500 focus:ring-1 focus:ring-red-500/30'
                      : 'border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-2 text-sm font-medium">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  data-testid="register-email-input"
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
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
                  data-testid="register-password-input"
                  type="password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  placeholder="Min 6 characters"
                  className={`w-full bg-slate-950 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none transition-all ${
                    error
                      ? 'border-2 border-red-500/70 focus:border-red-500 focus:ring-1 focus:ring-red-500/30'
                      : 'border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-2 text-sm font-medium">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  data-testid="register-confirm-password-input"
                  type="password"
                  value={confirmPassword}
                  onChange={e => { setConfirmPassword(e.target.value); setError(''); }}
                  placeholder="Re-enter your password"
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
                data-testid="register-error"
              >
                <AlertCircle size={16} className="text-red-400" />
                <span className="text-sm font-medium text-red-400">{error}</span>
              </motion.div>
            )}

            <button
              data-testid="register-submit-button"
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-60 disabled:cursor-wait text-white py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <p className="text-slate-400 text-center text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-500 hover:text-blue-400 font-medium" data-testid="register-login-link">
                Login
              </Link>
            </p>
          </motion.form>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
