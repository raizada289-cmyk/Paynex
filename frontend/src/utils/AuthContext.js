import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { getUser as getStoredUser, saveUser as storeUser, clearUser as clearStoredUser } from '../utils/storage';
import { auth } from '../lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { getUserData } from '../services/firebaseService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredUser());
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync with Firebase Auth state and Firestore
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      
      if (fbUser) {
        // User is signed in, fetch latest data from Firestore
        try {
          const result = await getUserData(fbUser.uid);
          if (result.success) {
            const userData = {
              ...result.data,
              uid: fbUser.uid,
              isAuthenticated: true
            };
            storeUser(userData);
            setUser(userData);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      } else {
        // User signed out
        clearStoredUser();
        setUser(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Sync user state with localStorage on visibility change
  useEffect(() => {
    const syncUser = async () => {
      if (document.visibilityState === 'visible' && firebaseUser) {
        try {
          const result = await getUserData(firebaseUser.uid);
          if (result.success) {
            const userData = {
              ...result.data,
              uid: firebaseUser.uid,
              isAuthenticated: true
            };
            storeUser(userData);
            setUser(userData);
          }
        } catch (error) {
          console.error('Error syncing user data:', error);
        }
      }
    };

    document.addEventListener('visibilitychange', syncUser);
    window.addEventListener('focus', syncUser);

    return () => {
      document.removeEventListener('visibilitychange', syncUser);
      window.removeEventListener('focus', syncUser);
    };
  }, [firebaseUser]);

  const login = useCallback((userData) => {
    storeUser(userData);
    setUser(userData);
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Firebase sign out error:', err);
    }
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

  const refreshUser = useCallback(async () => {
    if (firebaseUser) {
      try {
        const result = await getUserData(firebaseUser.uid);
        if (result.success) {
          const userData = {
            ...result.data,
            uid: firebaseUser.uid,
            isAuthenticated: true
          };
          storeUser(userData);
          setUser(userData);
        }
      } catch (error) {
        console.error('Error refreshing user data:', error);
      }
    } else {
      setUser(getStoredUser());
    }
  }, [firebaseUser]);

  return (
    <AuthContext.Provider value={{ user, firebaseUser, login, logout, updateUser, refreshUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
