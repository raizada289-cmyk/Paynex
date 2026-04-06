import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Copy, CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { getUser, addDeposit } from '../utils/storage';
import { useToast } from '../components/ToastProvider';

const NETWORK_CONFIG = {
  TRC20: {
    name: 'TRC20 (Tron)',
    address: 'TUFfhYjmtYyCvBfWvKDASapDZEVkyTfP7T',
    qrCode: '/trc20-qr.png',
    color: 'from-red-500 to-red-600',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30'
  },
  BEP20: {
    name: 'BEP20 (BSC)',
    address: '0xCa28ce0fE01682D9d8C65536A70f01017B45A0dC',
    qrCode: '/bep20-qr.png',
    color: 'from-yellow-500 to-orange-500',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/30'
  },
  ERC20: {
    name: 'ERC20 (Ethereum)',
    address: '0xCa28ce0fE01682D9d8C65536A70f01017B45A0dC',
    qrCode: '/erc20-qr.png',
    color: 'from-blue-500 to-indigo-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30'
  },
  SOL: {
    name: 'SOL (Solana)',
    address: '6wMyjFfPUoLD93YRZWFpXmydesT1QZNA4hdLfCWWeeTt',
    qrCode: '/sol-qr.png',
    color: 'from-purple-500 to-pink-500',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30'
  }
};

