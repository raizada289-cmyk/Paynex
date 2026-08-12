// Currency conversion utilities for Paynex
// Method-based USDT -> INR rates
//   UPI  : ₹115 per USDT
//   IMPS : ₹115 per USDT
//   CDM  : ₹112 per USDT

// Central rate source — update here to change rates everywhere
export const RATES = {
  UPI: 115,
  IMPS: 115,
  CDM: 112,
};

// Base/display rate used for generic USDT displays (matches UPI/IMPS)
export const DISPLAY_RATE = RATES.UPI;

// Backward-compatible single rate constant (base rate)
const INR_TO_USDT_RATE = DISPLAY_RATE;

/**
 * Get the INR/USDT rate for a given method (defaults to base rate).
 * @param {string} method - 'UPI' | 'IMPS' | 'CDM'
 * @returns {number}
 */
export const getRate = (method) => {
  if (!method) return DISPLAY_RATE;
  return RATES[String(method).toUpperCase()] || DISPLAY_RATE;
};

/**
 * Minimum withdrawal amounts (in INR) per method.
 */
export const WITHDRAWAL_MIN_INR = {
  UPI: 1060,
  IMPS: 31800,
  CDM: 53000,
};

/**
 * Minimum deposit amount (in USDT).
 */
export const MIN_DEPOSIT_USDT = 10;

/**
 * Convert INR to USDT using the method's rate.
 * @param {number} inr - Amount in INR
 * @param {string} [method] - payment method (defaults to base rate)
 * @returns {number} - Amount in USDT
 */
export const inrToUsdt = (inr, method) => {
  if (!inr || isNaN(inr)) return 0;
  return parseFloat((inr / getRate(method)).toFixed(2));
};

/**
 * Convert USDT to INR using the method's rate.
 * @param {number} usdt - Amount in USDT
 * @param {string} [method] - payment method (defaults to base rate)
 * @returns {number} - Amount in INR
 */
export const usdtToInr = (usdt, method) => {
  if (!usdt || isNaN(usdt)) return 0;
  return parseFloat((usdt * getRate(method)).toFixed(2));
};

/**
 * Format USDT amount for display
 */
export const formatUsdt = (usdt) => {
  if (!usdt || isNaN(usdt)) return '0 USDT';
  return `${parseFloat(usdt).toFixed(2)} USDT`;
};

/**
 * Format INR amount for display
 */
export const formatInr = (inr) => {
  if (!inr || isNaN(inr)) return '₹0';
  return `₹${parseFloat(inr).toLocaleString('en-IN')}`;
};

/**
 * Format both INR and USDT for display
 */
export const formatBoth = (inr, method) => {
  return {
    inr: formatInr(inr),
    usdt: formatUsdt(inrToUsdt(inr, method)),
  };
};

export { INR_TO_USDT_RATE };
