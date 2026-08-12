// Firebase Cloud Messaging (FCM) helper — graceful and non-breaking.
// Requires REACT_APP_FIREBASE_MESSAGING_SENDER_ID, REACT_APP_FIREBASE_APP_ID and
// REACT_APP_FIREBASE_VAPID_KEY to actually obtain a token. If any are missing,
// every function is a safe no-op so authentication / app flows never break.

import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const VAPID_KEY = process.env.REACT_APP_FIREBASE_VAPID_KEY;
const SENDER_ID = process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID;
const APP_ID = process.env.REACT_APP_FIREBASE_APP_ID;

export const isPushConfigured = () => Boolean(VAPID_KEY && SENDER_ID && APP_ID);

/**
 * Request notification permission, get an FCM token and store it on the user doc.
 * Fails silently (returns null) if push is not configured or unsupported.
 */
export const initPushNotifications = async (uid) => {
  try {
    if (!uid) return null;
    if (!isPushConfigured()) {
      // Push not configured yet (missing VAPID key / sender id / app id).
      return null;
    }
    if (typeof window === 'undefined' || !('Notification' in window)) return null;

    const { getMessaging, getToken, isSupported } = await import('firebase/messaging');
    const supported = await isSupported().catch(() => false);
    if (!supported) return null;

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;

    const messaging = getMessaging();
    const token = await getToken(messaging, { vapidKey: VAPID_KEY });
    if (!token) return null;

    // Store token without overwriting existing user data (merge)
    await setDoc(
      doc(db, 'users', uid),
      { fcmToken: token, fcmUpdatedAt: new Date().toISOString() },
      { merge: true }
    );
    return token;
  } catch (err) {
    console.warn('initPushNotifications skipped:', err?.message || err);
    return null;
  }
};

export default initPushNotifications;
