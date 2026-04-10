import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../utils/AuthContext';
import { auth, db } from '../lib/firebase';
import { signInWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showResendVerification, setShowResendVerification] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [unverifiedUser, setUnverifiedUser] = useState(null);

  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    
    setResendLoading(true);
    try {
      await sendEmailVerification(unverifiedUser);
      setError('Verification email sent! Please check your inbox.');
      setShowResendVerification(false);
    } catch (err) {
      console.error('Resend verification error:', err);
      if (err.code === 'auth/too-many-requests') {
        setError('Too many requests. Please wait before trying again.');
      } else {
        setError('Failed to send verification email. Please try again.');
      }
    } finally {
      setResendLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setShowResendVerification(false);
    setUnverifiedUser(null);

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      setShakeKey(prev => prev + 1);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setShakeKey(prev => prev + 1);
      return;
    }

    setLoading(true);

    try {
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Check if email is verified
      if (!firebaseUser.emailVerified) {
        setUnverifiedUser(firebaseUser);
        setError('Please verify your email before logging in. Check your inbox for the verification link.');
        setShowResendVerification(true);
        setShakeKey(prev => prev + 1);
        setLoading(false);
        return;
      }
      
      // Try to get user data from Firestore
      let userData = null;
      try {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          userData = userDoc.data();
        }
      } catch (firestoreErr) {
        console.error('Firestore fetch error:', firestoreErr);
      }

      // Create user object for local state
      const userId = userData?.userId || `PX${firebaseUser.uid.substring(0, 5).toUpperCase()}`;
      const user = {
        email: firebaseUser.email,
        userId,
        uid: firebaseUser.uid,
        name: userData?.name || '',
        balance: userData?.balance || 0,
        joinDate: userData?.joinDate || firebaseUser.metadata.creationTime || new Date().toISOString(),
        isAuthenticated: true,
        emailVerified: true
      };
      
      login(user);
      navigate('/');
    } catch (err) {
      console.error('Login error:', err);
      let errorMessage = 'Invalid email or password';
      if (err.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (err.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (err.code === 'auth/too-many-requests') {
        errorMessage = 'Too many attempts. Please try again later';
      } else if (err.code === 'auth/invalid-credential') {
        errorMessage = 'Invalid email or password';
      }
      setError(errorMessage);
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
            animate={error && !showResendVerification ? { x: [0, -6, 6, -4, 4, -2, 2, 0] } : {}}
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
                  onChange={e => { setEmail(e.target.value); setError(''); setShowResendVerification(false); }}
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
                  onChange={e => { setPassword(e.target.value); setError(''); setShowResendVerification(false); }}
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
                className={`flex flex-col gap-2 rounded-lg px-4 py-3 ${
                  showResendVerification 
                    ? 'bg-yellow-500/10 border border-yellow-500/30' 
                    : 'bg-red-500/10 border border-red-500/30'
                }`}
                data-testid="login-error"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle size={16} className={showResendVerification ? 'text-yellow-400' : 'text-red-400'} />
                  <span className={`text-sm font-medium ${showResendVerification ? 'text-yellow-400' : 'text-red-400'}`}>{error}</span>
                </div>
                {showResendVerification && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resendLoading}
                    className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors text-left disabled:opacity-50 flex items-center gap-2"
                  >
                    {resendLoading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      'Resend verification email →'
                    )}
                  </button>
                )}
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
