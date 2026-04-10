import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ArrowRight, ArrowLeft, KeyRound, CheckCircle } from 'lucide-react';

const OTP_LENGTH = 6;

const OtpInput = ({ value, onChange }) => {
  const inputsRef = useRef([]);

  const handleChange = (idx, char) => {
    if (!/^\d?$/.test(char)) return;
    const next = [...value];
    next[idx] = char;
    onChange(next);
    if (char && idx < OTP_LENGTH - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !value[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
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
          data-testid={`forgot-otp-input-${i}`}
          className="w-12 h-14 text-center text-2xl font-bold bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          style={{ fontFamily: 'JetBrains Mono, monospace' }}
        />
      ))}
    </div>
  );
};

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (otpTimer <= 0) return;
    const t = setTimeout(() => setOtpTimer(prev => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [otpTimer]);

  const handleSendOtp = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) { setError('Please enter your email'); return; }
    setOtpTimer(60);
    setStep(2);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setError('');
    const code = otp.join('');
    if (code.length < OTP_LENGTH) { setError('Please enter the full 6-digit OTP'); return; }
    setStep(3);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match'); return; }
    setSuccess(true);
    setTimeout(() => navigate('/login'), 2000);
  };

  const resendOtp = () => {
    if (otpTimer > 0) return;
    setOtp(Array(OTP_LENGTH).fill(''));
    setOtpTimer(60);
  };

  const stepVariants = {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -30 }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" data-testid="forgot-password-page">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl text-center">
            <div className="bg-green-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="text-green-400" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>Password Reset!</h2>
            <p className="text-slate-400 text-sm mb-4">Your password has been successfully reset. Redirecting to login...</p>
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto" />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" data-testid="forgot-password-page">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="flex justify-center mb-5">
            <img src="/paynex-logo.png" alt="Paynex Logo" className="h-16 w-16 object-contain" />
          </div>

          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="forgot-password-heading">
              Reset Password
            </h2>
            <p className="text-slate-400 text-sm">
              {step === 1 && 'Enter your email to receive a reset code'}
              {step === 2 && 'Enter the verification code'}
              {step === 3 && 'Create your new password'}
            </p>
          </div>

          {/* Progress */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[1, 2, 3].map(s => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  step >= s ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-500'
                }`}>
                  {step > s ? <CheckCircle size={14} /> : s}
                </div>
                {s < 3 && <div className={`w-8 h-0.5 transition-all ${step > s ? 'bg-blue-500' : 'bg-slate-800'}`} />}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* Step 1: Enter Email */}
            {step === 1 && (
              <motion.form key="s1" variants={stepVariants} initial="initial" animate="animate" exit="exit" onSubmit={handleSendOtp} className="space-y-5">
                <div>
                  <label className="block text-slate-300 mb-2 text-sm font-medium">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                      data-testid="forgot-email-input"
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setError(''); }}
                      placeholder="Enter your registered email"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                </div>

                {error && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center" data-testid="forgot-error">
                    {error}
                  </motion.p>
                )}

                <button
                  data-testid="forgot-send-otp"
                  type="submit"
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  Send Reset Code
                  <ArrowRight size={18} />
                </button>

                <Link
                  to="/login"
                  className="flex items-center justify-center gap-1 text-slate-400 hover:text-white text-sm transition-colors"
                  data-testid="forgot-back-login"
                >
                  <ArrowLeft size={14} />
                  Back to Login
                </Link>
              </motion.form>
            )}

            {/* Step 2: OTP */}
            {step === 2 && (
              <motion.form key="s2" variants={stepVariants} initial="initial" animate="animate" exit="exit" onSubmit={handleVerifyOtp} className="space-y-5">
                <div className="text-center mb-2">
                  <div className="bg-blue-500/10 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
                    <KeyRound className="text-blue-400" size={24} />
                  </div>
                  <p className="text-slate-400 text-sm">
                    Code sent to <span className="text-blue-400 font-medium">{email}</span>
                  </p>
                </div>

                <OtpInput value={otp} onChange={setOtp} />

                <div className="text-center">
                  {otpTimer > 0 ? (
                    <p className="text-slate-500 text-sm">Resend in <span className="text-blue-400 font-medium">{otpTimer}s</span></p>
                  ) : (
                    <button type="button" onClick={resendOtp} className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors" data-testid="forgot-resend-otp">
                      Resend Code
                    </button>
                  )}
                </div>

                {error && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center" data-testid="forgot-error">
                    {error}
                  </motion.p>
                )}

                <button
                  data-testid="forgot-verify-otp"
                  type="submit"
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  Verify Code
                  <ArrowRight size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => { setStep(1); setError(''); }}
                  className="w-full text-slate-400 hover:text-white text-sm transition-colors"
                  data-testid="forgot-back-step1"
                >
                  ← Change Email
                </button>
              </motion.form>
            )}

            {/* Step 3: New Password */}
            {step === 3 && (
              <motion.form key="s3" variants={stepVariants} initial="initial" animate="animate" exit="exit" onSubmit={handleResetPassword} className="space-y-5">
                <div className="text-center mb-2">
                  <div className="bg-green-500/10 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Lock className="text-green-400" size={24} />
                  </div>
                  <h3 className="text-white font-semibold text-lg">New Password</h3>
                </div>

                <div>
                  <label className="block text-slate-300 mb-2 text-sm font-medium">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                      data-testid="forgot-new-password"
                      type="password"
                      value={newPassword}
                      onChange={e => { setNewPassword(e.target.value); setError(''); }}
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
                      data-testid="forgot-confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={e => { setConfirmPassword(e.target.value); setError(''); }}
                      placeholder="Re-enter your password"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                </div>

                {error && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center" data-testid="forgot-error">
                    {error}
                  </motion.p>
                )}

                <button
                  data-testid="forgot-reset-submit"
                  type="submit"
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  Reset Password
                  <ArrowRight size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => { setStep(2); setError(''); }}
                  className="w-full text-slate-400 hover:text-white text-sm transition-colors"
                >
                  ← Back
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
