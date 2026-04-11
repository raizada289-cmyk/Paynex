// Deposit service for handling deposit operations
import { createDeposit, getUserDeposits } from './firebaseService';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../lib/firebase';

export const submitDeposit = async (uid, depositData, screenshotFile) => {
  try {
    let screenshotUrl = null;
    
    // Upload screenshot if provided
    if (screenshotFile) {
      const timestamp = Date.now();
      const filename = `deposits/${uid}/${timestamp}_${screenshotFile.name}`;
      const storageRef = ref(storage, filename);
      
      await uploadBytes(storageRef, screenshotFile);
      screenshotUrl = await getDownloadURL(storageRef);
    }
    
    // Create deposit record
    const result = await createDeposit(uid, {
      ...depositData,
      screenshotUrl,
      submittedAt: new Date().toISOString()
    });
    
    return result;
  } catch (error) {
    console.error('Submit deposit error:', error);
    return { success: false, error: error.message };
  }
};

export const getMyDeposits = async (uid) => {
  return await getUserDeposits(uid);
};
