// Firebase service utilities for Paynex
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  limit,
  increment,
  serverTimestamp,
  runTransaction,
  addDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';

// ============================================
// USER OPERATIONS
// ============================================

export const createUser = async (uid, userData) => {
  try {
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, {
      ...userData,
      balance: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      isActive: true,
      isBanned: false,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Create user error:', error);
    return { success: false, error: error.message };
  }
};

export const getUserData = async (uid) => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      return { success: true, data: userSnap.data() };
    }
    return { success: false, error: 'User not found' };
  } catch (error) {
    console.error('Get user error:', error);
    return { success: false, error: error.message };
  }
};

export const updateUserLastLogin = async (uid) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      lastLogin: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Update last login error:', error);
    return { success: false, error: error.message };
  }
};

export const getAllUsers = async () => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const users = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() }));
    return { success: true, users };
  } catch (error) {
    console.error('Get all users error:', error);
    return { success: false, error: error.message, users: [] };
  }
};

export const searchUsers = async (searchTerm) => {
  try {
    const usersRef = collection(db, 'users');
    const snapshot = await getDocs(usersRef);
    const users = snapshot.docs
      .map(doc => ({ uid: doc.id, ...doc.data() }))
      .filter(user => 
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.userId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    return { success: true, users };
  } catch (error) {
    console.error('Search users error:', error);
    return { success: false, error: error.message, users: [] };
  }
};

// ============================================
// BALANCE OPERATIONS (ATOMIC)
// ============================================

export const updateBalance = async (uid, amount, type = 'set', reason = '') => {
  try {
    const userRef = doc(db, 'users', uid);
    
    if (type === 'set') {
      // Direct set
      await updateDoc(userRef, { balance: amount });
    } else if (type === 'increase') {
      // Atomic increment
      await updateDoc(userRef, { balance: increment(amount) });
    } else if (type === 'decrease') {
      // Atomic decrement
      await updateDoc(userRef, { balance: increment(-amount) });
    }
    
    // Log balance change
    await logAdminAction('balance_update', {
      targetUid: uid,
      amount,
      type,
      reason,
      timestamp: new Date().toISOString()
    });
    
    return { success: true };
  } catch (error) {
    console.error('Update balance error:', error);
    return { success: false, error: error.message };
  }
};

export const getUserBalance = async (uid) => {
  try {
    const result = await getUserData(uid);
    if (result.success) {
      return { success: true, balance: result.data.balance || 0 };
    }
    return { success: false, error: 'User not found' };
  } catch (error) {
    console.error('Get balance error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================
// TRANSACTION OPERATIONS
// ============================================

export const createDeposit = async (uid, depositData) => {
  try {
    const depositsRef = collection(db, 'deposits');
    const deposit = {
      uid,
      ...depositData,
      status: 'pending',
      createdAt: serverTimestamp(),
      processedAt: null,
      processedBy: null
    };
    const docRef = await addDoc(depositsRef, deposit);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Create deposit error:', error);
    return { success: false, error: error.message };
  }
};

export const createWithdrawal = async (uid, withdrawalData) => {
  try {
    // Check balance first
    const balanceResult = await getUserBalance(uid);
    if (!balanceResult.success) {
      return { success: false, error: 'Failed to check balance' };
    }
    
    if (balanceResult.balance < withdrawalData.amount) {
      return { 
        success: false, 
        error: `Insufficient balance. Maximum available: ₹${balanceResult.balance}` 
      };
    }
    
    const withdrawalsRef = collection(db, 'withdrawals');
    const withdrawal = {
      uid,
      ...withdrawalData,
      status: 'pending',
      createdAt: serverTimestamp(),
      processedAt: null,
      processedBy: null
    };
    const docRef = await addDoc(withdrawalsRef, withdrawal);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Create withdrawal error:', error);
    return { success: false, error: error.message };
  }
};

export const getUserDeposits = async (uid) => {
  try {
    const depositsRef = collection(db, 'deposits');
    const q = query(depositsRef, where('uid', '==', uid), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const deposits = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, deposits };
  } catch (error) {
    console.error('Get user deposits error:', error);
    return { success: false, error: error.message, deposits: [] };
  }
};

export const getUserWithdrawals = async (uid) => {
  try {
    const withdrawalsRef = collection(db, 'withdrawals');
    const q = query(withdrawalsRef, where('uid', '==', uid), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const withdrawals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, withdrawals };
  } catch (error) {
    console.error('Get user withdrawals error:', error);
    return { success: false, error: error.message, withdrawals: [] };
  }
};

export const getAllDeposits = async (statusFilter = null) => {
  try {
    const depositsRef = collection(db, 'deposits');
    let q;
    if (statusFilter) {
      q = query(depositsRef, where('status', '==', statusFilter), orderBy('createdAt', 'desc'));
    } else {
      q = query(depositsRef, orderBy('createdAt', 'desc'));
    }
    const snapshot = await getDocs(q);
    const deposits = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, deposits };
  } catch (error) {
    console.error('Get all deposits error:', error);
    return { success: false, error: error.message, deposits: [] };
  }
};

export const getAllWithdrawals = async (statusFilter = null) => {
  try {
    const withdrawalsRef = collection(db, 'withdrawals');
    let q;
    if (statusFilter) {
      q = query(withdrawalsRef, where('status', '==', statusFilter), orderBy('createdAt', 'desc'));
    } else {
      q = query(withdrawalsRef, orderBy('createdAt', 'desc'));
    }
    const snapshot = await getDocs(q);
    const withdrawals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, withdrawals };
  } catch (error) {
    console.error('Get all withdrawals error:', error);
    return { success: false, error: error.message, withdrawals: [] };
  }
};

// ============================================
// TRANSACTION APPROVAL/REJECTION (WITH BALANCE UPDATE)
// ============================================

export const approveDeposit = async (depositId, adminUid) => {
  try {
    const depositRef = doc(db, 'deposits', depositId);
    const depositSnap = await getDoc(depositRef);
    
    if (!depositSnap.exists()) {
      return { success: false, error: 'Deposit not found' };
    }
    
    const depositData = depositSnap.data();
    
    // Prevent double processing
    if (depositData.status !== 'pending') {
      return { success: false, error: 'Deposit already processed' };
    }
    
    // Use transaction to ensure atomicity
    await runTransaction(db, async (transaction) => {
      const userRef = doc(db, 'users', depositData.uid);
      const userSnap = await transaction.get(userRef);
      
      if (!userSnap.exists()) {
        throw new Error('User not found');
      }
      
      // Update deposit status
      transaction.update(depositRef, {
        status: 'approved',
        processedAt: serverTimestamp(),
        processedBy: adminUid
      });
      
      // Increase user balance
      transaction.update(userRef, {
        balance: increment(depositData.amount),
        totalDeposits: increment(depositData.amount)
      });
    });
    
    // Log admin action
    await logAdminAction('approve_deposit', {
      depositId,
      uid: depositData.uid,
      amount: depositData.amount,
      adminUid
    });
    
    return { success: true };
  } catch (error) {
    console.error('Approve deposit error:', error);
    return { success: false, error: error.message };
  }
};

export const rejectDeposit = async (depositId, adminUid, reason = '') => {
  try {
    const depositRef = doc(db, 'deposits', depositId);
    const depositSnap = await getDoc(depositRef);
    
    if (!depositSnap.exists()) {
      return { success: false, error: 'Deposit not found' };
    }
    
    const depositData = depositSnap.data();
    
    // Prevent double processing
    if (depositData.status !== 'pending') {
      return { success: false, error: 'Deposit already processed' };
    }
    
    await updateDoc(depositRef, {
      status: 'rejected',
      processedAt: serverTimestamp(),
      processedBy: adminUid,
      rejectionReason: reason
    });
    
    // Log admin action
    await logAdminAction('reject_deposit', {
      depositId,
      uid: depositData.uid,
      amount: depositData.amount,
      adminUid,
      reason
    });
    
    return { success: true };
  } catch (error) {
    console.error('Reject deposit error:', error);
    return { success: false, error: error.message };
  }
};

export const approveWithdrawal = async (withdrawalId, adminUid) => {
  try {
    const withdrawalRef = doc(db, 'withdrawals', withdrawalId);
    const withdrawalSnap = await getDoc(withdrawalRef);
    
    if (!withdrawalSnap.exists()) {
      return { success: false, error: 'Withdrawal not found' };
    }
    
    const withdrawalData = withdrawalSnap.data();
    
    // Prevent double processing
    if (withdrawalData.status !== 'pending') {
      return { success: false, error: 'Withdrawal already processed' };
    }
    
    // Use transaction to ensure atomicity
    await runTransaction(db, async (transaction) => {
      const userRef = doc(db, 'users', withdrawalData.uid);
      const userSnap = await transaction.get(userRef);
      
      if (!userSnap.exists()) {
        throw new Error('User not found');
      }
      
      const userData = userSnap.data();
      
      // Check if user has sufficient balance
      if (userData.balance < withdrawalData.amount) {
        throw new Error('Insufficient balance');
      }
      
      // Update withdrawal status
      transaction.update(withdrawalRef, {
        status: 'approved',
        processedAt: serverTimestamp(),
        processedBy: adminUid
      });
      
      // Decrease user balance
      transaction.update(userRef, {
        balance: increment(-withdrawalData.amount),
        totalWithdrawals: increment(withdrawalData.amount)
      });
    });
    
    // Log admin action
    await logAdminAction('approve_withdrawal', {
      withdrawalId,
      uid: withdrawalData.uid,
      amount: withdrawalData.amount,
      adminUid
    });
    
    return { success: true };
  } catch (error) {
    console.error('Approve withdrawal error:', error);
    return { success: false, error: error.message };
  }
};

export const rejectWithdrawal = async (withdrawalId, adminUid, reason = '') => {
  try {
    const withdrawalRef = doc(db, 'withdrawals', withdrawalId);
    const withdrawalSnap = await getDoc(withdrawalRef);
    
    if (!withdrawalSnap.exists()) {
      return { success: false, error: 'Withdrawal not found' };
    }
    
    const withdrawalData = withdrawalSnap.data();
    
    // Prevent double processing
    if (withdrawalData.status !== 'pending') {
      return { success: false, error: 'Withdrawal already processed' };
    }
    
    await updateDoc(withdrawalRef, {
      status: 'rejected',
      processedAt: serverTimestamp(),
      processedBy: adminUid,
      rejectionReason: reason
    });
    
    // Log admin action
    await logAdminAction('reject_withdrawal', {
      withdrawalId,
      uid: withdrawalData.uid,
      amount: withdrawalData.amount,
      adminUid,
      reason
    });
    
    return { success: true };
  } catch (error) {
    console.error('Reject withdrawal error:', error);
    return { success: false, error: error.message };
  }
};

// ============================================
// ADMIN OPERATIONS
// ============================================

export const updateUserStatus = async (uid, status, adminUid) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      isActive: status === 'active',
      isBanned: status === 'banned'
    });
    
    await logAdminAction('update_user_status', {
      targetUid: uid,
      status,
      adminUid
    });
    
    return { success: true };
  } catch (error) {
    console.error('Update user status error:', error);
    return { success: false, error: error.message };
  }
};

