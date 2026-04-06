// Simulate realistic transaction status updates

import { getDeposits, saveDeposits, getWithdrawals, saveWithdrawals, getBalance, saveBalance } from './storage';

// Custom event for balance changes
const dispatchBalanceUpdate = (newBalance) => {
  window.dispatchEvent(new CustomEvent('paynex-balance-update', { detail: { balance: newBalance } }));
};

// Simulate deposit status progression
export const simulateDepositProgress = () => {
  const deposits = getDeposits();
  let updated = false;

  const updatedDeposits = deposits.map(deposit => {
    const timestamp = new Date(deposit.timestamp);
    const now = new Date();
    const minutesElapsed = (now - timestamp) / (1000 * 60);

    if (deposit.status === 'Pending' && minutesElapsed >= 2) {
      updated = true;
      return { ...deposit, status: 'Processing' };
    }
    if (deposit.status === 'Processing' && minutesElapsed >= 5) {
      updated = true;
      const inrAmount = Math.floor(deposit.amount * 106);
      const currentBalance = getBalance();
      const newBalance = currentBalance + inrAmount;
      saveBalance(newBalance);
      dispatchBalanceUpdate(newBalance);
      return { ...deposit, status: 'Completed', inrAmount };
    }
    return deposit;
  });

  if (updated) {
    saveDeposits(updatedDeposits);
  }

  return updated;
};

// Simulate withdrawal status progression
export const simulateWithdrawalProgress = () => {
  const withdrawals = getWithdrawals();
  let updated = false;

  const updatedWithdrawals = withdrawals.map(withdrawal => {
    const timestamp = new Date(withdrawal.timestamp);
    const now = new Date();
    const minutesElapsed = (now - timestamp) / (1000 * 60);

    if (withdrawal.status === 'Pending' && minutesElapsed >= 1) {
      updated = true;
      return { ...withdrawal, status: 'Processing' };
    }
    if (withdrawal.status === 'Processing' && minutesElapsed >= 3) {
      updated = true;
      const currentBalance = getBalance();
      const deduction = withdrawal.amount || 0;
      const newBalance = Math.max(0, currentBalance - deduction);
      saveBalance(newBalance);
      dispatchBalanceUpdate(newBalance);
      return { ...withdrawal, status: 'Completed' };
    }
    return withdrawal;
  });

  if (updated) {
    saveWithdrawals(updatedWithdrawals);
  }

  return updated;
};

// Run simulation periodically
export const startTransactionSimulator = (callback) => {
  const interval = setInterval(() => {
    const depositUpdated = simulateDepositProgress();
    const withdrawalUpdated = simulateWithdrawalProgress();
    
    if (depositUpdated || withdrawalUpdated) {
      if (callback) callback();
    }
  }, 10000); // Check every 10 seconds

  return () => clearInterval(interval);
};