const AdvancedDeposit = () => {
  const navigate = useNavigate();
  const user = getUser();
  const toast = useToast();

  const [selectedNetwork, setSelectedNetwork] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAddress, setShowAddress] = useState(false);
  const [copied, setCopied] = useState(false);
  const [amount, setAmount] = useState('');
  const [txid, setTxid] = useState('');
  const [timeLeft, setTimeLeft] = useState(30 * 60); // 30 minutes in seconds
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  useEffect(() => {
    let interval;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  if (!user) return null;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleNetworkSelect = (network) => {
    setSelectedNetwork(network);
    setIsGenerating(true);
    setShowAddress(false);
    setCopied(false);

    // Simulate generating address
    setTimeout(() => {
      setIsGenerating(false);
      setShowAddress(true);
      setTimerActive(true);
      setTimeLeft(30 * 60);
    }, 1500);
  };

  const handleCopy = () => {
    if (selectedNetwork) {
      navigator.clipboard.writeText(NETWORK_CONFIG[selectedNetwork].address);
      setCopied(true);
      toast.success('Address copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedNetwork) {
      toast.error('Please select a network first');
      return;
    }
    addDeposit({ 
      amount: parseFloat(amount), 
      txid,
      network: selectedNetwork
    });
    toast.success('Deposit request submitted! Processing within 5-10 minutes.');
    setTimeout(() => {
      navigate('/dashboard');
    }, 2000);
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="advanced-deposit-page">
      <div className="max-w-5xl mx-auto">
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
            className="text-3xl font-bold text-white mb-2"
            style={{ fontFamily: 'Outfit, sans-serif' }}
            data-testid="deposit-heading"
          >
            Deposit USDT
          </h1>
          <p className="text-slate-400 mb-8">Select your network and get your deposit address</p>

          {/* Network Selection */}
          {!showAddress && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-white mb-4">Select Network</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.keys(NETWORK_CONFIG).map((network) => {
                  const config = NETWORK_CONFIG[network];
                  return (
                    <motion.button
                      key={network}
                      onClick={() => handleNetworkSelect(network)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`p-6 rounded-xl border-2 transition-all ${
                        selectedNetwork === network
                          ? `${config.borderColor} ${config.bgColor}`
                          : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                      }`}
                      data-testid={`network-${network.toLowerCase()}`}
                    >
                      <div className={`text-3xl font-bold bg-gradient-to-r ${config.color} text-transparent bg-clip-text mb-2`}>
                        {network}
                      </div>
                      <div className="text-slate-400 text-sm">{config.name.split(' (')[1].replace(')', '')}</div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Generating Address Animation */}
          <AnimatePresence>
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-12"
                data-testid="generating-loader"
              >
                <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mb-4"></div>
                <p className="text-white text-lg font-semibold">Generating deposit address...</p>
                <p className="text-slate-400 text-sm mt-2">Please wait</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Deposit Address Display */}
          <AnimatePresence>
            {showAddress && selectedNetwork && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {/* Timer */}
                <div className="mb-6 bg-orange-500/10 border border-orange-500/30 rounded-xl p-4" data-testid="timer-section">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="text-orange-400" size={20} />
                      <span className="text-orange-200 font-semibold">Complete your transaction within:</span>
                    </div>
                    <div className="text-orange-400 text-2xl font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      {formatTime(timeLeft)}
                    </div>
                  </div>
                </div>

                {/* Warning */}
                <div className="mb-6 bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex gap-3" data-testid="warning-section">
                  <AlertTriangle className="text-red-400 flex-shrink-0" size={20} />
                  <div>
                    <p className="text-red-200 font-semibold mb-1">Important Warning</p>
                    <p className="text-red-300 text-sm">
                      Send only <span className="font-bold">{selectedNetwork}</span> USDT via <span className="font-bold">{NETWORK_CONFIG[selectedNetwork].name}</span>. 
                      Sending via wrong network may result in <span className="font-bold">permanent loss of funds</span>.
                    </p>
                  </div>
                </div>

                {/* Address Card */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                  {/* QR Code */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                    <div className={`inline-block px-4 py-1 rounded-full ${NETWORK_CONFIG[selectedNetwork].bgColor} ${NETWORK_CONFIG[selectedNetwork].borderColor} border mb-4`}>
                      <span className={`text-sm font-semibold bg-gradient-to-r ${NETWORK_CONFIG[selectedNetwork].color} text-transparent bg-clip-text`}>
                        {selectedNetwork}
                      </span>
                    </div>
                    <div className="bg-white p-4 rounded-lg inline-block mb-4" data-testid="qr-code-container">
                      <img
                        src={NETWORK_CONFIG[selectedNetwork].qrCode}
                        alt={`${selectedNetwork} QR Code`}
                        className="w-64 h-64"
                        data-testid="qr-code-image"
                      />
                    </div>
                    <p className="text-slate-400 text-sm text-center">Scan to Pay ({selectedNetwork})</p>
                  </div>

                  {/* Address Info */}
                  <div className="space-y-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-white font-semibold">Network</h3>
                        <div className={`px-3 py-1 rounded-full ${NETWORK_CONFIG[selectedNetwork].bgColor} ${NETWORK_CONFIG[selectedNetwork].borderColor} border`}>
                          <span className={`text-xs font-semibold bg-gradient-to-r ${NETWORK_CONFIG[selectedNetwork].color} text-transparent bg-clip-text`}>
                            {NETWORK_CONFIG[selectedNetwork].name}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <h3 className="text-white font-semibold mb-3">Deposit Address</h3>
                      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 mb-3">
                        <p
                          className="text-slate-300 text-sm break-all"
                          style={{ fontFamily: 'JetBrains Mono, monospace' }}
                          data-testid="wallet-address"
                        >
                          {NETWORK_CONFIG[selectedNetwork].address}
                        </p>
                      </div>
                      <button
                        onClick={handleCopy}
                        data-testid="copy-address-button"
                        className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg transition-colors flex items-center justify-center gap-2 font-semibold"
                      >
                        {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
                        {copied ? 'Copied!' : 'Copy Address'}
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        setShowAddress(false);
                        setSelectedNetwork(null);
                        setTimerActive(false);
                      }}
                      className="w-full py-3 rounded-lg border border-slate-700 hover:border-slate-600 bg-slate-800 hover:bg-slate-700 text-white transition-colors font-semibold"
                      data-testid="change-network-button"
                    >
                      Change Network
                    </button>
                  </div>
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
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-4 rounded-lg font-bold text-lg transition-all shadow-lg shadow-green-500/20"
                    >
                      Submit Deposit
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default AdvancedDeposit;