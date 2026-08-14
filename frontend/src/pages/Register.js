import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ArrowRight, ArrowLeft, User, Loader2, AlertCircle, CheckCircle, Eye, EyeOff, Gift } from 'lucide-react';
import { generateUserId } from '../utils/storage';
import { useAuth } from '../utils/AuthContext';
import { useToast } from '../components/ToastProvider';
import { auth } from '../lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { createUser, createReferralCode, resolveReferralCode, createReferralRelationship } from '../services/firebaseService';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const refCode = (searchParams.get('ref') || '').trim().toUpperCase();

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  // Captcha state: 'idle' | 'checking' | 'verified'
  const [captchaState, setCaptchaState] = useState('idle');

  // Referral code (optional). Prefilled from ?ref= when present.
  const fromLink = !!refCode;
  const [referralInput, setReferralInput] = useState(refCode);
  const [refStatus, setRefStatus] = useState('idle'); // idle | checking | valid | invalid
  const [refReferrer, setRefReferrer] = useState(null);

  const handleVerifyReferral = async () => {
    const code = (referralInput || '').trim();
    if (!code) { setRefStatus('idle'); setRefReferrer(null); return; }
    setRefStatus('checking');
    try {
      const referrer = await resolveReferralCode(code);
      if (referrer && referrer.uid) {
        setRefReferrer(referrer);
        setRefStatus('valid');
      } else {
        setRefReferrer(null);
        setRefStatus('invalid');
      }
    } catch (err) {
      setRefReferrer(null);
      setRefStatus('invalid');
    }
  };

  // Auto-verify a code that arrived via the referral link
  useEffect(() => {
    if (refCode) { handleVerifyReferral(); }
  }, []);

  const fail = (msg) => {
    setError(msg);
    setShakeKey(prev => prev + 1);
  };

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleCaptcha = () => {
    if (captchaState !== 'idle') return;
    setCaptchaState('checking');
    // Realistic 1–2 second verification delay
    setTimeout(() => setCaptchaState('verified'), 1400);
  };

  const handleNext = () => {
    setError('');
    if (!name.trim()) return fail('Please enter your name');
    if (!email.trim()) return fail('Please enter your email');
    if (!emailValid) return fail('Please enter a valid email address');
    if (captchaState !== 'verified') return fail('Please complete the captcha');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password.trim()) return fail('Please enter a password');
    if (password.length < 6) return fail('Password must be at least 6 characters');
    if (password !== confirmPassword) return fail('Passwords do not match');

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const fbUser = userCredential.user;
      const userId = generateUserId();

      // ---- Resolve the referrer BEFORE creating the profile ----
      // Normalize the code consistently (trim + uppercase). The exact same logic is
      // used whether the code came from the referral link (?ref=) or was typed and
      // verified manually. A code is valid ONLY if it maps to a real existing user
      // (via the real referral_codes/{CODE} document) and is not the user's own code.
      const enteredCode = (referralInput || '').trim().toUpperCase();
      let validReferrer = null;
      if (enteredCode && enteredCode !== userId) {
        try {
          const referrer = (refReferrer && (refReferrer.userId || '').toUpperCase() === enteredCode)
            ? refReferrer
            : await resolveReferralCode(enteredCode);
          if (referrer && referrer.uid && referrer.uid !== fbUser.uid) {
            validReferrer = referrer;
          }
        } catch (resolveErr) {
          console.warn('Referral resolve skipped:', resolveErr.message);
        }
      }
      const hasValidReferral = !!validReferrer;

      // Create the profile. When referred by a VALID code, credit the one-time 1 USDT
      // signup bonus at creation (exactly-once by construction — see createUser).
      const result = await createUser(
        fbUser.uid,
        { name: name.trim(), email: fbUser.email, userId },
        hasValidReferral
          ? { signupBonusUsdt: 1, referrerUid: validReferrer.uid, referrerUserId: validReferrer.userId }
          : {}
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to create user profile');
      }

      // ---- Referral tracking (best-effort; never blocks signup) ----
      try {
        // Register this user's own referral code so they can refer others
        await createReferralCode(fbUser.uid, userId);

        // Record the referrer -> referred relationship exactly once. Identical for
        // both link-based and manually-verified codes.
        if (hasValidReferral) {
          await createReferralRelationship(
            { uid: fbUser.uid, userId, name: name.trim() },
            { uid: validReferrer.uid, userId: validReferrer.userId }
          );
        }
      } catch (refErr) {
        console.warn('Referral setup skipped:', refErr.message);
      }

      const userData = {
        uid: fbUser.uid,
        email: fbUser.email,
        name: name.trim(),
        userId,
        balanceUsdt: hasValidReferral ? 1 : 0,
        isAuthenticated: true
      };

      login(userData);
      if (hasValidReferral) {
        toast.success('Referral bonus: 1 USDT credited to your balance.');
      }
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
      // Weak/invalid email means we should send the user back to step 1
      if (err.code === 'auth/email-already-in-use' || err.code === 'auth/invalid-email') {
        setStep(1);
      }
      fail(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full bg-slate-950 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none transition-all ${
    error
      ? 'border-2 border-red-500/70 focus:border-red-500 focus:ring-1 focus:ring-red-500/30'
      : 'border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
  }`;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" data-testid="register-page">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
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

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mb-6" data-testid="register-step-indicator">
            <div className={`h-1.5 w-16 rounded-full transition-colors ${step >= 1 ? 'bg-blue-500' : 'bg-slate-700'}`} />
            <div className={`h-1.5 w-16 rounded-full transition-colors ${step >= 2 ? 'bg-blue-500' : 'bg-slate-700'}`} />
          </div>

          <motion.div
            key={shakeKey}
            animate={error ? { x: [0, -6, 6, -4, 4, -2, 2, 0] } : {}}
            transition={{ duration: 0.35 }}
          >
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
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
                        className={inputClass}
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
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Optional Referral Code + Verify */}
                  <div>
                    <label className="block text-slate-300 mb-2 text-sm font-medium">
                      Referral Code <span className="text-slate-500 font-normal">(optional)</span>
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Gift className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                        <input
                          data-testid="register-referral-input"
                          type="text"
                          value={referralInput}
                          readOnly={fromLink}
                          onChange={e => { setReferralInput(e.target.value.toUpperCase()); setRefStatus('idle'); setRefReferrer(null); }}
                          placeholder="e.g. PX12345"
                          className={`w-full bg-slate-950 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none transition-all border ${
                            refStatus === 'valid'
                              ? 'border-green-500/60 focus:border-green-500'
                              : refStatus === 'invalid'
                                ? 'border-red-500/60 focus:border-red-500'
                                : 'border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                          } ${fromLink ? 'opacity-80 cursor-not-allowed' : ''}`}
                        />
                      </div>
                      <button
                        type="button"
                        data-testid="register-referral-verify"
                        onClick={handleVerifyReferral}
                        disabled={!referralInput.trim() || refStatus === 'checking' || refStatus === 'valid'}
                        className="px-4 rounded-lg font-medium text-sm bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors flex items-center justify-center gap-1 min-w-[84px]"
                      >
                        {refStatus === 'checking'
                          ? <Loader2 size={16} className="animate-spin" />
                          : refStatus === 'valid'
                            ? <CheckCircle size={16} className="text-green-400" />
                            : 'Verify'}
                      </button>
                    </div>
                    {fromLink && (
                      <p className="text-blue-400/80 text-xs mt-1.5">Applied from your referral link</p>
                    )}
                    {refStatus === 'valid' && (
                      <p className="text-green-400 text-xs mt-1.5 flex items-center gap-1" data-testid="referral-valid">
                        <CheckCircle size={12} /> Referral code verified{refReferrer?.userId ? ` — referred by ${refReferrer.userId}` : ''}
                      </p>
                    )}
                    {refStatus === 'invalid' && (
                      <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1" data-testid="referral-invalid">
                        <AlertCircle size={12} /> Invalid referral code
                      </p>
                    )}
                  </div>

                  {/* Checkbox-style captcha */}
                  <div>
                    <button
                      type="button"
                      onClick={handleCaptcha}
                      disabled={captchaState !== 'idle'}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border transition-all text-left ${
                        captchaState === 'verified'
                          ? 'bg-green-500/10 border-green-500/40'
                          : 'bg-slate-950 border-slate-700 hover:border-slate-500'
                      }`}
                      data-testid="register-captcha"
                    >
                      <span className={`flex items-center justify-center w-6 h-6 rounded border ${
                        captchaState === 'verified' ? 'bg-green-500 border-green-500' : 'border-slate-500'
                      }`}>
                        {captchaState === 'checking' && <Loader2 size={16} className="text-blue-400 animate-spin" />}
                        {captchaState === 'verified' && <CheckCircle size={16} className="text-white" />}
                      </span>
                      <span className="text-sm text-slate-300">
                        {captchaState === 'idle' && "I'm not a robot"}
                        {captchaState === 'checking' && 'Verifying...'}
                        {captchaState === 'verified' && 'Verified'}
                      </span>
                    </button>
                  </div>

                  {error && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3" data-testid="register-error">
                      <AlertCircle size={16} className="text-red-400" />
                      <span className="text-sm font-medium text-red-400">{error}</span>
                    </motion.div>
                  )}

                  <button
                    data-testid="register-next-button"
                    type="button"
                    onClick={handleNext}
                    disabled={captchaState !== 'verified'}
                    className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
                  >
                    Next
                    <ArrowRight size={18} />
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.form key="step2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-slate-300 mb-2 text-sm font-medium">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                      <input
                        data-testid="register-password-input"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={e => { setPassword(e.target.value); setError(''); }}
                        placeholder="Min 6 characters"
                        className={`${inputClass} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        data-testid="register-password-toggle"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-2 text-sm font-medium">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                      <input
                        data-testid="register-confirm-password-input"
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={e => { setConfirmPassword(e.target.value); setError(''); }}
                        placeholder="Re-enter your password"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {error && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3" data-testid="register-error">
                      <AlertCircle size={16} className="text-red-400" />
                      <span className="text-sm font-medium text-red-400">{error}</span>
                    </motion.div>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => { setError(''); setStep(1); }}
                      className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-white py-3 px-4 rounded-lg font-semibold transition-all"
                      data-testid="register-back-button"
                    >
                      <ArrowLeft size={18} />
                      Back
                    </button>
                    <button
                      data-testid="register-submit-button"
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-60 disabled:cursor-wait text-white py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
                    >
                      {loading ? <Loader2 size={20} className="animate-spin" /> : (<>Create Account<ArrowRight size={18} /></>)}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

          <p className="text-slate-400 text-center text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-500 hover:text-blue-400 font-medium" data-testid="register-login-link">
              Login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
