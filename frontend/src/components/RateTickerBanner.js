import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, X } from 'lucide-react';
import { RATES } from '../utils/currency';

// Dismissible top strip announcing the current rates. Shows whenever the rate
// values differ from what the user last dismissed (stored in localStorage).
const STORAGE_KEY = 'paynex_rates_dismissed';

const RateTickerBanner = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let dismissed = null;
    try { dismissed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { dismissed = null; }
    const changed = !dismissed
      || dismissed.UPI !== RATES.UPI
      || dismissed.IMPS !== RATES.IMPS
      || dismissed.CDM !== RATES.CDM;
    setShow(changed);
  }, []);

  const dismiss = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(RATES)); } catch (e) { /* ignore */ }
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white overflow-hidden"
          data-testid="rate-ticker-banner"
        >
          <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-center gap-3 relative">
            <div className="flex items-center gap-2 text-sm font-medium flex-wrap justify-center">
              <TrendingUp size={16} className="flex-shrink-0" />
              <span>Rates updated:</span>
              <span className="font-bold">UPI ₹{RATES.UPI}</span>
              <span className="opacity-60">·</span>
              <span className="font-bold">IMPS ₹{RATES.IMPS}</span>
              <span className="opacity-60">·</span>
              <span className="font-bold">CDM ₹{RATES.CDM}</span>
            </div>
            <button
              onClick={dismiss}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition-colors"
              aria-label="Dismiss"
              data-testid="rate-ticker-dismiss"
            >
              <X size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RateTickerBanner;
