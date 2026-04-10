// Firebase configuration and initialization
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyA_WszC-7V5yeAMiPEldLPlk-t0DGss-yI",
  authDomain: "paynex-b6610.firebaseapp.com",
  projectId: "paynex-b6610",
  storageBucket: "paynex-b6610.firebasestorage.app",
  messagingSenderId: "placeholder",
  appId: "placeholder"
};

// Initialize Firebase (singleton pattern)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Auth
export const auth = getAuth(app);

// Initialize Storage
export const storage = getStorage(app);

export default app;
