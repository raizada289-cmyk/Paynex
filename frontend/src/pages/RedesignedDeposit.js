import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Copy, CheckCircle, Upload, AlertTriangle, ArrowRight, Shield, Loader2, Clock } from 'lucide-react';
import { useAuth } from '../utils/AuthContext';
import { useToast } from '../components/ToastProvider';
import { db, storage } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const NETWORKS = [
  {
    id: 'trc20',
    name: 'USDT (TRC20)',
    chain: 'Tron',
    address: 'TUFfhYjmtYyCvBfWvKDASapDZEVkyTfP7T',
    qr: '/qr-trc20.jpeg',
    color: 'red',
    note: 'Lowest fees, recommended for most users'
  },
  {
    id: 'erc20',
    name: 'USDT (ERC20)',
    chain: 'Ethereum',
    address: '0xCa28ce0fE01682D9d8C65536A70f01017B45A0dC',
    qr: '/qr-erc20.jpeg',
    color: 'blue',
    note: 'Ethereum mainnet — higher gas fees'
  },
  {
    id: 'bep20',
    name: 'USDT (BEP20)',
    chain: 'BSC',
    address: '0xCa28ce0fE01682D9d8C65536A70f01017B45A0dC',
    qr: '/qr-bep20.jpeg',
    color: 'yellow',
    note: 'Binance Smart Chain — low fees'
  },
  {
    id: 'sol',
    name: 'USDT (SOL)',
    chain: 'Solana',
    address: '6wMyjFfPUoLD93YRZWFpXmydesT1QZNA4hdLfCWWeeTt',
    qr: '/qr-sol.jpeg',
    color: 'purple',
    note: 'Solana network — fast & low fees'
  }
];

const colorMap = {
  red: { bg: 'bg-red-500/10', border: 'border-red-500/40', text: 'text-red-400', hover: 'hover:border-red-500', activeBg: 'bg-red-500/20' },
  blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/40', text: 'text-blue-400', hover: 'hover:border-blue-500', activeBg: 'bg-blue-500/20' },
  yellow: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/40', text: 'text-yellow-400', hover: 'hover:border-yellow-500', activeBg: 'bg-yellow-500/20' },
  purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/40', text: 'text-purple-400', hover: 'hover:border-purple-500', activeBg: 'bg-purple-500/20' }
};

