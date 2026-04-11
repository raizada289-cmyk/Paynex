// Currency conversion utilities for Paynex
// Fixed rate: ₹106 = 1 USDT

const INR_TO_USDT_RATE = 106;

/**
 * Convert INR to USDT
 * @param {number} inr - Amount in INR
 * @returns {number} - Amount in USDT
 */
export const inrToUsdt = (inr) => {
  if (!inr || isNaN(inr)) return 0;
  return parseFloat((inr / INR_TO_USDT_RATE).toFixed(2));
};

/**
 * Convert USDT to INR
 * @param {number} usdt - Amount in USDT
 * @returns {number} - Amount in INR
 */
export const usdtToInr = (usdt) => {
  if (!usdt || isNaN(usdt)) return 0;
  return parseFloat((usdt * INR_TO_USDT_RATE).toFixed(2));
};

/**
 * Format USDT amount for display
 * @param {number} usdt - Amount in USDT
 * @returns {string} - Formatted string
 */
export const formatUsdt = (usdt) => {
  if (!usdt || isNaN(usdt)) return '0 USDT';
  return `${parseFloat(usdt).toFixed(2)} USDT`;
};

/**
 * Format INR amount for display
 * @param {number} inr - Amount in INR
 * @returns {string} - Formatted string
 */
export const formatInr = (inr) => {
  if (!inr || isNaN(inr)) return '₹0';
  return `₹${parseFloat(inr).toLocaleString('en-IN')}`;
};

/**
 * Format both INR and USDT for display
 * @param {number} inr - Amount in INR
 * @returns {object} - { inr: string, usdt: string }
 */
export const formatBoth = (inr) => {
  return {
    inr: formatInr(inr),
    usdt: formatUsdt(inrToUsdt(inr))
  };
};

export { INR_TO_USDT_RATE };
