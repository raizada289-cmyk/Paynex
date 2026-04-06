// Referral reward system

import { getBalance, saveBalance } from './storage';

const REFERRAL_STORAGE_KEY = 'paynex_referrals';
const REWARD_PER_REFERRAL = 100; // ₹100 per referral

// Get all referrals
export const getReferrals = () => {
  const referrals = localStorage.getItem(REFERRAL_STORAGE_KEY);
  return referrals ? JSON.parse(referrals) : [];
};

// Save referrals
export const saveReferrals = (referrals) => {
  localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(referrals));
};

// Add a new referral
export const addReferral = (referrerUserId, newUserEmail) => {
  const referrals = getReferrals();
  const newReferral = {
    id: Date.now().toString(),
    referrerUserId,
    newUserEmail,
    timestamp: new Date().toISOString(),
    rewardAmount: REWARD_PER_REFERRAL,
    rewardClaimed: false
  };
  
  referrals.push(newReferral);
  saveReferrals(referrals);
  
  // Add reward to balance
  const currentBalance = getBalance();
  saveBalance(currentBalance + REWARD_PER_REFERRAL);
  
  return newReferral;
};

// Get referrals by user
export const getUserReferrals = (userId) => {
  const referrals = getReferrals();
  return referrals.filter(ref => ref.referrerUserId === userId);
};

// Calculate total rewards
export const getTotalRewards = (userId) => {
  const userReferrals = getUserReferrals(userId);
  return userReferrals.reduce((total, ref) => total + ref.rewardAmount, 0);
};

// Get referral stats
export const getReferralStats = (userId) => {
  const userReferrals = getUserReferrals(userId);
  return {
    totalReferrals: userReferrals.length,
    totalRewards: getTotalRewards(userId),
    recentReferrals: userReferrals.slice(-5).reverse()
  };
};