export const logAdminAction = async (action, data) => {
  try {
    const logsRef = collection(db, 'admin_logs');
    await addDoc(logsRef, {
      action,
      ...data,
      timestamp: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Log admin action error:', error);
    return { success: false, error: error.message };
  }
};

export const getAdminLogs = async (limitCount = 100) => {
  try {
    const logsRef = collection(db, 'admin_logs');
    const q = query(logsRef, orderBy('timestamp', 'desc'), limit(limitCount));
    const snapshot = await getDocs(q);
    const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, logs };
  } catch (error) {
    console.error('Get admin logs error:', error);
    return { success: false, error: error.message, logs: [] };
  }
};

export const getUserActivity = async (uid) => {
  try {
    const userData = await getUserData(uid);
    const deposits = await getUserDeposits(uid);
    const withdrawals = await getUserWithdrawals(uid);
    
    return {
      success: true,
      activity: {
        user: userData.data,
        deposits: deposits.deposits,
        withdrawals: withdrawals.withdrawals,
        lastLogin: userData.data?.lastLogin,
        lastTransaction: [...deposits.deposits, ...withdrawals.withdrawals]
          .sort((a, b) => b.createdAt - a.createdAt)[0]
      }
    };
  } catch (error) {
    console.error('Get user activity error:', error);
    return { success: false, error: error.message };
  }
};
