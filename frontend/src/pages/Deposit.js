import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Copy, CheckCircle, AlertCircle } from 'lucide-react';
import QRCode from 'qrcode.react';
import { getUser, addDeposit } from '../utils/storage';
import { useToast } from '../components/ToastProvider';

const WALLET_ADDRESS = 'TUFfhYjmtYyCvBfWvKDASapDZEVkyTfP7T';
const QR_IMAGE_URL = 'https://customer-assets.emergentagent.com/job_usdt-to-inr-1/artifacts/6b8txppn_WhatsApp%20Image%202026-04-06%20at%2015.09.23.jpeg';

const Deposit = () => {
  const navigate = useNavigate();
  const user = getUser();
  const toast = useToast();
  const [amount, setAmount] = useState('');
  const [txid, setTxid] = useState('');
  const [copied, setCopied] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(WALLET_ADDRESS);
    setCopied(true);
    toast.success('Wallet address copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addDeposit({ amount: parseFloat(amount), txid });
    toast.success('Deposit request received! Processing within 5-10 minutes.');
    setShowSuccess(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 3000);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" data-testid="deposit-success">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center"
        >
          <div className="bg-green-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-500" size={48} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4" data-testid="success-heading">
            Deposit Request Received
          </h2>
          <p className="text-slate-300">
            Your deposit is being processed. It will be credited within 5-10 minutes.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="deposit-page">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => navigate('/dashboard')}
            className="text-slate-400 hover:text-white mb-6 transition-colors"
            data-testid="back-button"
          >
            ← Back to Dashboard
          </button>

          <h1
            className="text-3xl font-bold text-white mb-8"
            style={{ fontFamily: 'Outfit, sans-serif' }}
            data-testid="deposit-heading"
          >
            Deposit USDT
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* QR Code Section */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-white font-semibold mb-4">Scan QR Code</h3>
              <div className="bg-white p-4 rounded-lg inline-block mb-4" data-testid="qr-code-container">
                <img
                  src={QR_IMAGE_URL}
                  alt="TRC20 USDT Wallet QR Code"
                  className="w-64 h-64"
                  data-testid="qr-code-image"
                />
              </div>
              <p className="text-slate-400 text-sm text-center">Scan to Pay (TRC20)</p>
            </div>

            {/* Wallet Address & Form */}
            <div className="space-y-6">
              {/* Wallet Address */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-white font-semibold">Wallet Address</h3>
                  <span className="bg-orange-500/20 text-orange-400 text-xs px-2 py-1 rounded">TRC20</span>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 mb-3">
                  <p
                    className="text-slate-300 text-sm break-all"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    data-testid="wallet-address"
                  >
                    {WALLET_ADDRESS}
                  </p>
                </div>
                <button
                  onClick={handleCopy}
                  data-testid="copy-address-button"
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
                  {copied ? 'Copied!' : 'Copy Address'}
                </button>
              </div>

              {/* Warning */}
              <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4 flex gap-3">
                <AlertCircle className="text-orange-400 flex-shrink-0" size={20} />
                <p className="text-orange-200 text-sm" data-testid="warning-message">
                  Only send USDT via TRC20 network. Sending via other networks will result in loss of funds.
                </p>
              </div>

              {/* Deposit Form */}
              <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h3 className="text-white font-semibold mb-4">Submit Deposit Details</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-slate-300 mb-2 text-sm font-medium">Amount (USDT)</label>
                    <input
                      data-testid="deposit-amount-input"
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      placeholder="Enter amount"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-2 text-sm font-medium">Transaction ID (TXID)</label>
                    <input
                      data-testid="deposit-txid-input"
                      type="text"
                      value={txid}
                      onChange={(e) => setTxid(e.target.value)}
                      required
                      placeholder="Enter transaction ID"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                  </div>
                  <button
                    data-testid="deposit-submit-button"
                    type="submit"
                    className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-semibold transition-all"
                  >
                    Submit Deposit
                  </button>
                </div>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Deposit;