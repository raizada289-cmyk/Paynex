import React, { createContext, useContext, useState, useCallback } from 'react';
import { getUser as getStoredUser, saveUser as storeUser, clearUser as clearStoredUser } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredUser());

  const login = useCallback((userData) => {
    storeUser(userData);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    clearStoredUser();
    setUser(null);
  }, []);

  const updateUser = useCallback((updates) => {
    setUser(prev => {
      const updated = { ...prev, ...updates };
      storeUser(updated);
      return updated;
    });
  }, []);

  const refreshUser = useCallback(() => {
    setUser(getStoredUser());
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
