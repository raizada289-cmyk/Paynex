// Withdrawal service for handling withdrawal operations
import { createWithdrawal, getUserWithdrawals, getUserBalance } from './firebaseService';

export const submitWithdrawal = async (uid, withdrawalData) => {
  try {
    // Check balance first (now in USDT)
    const balanceResult = await getUserBalance(uid);
    
    if (!balanceResult.success) {
      return { success: false, error: 'Failed to verify balance' };
    }
    
    const amountUsdt = withdrawalData.amountUsdt || withdrawalData.amount || 0;
    
    if (balanceResult.balanceUsdt < amountUsdt) {
      return { 
        success: false, 
        error: `Insufficient balance. Maximum available: ${balanceResult.balanceUsdt.toFixed(2)} USDT` 
      };
    }
    
    // Create withdrawal record
    const result = await createWithdrawal(uid, {
      ...withdrawalData,
      submittedAt: new Date().toISOString()
    });
    
    return result;
  } catch (error) {
    console.error('Submit withdrawal error:', error);
    return { success: false, error: error.message };
  }
};

export const getMyWithdrawals = async (uid) => {
  return await getUserWithdrawals(uid);
};

export const checkBalance = async (uid) => {
  return await getUserBalance(uid);
};
