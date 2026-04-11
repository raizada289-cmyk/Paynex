import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MessageCircle, ArrowLeft, ExternalLink } from 'lucide-react';

const ForgotPassword = () => {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" data-testid="forgot-password-page">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="flex justify-center mb-5">
            <img src="/paynex-logo.png" alt="Paynex Logo" className="h-16 w-16 object-contain" />
          </div>

          <div className="text-center mb-6">
            <div className="bg-blue-500/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="text-blue-400" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="forgot-password-heading">
              Forgot Password?
            </h2>
            <p className="text-slate-400 text-sm">
              Contact our support team for password reset assistance
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 mb-6">
            <div className="text-center">
              <p className="text-slate-300 text-sm mb-4">
                To reset your password, please contact our support team on Telegram. They will assist you with the password reset process.
              </p>
              
              <a
                href={process.env.REACT_APP_SUPPORT_URL || "https://t.me/paynex_support"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold transition-all hover:-translate-y-0.5"
                data-testid="contact-support-button"
              >
                <MessageCircle size={18} />
                Contact Support
                <ExternalLink size={16} />
              </a>
            </div>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
            <p className="text-yellow-400 text-xs text-center">
              <strong>Note:</strong> Please have your registered email ready when contacting support for verification.
            </p>
          </div>

          <Link
            to="/login"
            className="flex items-center justify-center gap-2 text-slate-400 hover:text-white text-sm transition-colors"
            data-testid="forgot-back-login"
          >
            <ArrowLeft size={14} />
            Back to Login
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
