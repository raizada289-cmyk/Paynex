import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Zap, CheckCircle, AlertCircle } from 'lucide-react';
import { getUser } from '../utils/storage';
import { useToast } from '../components/ToastProvider';

const RATES = {
  UPI: 106,
  CDM: 103
};

const MIN_AMOUNTS = {
  UPI: 10,
  CDM: 500
};

const RedesignedDeposit = () => {
  const navigate = useNavigate();
  const user = getUser();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState(null);
  const [usdtAmount, setUsdtAmount] = useState('');
  const [inrAmount, setInrAmount] = useState(0);
  const [validationError, setValidationError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (selectedType && usdtAmount) {
      const rate = RATES[selectedType];
      const parsed = parseFloat(usdtAmount);
      setInrAmount(parsed > 0 ? parsed * rate : 0);

      const min = MIN_AMOUNTS[selectedType];
      if (parsed > 0 && parsed < min) {
        setValidationError(`Minimum deposit is ${min} USDT`);
      } else {
        setValidationError('');
      }
    } else {
      setInrAmount(0);
      setValidationError('');
    }
  }, [selectedType, usdtAmount]);

  if (!user) return null;

  const parsedAmount = parseFloat(usdtAmount) || 0;
  const minForType = selectedType ? MIN_AMOUNTS[selectedType] : 0;
  const isValid = parsedAmount >= minForType && parsedAmount > 0;

  const handleTypeSelect = (type) => {
    setSelectedType(type);
    setUsdtAmount('');
    setValidationError('');
    setStep(2);
  };

  const handleAmountChange = (e) => {
    const val = e.target.value;
    setUsdtAmount(val);
    const parsed = parseFloat(val);
    if (parsed > 0 && parsed < MIN_AMOUNTS[selectedType]) {
      setShakeKey(prev => prev + 1);
    }
  };

  const handleProceed = () => {
    if (!isValid) {
      setShakeKey(prev => prev + 1);
      return;
    }
    toast.success('Redirecting to payment...');
    setTimeout(() => {
      navigate('/dashboard');
    }, 1500);
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8" data-testid="redesigned-deposit-page">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-slate-400 hover:text-white mb-6 transition-colors"
          data-testid="deposit-back-button"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
          Sell USDT
        </h1>
        <p className="text-slate-400 mb-8">Choose your withdrawal method and amount</p>

        {/* Step 1: Select Type */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <h2 className="text-xl font-semibold text-white mb-6">Step 1: Select Withdrawal Type</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.button
                  onClick={() => handleTypeSelect('UPI')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative group overflow-hidden"
                  data-testid="deposit-type-upi"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 to-blue-600/30 rounded-2xl blur-xl group-hover:blur-2xl transition-all" />
                  <div className="relative bg-slate-900 border-2 border-blue-500/50 hover:border-blue-500 rounded-2xl p-8 transition-all">
                    <div className="text-4xl font-bold text-blue-400 mb-3">UPI</div>
                    <div className="text-white text-2xl font-bold mb-2" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      ₹{RATES.UPI}
                    </div>
                    <div className="text-slate-400 text-sm mb-4">per USDT</div>
                    <div className="flex items-center gap-2 text-green-400 text-sm">
                      <CheckCircle size={16} />
                      Min 10 USDT · Instant Transfer
                    </div>
                  </div>
                </motion.button>

                <motion.button
                  onClick={() => handleTypeSelect('CDM')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative group overflow-hidden"
                  data-testid="deposit-type-cdm"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/30 to-purple-600/30 rounded-2xl blur-xl group-hover:blur-2xl transition-all" />
                  <div className="relative bg-slate-900 border-2 border-purple-500/50 hover:border-purple-500 rounded-2xl p-8 transition-all">
                    <div className="text-4xl font-bold text-purple-400 mb-3">CDM</div>
                    <div className="text-white text-2xl font-bold mb-2" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      ₹{RATES.CDM}
                    </div>
                    <div className="text-slate-400 text-sm mb-4">per USDT</div>
                    <div className="flex items-center gap-2 text-orange-400 text-sm">
                      <CheckCircle size={16} />
                      Min 500 USDT
                    </div>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Enter Amount */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="mb-6">
                <button
                  onClick={() => {
                    setStep(1);
                    setSelectedType(null);
                    setUsdtAmount('');
                    setValidationError('');
                  }}
                  className="text-slate-400 hover:text-white text-sm"
                  data-testid="deposit-change-type"
                >
                  ← Change Type
                </button>
              </div>

              <div className="relative group mb-8">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 to-purple-500/30 rounded-3xl blur-2xl group-hover:blur-3xl transition-all" />
                <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8">
                  {/* Selected Type Badge */}
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-white">Step 2: Enter Amount</h2>
                    <span className={`px-4 py-2 rounded-full font-bold ${
                      selectedType === 'UPI' 
                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                        : 'bg-purple-500/20 text-purple-400 border border-purple-500/50'
                    }`}>
                      {selectedType} @ ₹{RATES[selectedType]}
                    </span>
                  </div>

                  {/* USDT Input with validation */}
                  <div className="mb-6">
                    <label className="block text-slate-400 text-sm font-medium mb-3">USDT Amount</label>
                    <motion.div
                      key={shakeKey}
                      animate={validationError ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : {}}
                      transition={{ duration: 0.4 }}
                    >
                      <input
                        type="number"
                        value={usdtAmount}
                        onChange={handleAmountChange}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        data-testid="deposit-amount-input"
                        className={`w-full bg-slate-950 rounded-xl px-6 py-5 text-white text-3xl font-bold focus:outline-none transition-all ${
                          validationError
                            ? 'border-2 border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                            : 'border border-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                        }`}
                        style={{ fontFamily: 'JetBrains Mono, monospace' }}
                      />
                    </motion.div>
                    <AnimatePresence>
                      {validationError && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.15 }}
                          className="flex items-center gap-2 mt-2"
                          data-testid="deposit-validation-error"
                        >
                          <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
                          <span className="text-red-400 text-sm font-medium">{validationError}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Arrow */}
                  <div className="flex justify-center mb-6">
                    <div className="bg-slate-800 rounded-full p-3">
                      <ArrowRight className="text-blue-400 rotate-90" size={24} />
                    </div>
                  </div>

                  {/* INR Output */}
                  <div className="mb-8">
                    <label className="block text-slate-400 text-sm font-medium mb-3">You Receive</label>
                    <div className={`rounded-xl px-6 py-5 transition-all ${
                      validationError
                        ? 'bg-red-600/10 border border-red-500/30'
                        : 'bg-gradient-to-r from-green-600/20 to-emerald-600/20 border border-green-500/30'
                    }`}>
                      <div className="text-white text-4xl font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        ₹{inrAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </div>
                      <div className={`text-sm mt-2 ${validationError ? 'text-red-400' : 'text-green-400'}`}>
                        INR (Indian Rupees)
                      </div>
                    </div>
                  </div>

                  {/* Proceed Button */}
                  <button
                    onClick={handleProceed}
                    disabled={!isValid}
                    data-testid="deposit-proceed-button"
                    className={`w-full py-5 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                      isValid
                        ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-2xl hover:shadow-green-500/30 cursor-pointer'
                        : 'bg-slate-700 text-slate-400 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    Proceed to Payment
                    <ArrowRight size={20} />
                  </button>
                </div>
              </div>

              {/* Trust Features */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <div className="bg-blue-500/10 p-3 rounded-lg">
                    <Zap className="text-blue-400" size={24} />
                  </div>
                  <div>
                    <div className="text-white font-semibold text-sm">Instant Auto Deposit</div>
                    <div className="text-slate-400 text-xs">Automatic processing</div>
                  </div>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <div className="bg-green-500/10 p-3 rounded-lg">
                    <Shield className="text-green-400" size={24} />
                  </div>
                  <div>
                    <div className="text-white font-semibold text-sm">Secure Network</div>
                    <div className="text-slate-400 text-xs">Bank-grade security</div>
                  </div>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <div className="bg-purple-500/10 p-3 rounded-lg">
                    <CheckCircle className="text-purple-400" size={24} />
                  </div>
                  <div>
                    <div className="text-white font-semibold text-sm">Fast Processing</div>
                    <div className="text-slate-400 text-xs">5-10 minutes</div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default RedesignedDeposit;