const RedesignedDeposit = () => {
  const navigate = useNavigate();
  const { user, firebaseUser } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState('select'); // select | loading | details | uploading | success
  const [selectedNetwork, setSelectedNetwork] = useState(null);
  const [copied, setCopied] = useState(false);
  const [amount, setAmount] = useState('');
  const [txid, setTxid] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [timeLeft, setTimeLeft] = useState(1800);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);
  const expired = timeLeft <= 0;

  // Start/stop timer when entering/leaving details step
  useEffect(() => {
    if (step === 'details') {
      setTimeLeft(1800);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [step]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  if (!user) return null;

  const handleNetworkSelect = (network) => {
    setSelectedNetwork(network);
    setStep('loading');
    setTimeout(() => setStep('details'), 1500);
  };

  const handleCopy = () => {
    if (!selectedNetwork) return;
    navigator.clipboard.writeText(selectedNetwork.address);
    setCopied(true);
    toast.success('Address copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleScreenshot = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be under 5MB');
      return;
    }
    setScreenshotFile(file);
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setScreenshotPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !txid || !screenshotFile) {
      toast.error('Please fill all fields');
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (parsedAmount <= 0 || isNaN(parsedAmount)) {
      toast.error('Enter a valid amount');
      return;
    }

    // Verify user is authenticated
    if (!user) {
      console.error('Deposit Error: No user logged in');
      toast.error('Please login to submit deposit');
      return;
    }

    // Get the current user - prefer Firebase user if available
    const currentUser = firebaseUser || user;
    const userId = currentUser.uid || user.userId || user.email;

    console.log('Starting deposit submission...', {
      userId: userId,
      email: currentUser.email || user.email,
      amount: parsedAmount,
      network: selectedNetwork?.id,
      hasFirebaseUser: !!firebaseUser
    });

    setSubmitting(true);

    try {
      // 1. Upload screenshot to Firebase Storage
      const timestamp = Date.now();
      const safeFileName = screenshotFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `deposits/${userId}/${timestamp}_${safeFileName}`;
      
      console.log('Uploading screenshot to:', filePath);
      
      const storageRef = ref(storage, filePath);
      
      // Upload the file
      const uploadResult = await uploadBytes(storageRef, screenshotFile);
      console.log('Upload successful:', uploadResult.metadata.fullPath);
      
      // Get download URL
      const screenshotURL = await getDownloadURL(storageRef);
      console.log('Download URL obtained:', screenshotURL);

      // 2. Save transaction to Firestore
      console.log('Saving to Firestore...');
      
      const userEmail = currentUser.email || user.email || '';
      
      const docRef = await addDoc(collection(db, 'transactions'), {
        userId: userId,
        email: userEmail,
        type: 'deposit',
        amount: parsedAmount,
        inrAmount: Math.floor(parsedAmount * 106),
        txId: txid.trim(),
        network: selectedNetwork.id,
        networkName: selectedNetwork.name,
        screenshotURL: screenshotURL,
        status: 'pending',
        timestamp: serverTimestamp(),
        createdAt: new Date().toISOString()
      });

      console.log('Deposit saved with ID:', docRef.id);
      
      toast.success('Deposit submitted successfully!');
      setStep('success');
    } catch (error) {
      console.error('Error submitting deposit:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      
      // Provide more specific error messages
      if (error.code === 'storage/unauthorized') {
        toast.error('Storage permission denied. Please contact support.');
      } else if (error.code === 'storage/canceled') {
        toast.error('Upload was cancelled. Please try again.');
      } else if (error.code === 'storage/unknown') {
        toast.error('Storage error occurred. Please try again.');
      } else if (error.code?.includes('firestore')) {
        toast.error('Database error. Please try again.');
      } else {
        toast.error(`Failed to submit deposit: ${error.message || 'Unknown error'}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setStep('select');
    setSelectedNetwork(null);
    setAmount('');
    setTxid('');
    setScreenshotFile(null);
    setScreenshotPreview(null);
    setCopied(false);
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="deposit-page">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
          Deposit USDT
        </h1>
        <p className="text-slate-400 mb-8">Select a network and send USDT to the provided address</p>

        <AnimatePresence mode="wait">
          {/* Step 1: Network Selection */}
          {step === 'select' && (
            <motion.div key="select" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <h2 className="text-lg font-semibold text-white mb-4">Select Network</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {NETWORKS.map((net) => {
                  const c = colorMap[net.color];
                  return (
                    <motion.button
                      key={net.id}
                      onClick={() => handleNetworkSelect(net)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`${c.bg} border ${c.border} ${c.hover} rounded-2xl p-6 text-left transition-all`}
                      data-testid={`network-${net.id}`}
                    >
                      <p className={`text-lg font-bold ${c.text} mb-1`}>{net.name}</p>
                      <p className="text-slate-500 text-sm">{net.chain}</p>
                      <p className="text-slate-600 text-xs mt-2">{net.note}</p>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Loading */}
          {step === 'loading' && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center py-20">
              <Loader2 size={48} className="text-blue-500 animate-spin mb-4" />
              <p className="text-slate-300 text-lg font-medium">Preparing deposit details...</p>
              <p className="text-slate-500 text-sm mt-1">{selectedNetwork?.name}</p>
            </motion.div>
          )}

          {/* Step 2: Deposit Details + Form */}
          {step === 'details' && selectedNetwork && (
            <motion.div key="details" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <button
                onClick={handleReset}
                className="text-slate-400 hover:text-white text-sm mb-6 transition-colors"
                data-testid="deposit-change-network"
              >
                ← Change Network
              </button>

              {/* Network badge + Timer */}
              <div className="flex items-center justify-between mb-6">
                <span className={`px-4 py-2 rounded-full font-bold text-sm ${colorMap[selectedNetwork.color].activeBg} ${colorMap[selectedNetwork.color].text} border ${colorMap[selectedNetwork.color].border}`}>
                  {selectedNetwork.name}
                </span>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border ${expired ? 'bg-red-500/10 border-red-500/40 text-red-400' : 'bg-slate-800 border-slate-700 text-white'}`} style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="deposit-timer">
                  <Clock size={14} className={expired ? 'text-red-400' : 'text-blue-400'} />
                  {expired ? 'Expired' : formatTime(timeLeft)}
                </div>
              </div>

              {/* QR + Address Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6" data-testid="deposit-details-card">
                <div className="flex flex-col md:flex-row gap-6 items-center">
                  {/* QR Code */}
                  <div className="bg-white rounded-xl p-3 flex-shrink-0" data-testid="deposit-qr">
                    <img
                      src={selectedNetwork.qr}
                      alt={`${selectedNetwork.name} QR Code`}
                      className="w-48 h-48 object-contain"
                    />
                  </div>

                  {/* Address + Instructions */}
                  <div className="flex-1 w-full">
                    <p className="text-slate-400 text-sm mb-2">Wallet Address</p>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 mb-3 flex items-center gap-3">
                      <p className="text-white text-sm font-medium break-all flex-1" style={{ fontFamily: 'JetBrains Mono, monospace' }} data-testid="deposit-address">
                        {selectedNetwork.address}
                      </p>
                      <button
                        onClick={handleCopy}
                        className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 p-2 rounded-lg flex-shrink-0 transition-colors"
                        data-testid="deposit-copy-address"
                      >
                        {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
                      </button>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <AlertTriangle size={14} className="text-yellow-500 mt-0.5 flex-shrink-0" />
                        <p className="text-yellow-400 text-xs">Send only USDT on <span className="font-bold">{selectedNetwork.chain}</span> network</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <AlertTriangle size={14} className="text-red-500 mt-0.5 flex-shrink-0" />
                        <p className="text-red-400 text-xs">Wrong network may result in permanent loss of funds</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Shield size={14} className="text-slate-500 mt-0.5 flex-shrink-0" />
                        <p className="text-slate-500 text-xs">{selectedNetwork.note}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Deposit Form */}
              {expired ? (
                <div className="bg-red-500/5 border border-red-500/30 rounded-2xl p-6 text-center" data-testid="deposit-expired-message">
                  <AlertTriangle size={28} className="text-red-400 mx-auto mb-3" />
                  <p className="text-red-400 font-semibold mb-1">Session expired.</p>
                  <p className="text-slate-500 text-sm">Please refresh to get a new deposit address.</p>
                  <button onClick={handleReset} className="mt-4 bg-slate-800 hover:bg-slate-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors" data-testid="deposit-refresh-button">
                    Start New Session
                  </button>
                </div>
              ) : (
              <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6" data-testid="deposit-form">
                <h3 className="text-white font-semibold mb-4">Submit Deposit Proof</h3>
                <div className="space-y-4">
                  {/* Amount */}
                  <div>
                    <label className="block text-slate-300 mb-2 text-sm font-medium">Amount (USDT)</label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Enter USDT amount"
                      min="1"
                      step="0.01"
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}
                      data-testid="deposit-amount-input"
                    />
                    {amount && parseFloat(amount) > 0 && (
                      <p className="text-slate-500 text-xs mt-1">
                        ≈ ₹{Math.floor(parseFloat(amount) * 106).toLocaleString('en-IN')} INR
                      </p>
                    )}
                  </div>

                  {/* TXID */}
                  <div>
                    <label className="block text-slate-300 mb-2 text-sm font-medium">Transaction ID (TXID / Hash)</label>
                    <input
                      type="text"
                      value={txid}
                      onChange={(e) => setTxid(e.target.value)}
                      placeholder="Paste your transaction hash"
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}
                      data-testid="deposit-txid-input"
                    />
                  </div>

                  {/* Screenshot Upload */}
                  <div>
                    <label className="block text-slate-300 mb-2 text-sm font-medium">Payment Screenshot</label>
                    <label
                      className="w-full bg-slate-950 border border-dashed border-slate-700 hover:border-blue-500 rounded-xl px-4 py-6 flex flex-col items-center justify-center cursor-pointer transition-colors"
                      data-testid="deposit-screenshot-upload"
                    >
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScreenshot}
                        className="hidden"
                        required={!screenshotFile}
                      />
                      {screenshotPreview ? (
                        <div className="flex flex-col items-center gap-3">
                          <img src={screenshotPreview} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
                          <div className="flex items-center gap-2">
                            <CheckCircle size={16} className="text-green-400" />
                            <span className="text-green-400 text-sm font-medium">{screenshotFile.name}</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <Upload size={24} className="text-slate-500 mb-2" />
                          <p className="text-slate-400 text-sm">Click to upload screenshot</p>
                          <p className="text-slate-600 text-xs mt-1">PNG, JPG up to 5MB</p>
                        </>
                      )}
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={!amount || !txid || !screenshotFile || submitting}
                    className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                      amount && txid && screenshotFile && !submitting
                        ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-2xl hover:shadow-green-500/20 cursor-pointer'
                        : 'bg-slate-700 text-slate-400 opacity-50 cursor-not-allowed'
                    }`}
                    data-testid="deposit-confirm-button"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        Confirm Deposit
                        <ArrowRight size={20} />
                      </>
                    )}
                  </button>
                </div>
              </form>
              )}
            </motion.div>
          )}

          {/* Success */}
          {step === 'success' && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-16">
              <div className="bg-green-500/10 w-20 h-20 rounded-full flex items-center justify-center mb-6">
                <CheckCircle className="text-green-400" size={40} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="deposit-success-heading">
                Deposit Submitted!
              </h2>
              <p className="text-slate-400 text-center max-w-md mb-2">
                Your deposit request has been submitted successfully.
              </p>
              <p className="text-slate-500 text-center text-sm max-w-md mb-8">
                Our team will verify and confirm your deposit shortly.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={handleReset}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
                  data-testid="deposit-new-button"
                >
                  New Deposit
                </button>
                <button
                  onClick={() => navigate('/profile')}
                  className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
                  data-testid="deposit-view-history"
                >
                  View History
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default RedesignedDeposit;
