import { useState, useEffect, useCallback } from 'react';
import { getBalance } from './storage';

export const useBalance = () => {
  const [balance, setBalance] = useState(() => getBalance());

  const refresh = useCallback(() => {
    setBalance(getBalance());
  }, []);

  useEffect(() => {
    const handler = (e) => {
      setBalance(e.detail.balance);
    };
    window.addEventListener('paynex-balance-update', handler);
    return () => window.removeEventListener('paynex-balance-update', handler);
  }, []);

  return [balance, refresh];
};
