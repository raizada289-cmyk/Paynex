import { getBalance, saveBalance } from './storage';

const REFERRAL_STORAGE_KEY = 'paynex_referrals';
const REFERRAL_REWARD_PERCENT = 25;

export const getReferrals = () => {
  const referrals = localStorage.getItem(REFERRAL_STORAGE_KEY);
  return referrals ? JSON.parse(referrals) : [];
};

export const saveReferrals = (referrals) => {
  localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(referrals));
};

// Look up which user owns a given referral code
export const findReferrerByCode = (code) => {
  const allUsers = JSON.parse(localStorage.getItem('paynex_all_users') || '[]');
  return allUsers.find(u => u.referralCode === code) || null;
};

// Save user to the global user directory (for referral lookups)
export const registerUserInDirectory = (user) => {
  const allUsers = JSON.parse(localStorage.getItem('paynex_all_users') || '[]');
  if (!allUsers.find(u => u.userId === user.userId)) {
    allUsers.push({ userId: user.userId, email: user.email, referralCode: user.referralCode });
    localStorage.setItem('paynex_all_users', JSON.stringify(allUsers));
  }
};

// Award referral: 25% of first deposit INR amount
export const addReferral = (referrerUserId, newUserEmail, firstDepositINR) => {
  const referrals = getReferrals();
  const rewardAmount = Math.floor(firstDepositINR * REFERRAL_REWARD_PERCENT / 100);

  const newReferral = {
    id: Date.now().toString(),
    referrerUserId,
    newUserEmail,
    timestamp: new Date().toISOString(),
    rewardAmount,
    firstDepositINR,
    rewardClaimed: true
  };

  referrals.push(newReferral);
  saveReferrals(referrals);

  const currentBalance = getBalance();
  saveBalance(currentBalance + rewardAmount);

  return newReferral;
};

export const getUserReferrals = (userId) => {
  return getReferrals().filter(ref => ref.referrerUserId === userId);
};

export const getTotalRewards = (userId) => {
  return getUserReferrals(userId).reduce((total, ref) => total + ref.rewardAmount, 0);
};

export const getReferralStats = (userId) => {
  const userReferrals = getUserReferrals(userId);
  return {
    totalReferrals: userReferrals.length,
    totalRewards: getTotalRewards(userId),
    recentReferrals: userReferrals.slice(-5).reverse()
  };
};
