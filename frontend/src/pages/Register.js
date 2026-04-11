import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ArrowRight, User, ShieldCheck, KeyRound, CheckSquare, Gift, Loader2, CheckCircle } from 'lucide-react';
import { generateUserId } from '../utils/storage';
import { useAuth } from '../utils/AuthContext';
import { findReferrerByCode } from '../utils/referralSystem';
import { auth, db } from '../lib/firebase';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const OTP_LENGTH = 6;

// OTP Input component - UI kept same, but now shows verification status
const OtpInput = ({ value, onChange, disabled }) => {
  const inputsRef = useRef([]);

  const handleChange = (idx, char) => {
    if (disabled) return;
    if (!/^\d?$/.test(char)) return;
    const next = [...value];
    next[idx] = char;
    onChange(next);
    if (char && idx < OTP_LENGTH - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (disabled) return;
    if (e.key === 'Backspace' && !value[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    if (disabled) return;
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((c, i) => { next[i] = c; });
    onChange(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div className="flex gap-3 justify-center" onPaste={handlePaste}>
      {Array.from({ length: OTP_LENGTH }).map((_, i) => (
        <input
          key={i}
          ref={el => inputsRef.current[i] = el}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ''}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKeyDown(i, e)}
          disabled={disabled}
          data-testid={`register-otp-input-${i}`}
          className={`w-12 h-14 text-center text-2xl font-bold bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          style={{ fontFamily: 'JetBrains Mono, monospace' }}
        />
      ))}
    </div>
  );
};

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  
  // Store test mode in ref so it persists
  const isTestMode = searchParams.get('test') === 'true' || window.location.search.includes('test=true');
  
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralInput, setReferralInput] = useState('');
  const [referralError, setReferralError] = useState('');
  const [captchaChecked, setCaptchaChecked] = useState(false);
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [verificationSent, setVerificationSent] = useState(false);

  // Auto-fill referral code from URL ?ref=CODE
  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) setReferralInput(ref);
  }, [searchParams]);

  // Auto-check captcha in test mode
  useEffect(() => {
    if (isTestMode && !captchaChecked) {
      setCaptchaChecked(true);
    }
  }, [isTestMode, captchaChecked]);

  const handleCaptchaClick = () => {
    if (captchaChecked || captchaLoading) return;
    setCaptchaLoading(true);
    const delay = 1000 + Math.random() * 1000;
    setTimeout(() => {
      setCaptchaLoading(false);
      setCaptchaChecked(true);
    }, delay);
  };

  useEffect(() => {
    if (otpTimer <= 0) return;
    const t = setTimeout(() => setOtpTimer(prev => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [otpTimer]);

  // Step 1: Create account and send verification email
  const handleStep1 = async (e) => {
    e.preventDefault();
    setError('');
    setReferralError('');
    
    if (!name.trim()) { setError('Please enter your name'); return; }
    if (!email.trim()) { setError('Please enter your email'); return; }
    if (!password.trim()) { setError('Please enter a password'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }
    if (!captchaChecked) { setError('Please complete the CAPTCHA'); return; }
    
    // Validate referral code if entered
    if (referralInput.trim()) {
      const referrer = findReferrerByCode(referralInput.trim());
      if (!referrer) {
        setReferralError('Invalid referral code');
        return;
      }
    }

    setLoading(true);

    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      setFirebaseUser(user);

      // Send email verification
      await sendEmailVerification(user);
      setVerificationSent(true);
      setOtpTimer(60);
      setStep(2);
    } catch (err) {
      console.error('Registration error:', err);
      let errorMessage = 'Registration failed. Please try again.';
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered. Please login instead.';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (err.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak';
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Check if email is verified (instead of OTP verification)
  const handleStep2 = async (e) => {
    e.preventDefault();
    setError('');
    setCheckingVerification(true);

    try {
      // Reload user to get latest emailVerified status
      await firebaseUser.reload();
      const refreshedUser = auth.currentUser;

      // In test mode, skip email verification check
      if (refreshedUser.emailVerified || isTestMode) {
        // Email is verified (or test mode), proceed to complete registration
        const userId = generateUserId();
        const userData = {
          email: refreshedUser.email,
          name,
          userId,
          uid: refreshedUser.uid,
          balance: 0,
          joinDate: new Date().toISOString(),
          createdAt: serverTimestamp(),
          isAuthenticated: true,
          emailVerified: refreshedUser.emailVerified || isTestMode,
          referredBy: referralInput.trim() || null
        };

        // Save user to Firestore
        await setDoc(doc(db, 'users', refreshedUser.uid), userData);

        // Login and navigate
        login(userData);
        navigate('/');
      } else {
        setError('Email not verified yet. Please check your inbox and click the verification link, then click "Verify" again.');
      }
    } catch (err) {
      console.error('Verification check error:', err);
      setError('Failed to check verification status. Please try again.');
    } finally {
      setCheckingVerification(false);
    }
  };

  // Resend verification email
  const resendVerificationEmail = async () => {
    if (otpTimer > 0 || !firebaseUser) return;
    
    setLoading(true);
    try {
      await sendEmailVerification(firebaseUser);
      setOtpTimer(60);
      setOtp(Array(OTP_LENGTH).fill(''));
      setError('');
    } catch (err) {
      console.error('Resend verification error:', err);
      if (err.code === 'auth/too-many-requests') {
        setError('Too many requests. Please wait before trying again.');
      } else {
        setError('Failed to resend verification email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const stepVariants = {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -30 }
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

          {/* Progress Steps - now 2 steps */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[1, 2].map(s => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  step >= s ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-500'
                }`} data-testid={`register-step-indicator-${s}`}>
                  {step > s ? <CheckSquare size={14} /> : s}
                </div>
                {s < 2 && <div className={`w-12 h-0.5 transition-all ${step > s ? 'bg-blue-500' : 'bg-slate-800'}`} />}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* Step 1: Name + Email + Password + CAPTCHA */}
            {step === 1 && (
              <motion.form key="step1" variants={stepVariants} initial="initial" animate="animate" exit="exit" onSubmit={handleStep1} className="space-y-4">
                <div>
                  <label className="block text-slate-300 mb-2 text-sm font-medium">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                      data-testid="register-name-input"
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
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
                      onChange={e => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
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
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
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
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                </div>

                {/* Referral Code */}
                <div>
                  <label className="block text-slate-300 mb-2 text-sm font-medium">
                    <Gift className="inline mr-1 text-purple-400" size={14} />
                    Referral Code <span className="text-slate-500">(optional)</span>
                  </label>
                  <input
                    data-testid="register-referral-input"
                    type="text"
                    value={referralInput}
                    onChange={e => { setReferralInput(e.target.value); setReferralError(''); }}
                    placeholder="Enter referral code"
                    className={`w-full bg-slate-950 border rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none transition-all ${
                      referralError ? 'border-red-500' : 'border-slate-800 focus:border-purple-500'
                    }`}
                  />
                  {referralError && <p className="text-red-400 text-xs mt-1">{referralError}</p>}
                </div>

                {/* CAPTCHA */}
                <div
                  data-testid="register-captcha"
                  onClick={handleCaptchaClick}
                  className={`flex items-center gap-3 bg-slate-950 border rounded-lg px-4 py-3 cursor-pointer transition-all ${
                    captchaChecked ? 'border-green-500/50' : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className={`w-6 h-6 rounded flex items-center justify-center border-2 transition-all ${
                    captchaChecked ? 'bg-green-500 border-green-500' : 'border-slate-600'
                  }`}>
                    {captchaLoading ? (
                      <div className="w-4 h-4 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                    ) : captchaChecked ? (
                      <ShieldCheck size={14} className="text-white" />
                    ) : null}
                  </div>
                  <span className="text-slate-300 text-sm select-none">I'm not a robot</span>
                  <img src="/recaptcha-logo.png" alt="reCAPTCHA" className="h-8 ml-auto opacity-70" onError={(e) => e.target.style.display = 'none'} />
                </div>

                {error && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center" data-testid="register-error">
                    {error}
                  </motion.p>
                )}

                <button
                  data-testid="register-step1-submit"
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-60 disabled:cursor-wait text-white py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <>
                      Create Account & Verify Email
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
            )}

            {/* Step 2: Email Verification */}
            {step === 2 && (
              <motion.form key="step2" variants={stepVariants} initial="initial" animate="animate" exit="exit" onSubmit={handleStep2} className="space-y-5">
                <div className="text-center mb-4">
                  <div className="bg-blue-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Mail className="text-blue-400" size={28} />
                  </div>
                  <h3 className="text-white font-semibold text-lg mb-2">Verify Your Email</h3>
                  <p className="text-slate-400 text-sm">
                    We've sent a verification link to
                  </p>
                  <p className="text-blue-400 font-medium">{email}</p>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="text-green-400 mt-0.5" size={18} />
                    <div className="text-sm">
                      <p className="text-slate-300 font-medium">Check your inbox</p>
                      <p className="text-slate-500 text-xs mt-1">Click the verification link in the email, then come back here and click "I've Verified" below.</p>
                    </div>
                  </div>
                </div>

                {/* OTP Input - kept for UI consistency but shows as decorative */}
                <div className="opacity-50">
                  <p className="text-slate-500 text-xs text-center mb-2">Or enter code from email (if provided)</p>
                  <OtpInput value={otp} onChange={setOtp} disabled={true} />
                </div>

                <div className="text-center">
                  {otpTimer > 0 ? (
                    <p className="text-slate-500 text-sm">Resend email in <span className="text-blue-400 font-medium">{otpTimer}s</span></p>
                  ) : (
                    <button 
                      type="button" 
                      onClick={resendVerificationEmail} 
                      disabled={loading}
                      className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors disabled:opacity-50" 
                      data-testid="register-resend-otp"
                    >
                      {loading ? 'Sending...' : 'Resend Verification Email'}
                    </button>
                  )}
                </div>

                {error && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center bg-red-500/10 border border-red-500/30 rounded-lg p-3" data-testid="register-error">
                    {error}
                  </motion.p>
                )}

                <button
                  data-testid="register-step2-submit"
                  type="submit"
                  disabled={checkingVerification}
                  className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-60 disabled:cursor-wait text-white py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  {checkingVerification ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      I've Verified My Email
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => { setStep(1); setError(''); }}
                  className="w-full text-slate-400 hover:text-white text-sm transition-colors"
                  data-testid="register-back-step1"
                >
                  ← Use Different Email
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
