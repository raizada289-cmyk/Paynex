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
  addDoc,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../lib/firebase';

// ============================================
// USER OPERATIONS
// ============================================

export const createUser = async (uid, userData, options = {}) => {
  try {
    const userRef = doc(db, 'users', uid);

    // One-time referral signup bonus. Security rules allow a normal user to set
    // balanceUsdt ONLY at document creation (never on update), so crediting the
    // bonus here is inherently EXACTLY-ONCE and cannot be re-triggered by a page
    // refresh, a retry, or a session restore (the profile is created only once).
    const bonusUsdt = (options.signupBonusUsdt && options.signupBonusUsdt > 0)
      ? parseFloat(Number(options.signupBonusUsdt).toFixed(4))
      : 0;

    const profile = {
      uid: uid,
      name: userData.name || '',
      email: userData.email || '',
      userId: userData.userId || '',
      balanceUsdt: bonusUsdt,
      totalDepositsUsdt: 0,
      totalWithdrawalsUsdt: 0,
      isAdmin: false,
      isActive: true,
      isBanned: false,
      withdrawalAccounts: [],
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp()
    };

    if (bonusUsdt > 0) {
      // Server-controlled markers proving the bonus was granted (idempotency record).
      profile.referralBonusCredited = true;
      profile.referralBonusUsdt = bonusUsdt;
      if (options.referrerUid) profile.referredBy = options.referrerUid;
      if (options.referrerUserId) profile.referredByCode = options.referrerUserId;
    }

    await setDoc(userRef, profile);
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

// Self-heal: ensure Firestore profile exists after login (with retry)
export const ensureUserProfile = async (firebaseUser, retries = 3) => {
  const userRef = doc(db, 'users', firebaseUser.uid);

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return { success: true, data: userSnap.data(), created: false };
      }
    } catch (error) {
      console.warn(`ensureUserProfile: read attempt ${attempt} failed:`, error.message);
    }

    // Not found yet — wait before retry (profile may still be propagating)
    if (attempt < retries) {
      await new Promise(r => setTimeout(r, 500));
      continue;
    }

    // All reads exhausted — auto-create the profile
    try {
      const profile = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || '',
        email: firebaseUser.email || '',
        userId: `PX${Math.floor(10000 + Math.random() * 90000)}`,
        balanceUsdt: 0,
        totalDepositsUsdt: 0,
        totalWithdrawalsUsdt: 0,
        isAdmin: false,
        isActive: true,
        isBanned: false,
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      };
      await setDoc(userRef, profile);
      return { success: true, data: profile, created: true };
    } catch (createErr) {
      console.error('ensureUserProfile: auto-create failed:', createErr.message);
      return { success: false, error: createErr.message };
    }
  }

  return { success: false, error: 'Unable to load profile after retries' };
};

// ============================================
// WITHDRAWAL ACCOUNTS (separate collection)
// ============================================

export const getUserAccounts = async (uid) => {
  try {
    const accountsRef = collection(db, 'user_accounts');
    const q = query(accountsRef, where('uid', '==', uid));
    const snapshot = await getDocs(q);
    const accounts = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    return { success: true, accounts };
  } catch (error) {
    console.error('Get accounts error:', error);
    return { success: true, accounts: [] };
  }
};

export const addUserAccount = async (uid, account) => {
  try {
    const accountsRef = collection(db, 'user_accounts');
    const newAccount = {
      ...account,
      uid,
      createdAt: new Date().toISOString()
    };
    const docRef = await addDoc(accountsRef, newAccount);
    // Re-fetch all accounts for this user
    const q = query(accountsRef, where('uid', '==', uid));
    const snapshot = await getDocs(q);
    const accounts = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    return { success: true, account: { id: docRef.id, ...newAccount }, accounts };
  } catch (error) {
    console.error('Add account error:', error);
    if (error.code === 'permission-denied') {
      return { success: false, error: 'Please deploy updated Firestore rules. See /app/firestore.rules' };
    }
    return { success: false, error: error.message };
  }
};

export const deleteUserAccount = async (uid, accountId) => {
  try {
    const accountRef = doc(db, 'user_accounts', accountId);
    const { deleteDoc } = await import('firebase/firestore');
    await deleteDoc(accountRef);
    // Re-fetch remaining accounts
    const accountsRef = collection(db, 'user_accounts');
    const q = query(accountsRef, where('uid', '==', uid));
    const snapshot = await getDocs(q);
    const accounts = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    return { success: true, accounts };
  } catch (error) {
    console.error('Delete account error:', error);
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
    const q = query(usersRef, limit(200));
    const snapshot = await getDocs(q);
    const users = snapshot.docs
      .map(doc => ({ uid: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() || 0;
        const tb = b.createdAt?.toMillis?.() || 0;
        return tb - ta;
      });
    return { success: true, users };
  } catch (error) {
    console.error('Get all users error:', error);
    return { success: false, error: error.message, users: [] };
  }
};

export const searchUsers = async (searchTerm) => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, limit(200));
    const snapshot = await getDocs(q);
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

export const updateBalance = async (uid, amountUsdt, type = 'set', reason = '') => {
  try {
    if (!uid || typeof uid !== 'string') return { success: false, error: 'Invalid user' };
    const parsed = parseFloat(amountUsdt);
    if (isNaN(parsed) || parsed < 0) return { success: false, error: 'Invalid amount' };
    
    const userRef = doc(db, 'users', uid);
    // Round to 4 decimal places to avoid floating point issues
    const rounded = parseFloat(parsed.toFixed(4));
    
    if (type === 'set') {
      await updateDoc(userRef, { balanceUsdt: rounded });
    } else if (type === 'increase') {
      await updateDoc(userRef, { balanceUsdt: increment(rounded) });
    } else if (type === 'decrease') {
      // Verify balance before decreasing
      const snap = await getDoc(userRef);
      const currentBal = snap.data()?.balanceUsdt || 0;
      if (currentBal < rounded) return { success: false, error: 'Cannot decrease below zero' };
      await updateDoc(userRef, { balanceUsdt: increment(-rounded) });
    }
    
    await logAdminAction('balance_update', {
      targetUid: uid,
      amountUsdt: rounded,
      amountInr: parseFloat((rounded * 115).toFixed(2)),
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
      const usdt = result.data.balanceUsdt || 0;
      return { 
        success: true, 
        balance: usdt,
        balanceUsdt: usdt,
        balanceInr: parseFloat((usdt * 115).toFixed(2))
      };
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
    // Input validation
    if (!uid || typeof uid !== 'string') return { success: false, error: 'Invalid user' };
    const amt = parseFloat(depositData.amountUsdt);
    if (!amt || isNaN(amt) || amt <= 0) return { success: false, error: 'Invalid deposit amount' };
    if (!depositData.txId || typeof depositData.txId !== 'string' || depositData.txId.trim().length === 0) {
      return { success: false, error: 'Transaction ID is required' };
    }

    const depositsRef = collection(db, 'deposits');
    const deposit = {
      uid,
      ...depositData,
      amountUsdt: parseFloat(amt.toFixed(4)),
      amountInr: parseFloat((amt * 115).toFixed(2)),
      status: 'pending',
      createdAt: serverTimestamp(),
      processedAt: null,
      processedBy: null
    };
    const docRef = await addDoc(depositsRef, deposit);

    // Best-effort: if this user was referred, mark their referral as deposit-pending (real-time for referrer)
    try {
      const relRef = doc(db, 'referrals', uid);
      const relSnap = await getDoc(relRef);
      if (relSnap.exists()) {
        const rel = relSnap.data();
        const patch = {
          status: 'deposit_pending',
          pendingDepositInr: deposit.amountInr,
          pendingDepositUsdt: deposit.amountUsdt,
          hasSubmittedDeposit: true,
          lastActivityAt: serverTimestamp(),
        };
        if (!rel.firstDepositAt) {
          patch.firstDepositAt = serverTimestamp();
          patch.firstDepositInr = deposit.amountInr;
          patch.firstDepositUsdt = deposit.amountUsdt;
          patch.firstDepositStatus = 'pending';
        }
        await updateDoc(relRef, patch);
      }
    } catch (refErr) {
      console.warn('referral pending update skipped:', refErr.message);
    }

    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Create deposit error:', error);
    return { success: false, error: error.message };
  }
};

export const createWithdrawal = async (uid, withdrawalData) => {
  try {
    // Input validation
    if (!uid || typeof uid !== 'string') return { success: false, error: 'Invalid user' };
    const amtUsdt = parseFloat(withdrawalData.amountUsdt);
    const amtInr = parseFloat(withdrawalData.amountInr);
    if (!amtUsdt || isNaN(amtUsdt) || amtUsdt <= 0) return { success: false, error: 'Invalid withdrawal amount' };
    if (!amtInr || isNaN(amtInr) || amtInr <= 0) return { success: false, error: 'Invalid INR amount' };

    // Check balance first (now in USDT)
    const balanceResult = await getUserBalance(uid);
    if (!balanceResult.success) {
      return { success: false, error: 'Failed to check balance' };
    }
    
    const roundedUsdt = parseFloat(amtUsdt.toFixed(4));
    
    if (balanceResult.balanceUsdt < roundedUsdt) {
      return { 
        success: false, 
        error: `Insufficient balance. Maximum available: ${balanceResult.balanceUsdt.toFixed(2)} USDT` 
      };
    }
    
    const withdrawalsRef = collection(db, 'withdrawals');
    const withdrawal = {
      uid,
      ...withdrawalData,
      amountUsdt: roundedUsdt,
      amountInr: parseFloat(amtInr.toFixed(2)),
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
    const q = query(depositsRef, where('uid', '==', uid));
    const snapshot = await getDocs(q);
    const deposits = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() || 0;
        const tb = b.createdAt?.toMillis?.() || 0;
        return tb - ta;
      });
    return { success: true, deposits };
  } catch (error) {
    console.error('Get user deposits error:', error);
    return { success: false, error: error.message, deposits: [] };
  }
};

export const getUserWithdrawals = async (uid) => {
  try {
    const withdrawalsRef = collection(db, 'withdrawals');
    const q = query(withdrawalsRef, where('uid', '==', uid));
    const snapshot = await getDocs(q);
    const withdrawals = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() || 0;
        const tb = b.createdAt?.toMillis?.() || 0;
        return tb - ta;
      });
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
      q = query(depositsRef, where('status', '==', statusFilter), limit(200));
    } else {
      q = query(depositsRef, limit(200));
    }
    const snapshot = await getDocs(q);
    const deposits = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() || 0;
        const tb = b.createdAt?.toMillis?.() || 0;
        return tb - ta;
      });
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
      q = query(withdrawalsRef, where('status', '==', statusFilter), limit(200));
    } else {
      q = query(withdrawalsRef, limit(200));
    }
    const snapshot = await getDocs(q);
    const withdrawals = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() || 0;
        const tb = b.createdAt?.toMillis?.() || 0;
        return tb - ta;
      });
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
    
    // Use transaction to ensure atomicity (deposit credit + referral commission)
    await runTransaction(db, async (transaction) => {
      const userRef = doc(db, 'users', depositData.uid);
      const userSnap = await transaction.get(userRef);
      if (!userSnap.exists()) {
        throw new Error('User not found');
      }

      // ---- Referral READS (must happen before any writes) ----
      const relRef = doc(db, 'referrals', depositData.uid);
      const relSnap = await transaction.get(relRef);
      let doCommission = false, referrerRef = null, relData = null, referrerUid = null;
      const commissionRef = doc(db, 'referral_commissions', depositId);
      if (relSnap.exists() && relSnap.data().referrerUid) {
        relData = relSnap.data();
        referrerUid = relData.referrerUid;
        const commissionSnap = await transaction.get(commissionRef);
        referrerRef = doc(db, 'users', referrerUid);
        const referrerSnap = await transaction.get(referrerRef);
        // Idempotent: only pay once per depositId, and only if referrer exists
        if (!commissionSnap.exists() && referrerSnap.exists()) {
          doCommission = true;
        }
      }

      const amountUsdt = parseFloat((depositData.amountUsdt || 0).toFixed(4));
      const amountInr = parseFloat((depositData.amountInr || (amountUsdt * 115)).toFixed(2));

      // ---- WRITES ----
      transaction.update(depositRef, {
        status: 'approved',
        processedAt: serverTimestamp(),
        processedBy: adminUid
      });
      transaction.update(userRef, {
        balanceUsdt: increment(amountUsdt),
        totalDepositsUsdt: increment(amountUsdt)
      });

      if (doCommission) {
        const commissionUsdt = parseFloat((amountUsdt * REFERRAL_RATE).toFixed(4));
        const commissionInr = parseFloat((amountInr * REFERRAL_RATE).toFixed(2));

        // Credit referrer balance + earnings
        transaction.update(referrerRef, {
          balanceUsdt: increment(commissionUsdt),
          totalReferralEarningsUsdt: increment(commissionUsdt),
          totalReferralEarningsInr: increment(commissionInr),
        });

        // Commission record (docId == depositId => no duplicate for same deposit)
        transaction.set(commissionRef, {
          depositId,
          referrerUid,
          referrerUserId: relData.referrerUserId || '',
          referredUid: depositData.uid,
          referredUserId: relData.referredUserId || '',
          referredName: relData.referredName || '',
          depositAmountUsdt: amountUsdt,
          depositAmountInr: amountInr,
          commissionRate: 25,
          commissionUsdt,
          commissionInr,
          depositStatus: 'approved',
          createdAt: serverTimestamp(),
        });

        // Update referral relationship aggregates
        const relPatch = {
          status: 'referral_successful',
          depositCount: increment(1),
          totalApprovedUsdt: increment(amountUsdt),
          totalApprovedInr: increment(amountInr),
          totalCommissionUsdt: increment(commissionUsdt),
          totalCommissionInr: increment(commissionInr),
          pendingDepositInr: 0,
          pendingDepositUsdt: 0,
          lastActivityAt: serverTimestamp(),
        };
        if (relData.firstDepositStatus !== 'approved') {
          relPatch.firstDepositStatus = 'approved';
          if (!relData.firstDepositInr) {
            relPatch.firstDepositInr = amountInr;
            relPatch.firstDepositUsdt = amountUsdt;
          }
        }
        transaction.update(relRef, relPatch);
      }
    });
    
    // Log admin action
    await logAdminAction('approve_deposit', {
      depositId,
      uid: depositData.uid,
      amountUsdt: depositData.amountUsdt,
      amountInr: depositData.amountInr,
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

    // Best-effort: clear pending state on referral record (no commission for rejected)
    try {
      const relRef = doc(db, 'referrals', depositData.uid);
      const relSnap = await getDoc(relRef);
      if (relSnap.exists()) {
        const rel = relSnap.data();
        await updateDoc(relRef, {
          status: rel.depositCount > 0 ? 'referral_successful' : 'registration_complete',
          pendingDepositInr: 0,
          pendingDepositUsdt: 0,
          firstDepositStatus: rel.firstDepositStatus === 'pending' ? 'rejected' : (rel.firstDepositStatus || null),
          lastActivityAt: serverTimestamp(),
        });
      }
    } catch (refErr) {
      console.warn('referral reject update skipped:', refErr.message);
    }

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
      
      // Withdrawal stores amountUsdt (converted from INR at submit time)
      const amountUsdt = parseFloat((withdrawalData.amountUsdt || 0).toFixed(4));
      const userBalanceUsdt = userData.balanceUsdt || 0;
      
      if (userBalanceUsdt < amountUsdt) {
        throw new Error('Insufficient balance');
      }
      
      // Update withdrawal status
      transaction.update(withdrawalRef, {
        status: 'approved',
        processedAt: serverTimestamp(),
        processedBy: adminUid
      });
      
      // Decrease user balanceUsdt only
      transaction.update(userRef, {
        balanceUsdt: increment(-amountUsdt),
        totalWithdrawalsUsdt: increment(amountUsdt)
      });
    });
    
    // Log admin action
    await logAdminAction('approve_withdrawal', {
      withdrawalId,
      uid: withdrawalData.uid,
      amountUsdt: withdrawalData.amountUsdt,
      amountInr: withdrawalData.amountInr,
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


// ============================================
// REAL-TIME LISTENERS (onSnapshot)
// ============================================

export const listenToUserDeposits = (uid, callback) => {
  const depositsRef = collection(db, 'deposits');
  const q = query(depositsRef, where('uid', '==', uid));
  
  return onSnapshot(q, (snapshot) => {
    const deposits = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() || 0;
        const tb = b.createdAt?.toMillis?.() || 0;
        return tb - ta;
      });
    callback(deposits);
  }, (error) => {
    console.error('Deposits listener error:', error);
    callback([]);
  });
};

export const listenToUserWithdrawals = (uid, callback) => {
  const withdrawalsRef = collection(db, 'withdrawals');
  const q = query(withdrawalsRef, where('uid', '==', uid));
  
  return onSnapshot(q, (snapshot) => {
    const withdrawals = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() || 0;
        const tb = b.createdAt?.toMillis?.() || 0;
        return tb - ta;
      });
    callback(withdrawals);
  }, (error) => {
    console.error('Withdrawals listener error:', error);
    callback([]);
  });
};

export const listenToUserBalance = (uid, callback) => {
  const userRef = doc(db, 'users', uid);
  
  return onSnapshot(userRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data();
      callback(data.balanceUsdt || 0);
    }
  }, (error) => {
    console.error('Balance listener error:', error);
  });
};


// ─── Admin Broadcast / Announcements ─────────────────
// Requires firestore.rules to allow: read if signed-in, write if admin,
// on the "broadcasts" collection. Fails gracefully if not yet published.
export const createBroadcast = async (uid, message) => {
  try {
    const broadcastsRef = collection(db, 'broadcasts');
    const docRef = await addDoc(broadcastsRef, {
      message,
      active: true,
      createdBy: uid,
      createdAt: serverTimestamp(),
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('createBroadcast error:', error);
    return { success: false, error: error.message };
  }
};

export const stopBroadcasts = async () => {
  try {
    const broadcastsRef = collection(db, 'broadcasts');
    const q = query(broadcastsRef, where('active', '==', true));
    const snap = await getDocs(q);
    await Promise.all(snap.docs.map((d) => updateDoc(doc(db, 'broadcasts', d.id), { active: false })));
    return { success: true };
  } catch (error) {
    console.error('stopBroadcasts error:', error);
    return { success: false, error: error.message };
  }
};

// Listen to the newest active broadcast. Returns unsubscribe fn.
export const listenToActiveBroadcast = (callback) => {
  const broadcastsRef = collection(db, 'broadcasts');
  const q = query(broadcastsRef, where('active', '==', true));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
    callback(items[0] || null);
  }, (error) => {
    console.error('Broadcast listener error (rules may need publishing):', error);
    callback(null);
  });
};


// ============================================
// REFERRAL SYSTEM (25% commission on EVERY approved deposit)
// All writes are best-effort: if rules aren't published yet they fail
// gracefully WITHOUT breaking signup/deposit.
// ============================================

const REFERRAL_RATE = 0.25; // 25%

// Create the caller's own public referral-code mapping (code -> uid).
export const createReferralCode = async (uid, userId) => {
  try {
    if (!uid || !userId) return { success: false };
    const codeRef = doc(db, 'referral_codes', userId);
    const existing = await getDoc(codeRef);
    if (existing.exists()) return { success: true };
    await setDoc(codeRef, { uid, userId });
    return { success: true };
  } catch (error) {
    console.warn('createReferralCode (rules may need publishing):', error.message);
    return { success: false, error: error.message };
  }
};

// Resolve a referral code (userId like PX50499) to its owner {uid, userId}.
export const resolveReferralCode = async (code) => {
  try {
    if (!code) return null;
    const snap = await getDoc(doc(db, 'referral_codes', code));
    return snap.exists() ? snap.data() : null;
  } catch (error) {
    console.warn('resolveReferralCode:', error.message);
    return null;
  }
};

// Called at signup: record the referrer->referred relationship (once).
export const createReferralRelationship = async (referred, referrer) => {
  try {
    if (!referred?.uid || !referrer?.uid) return { success: false };
    if (referred.uid === referrer.uid) return { success: false, error: 'self-referral' };
    const relRef = doc(db, 'referrals', referred.uid);
    // IMPORTANT: Do NOT getDoc() this reference before creating it.
    // The referrals READ rule dereferences `resource.data.referrerUid`, which ERRORS
    // (→ permission-denied) when the document does not exist yet. That thrown error was
    // aborting relationship creation, so the referrer's dashboard never saw the new user.
    // The doc id IS the referred user's uid, so it is created exactly once at signup;
    // no-overwrite / immutability is still enforced by the Firestore security rules
    // (the referred user cannot change the referrer link or any financial totals).
    await setDoc(relRef, {
      referrerUid: referrer.uid,
      referrerUserId: referrer.userId || '',
      referredUid: referred.uid,
      referredUserId: referred.userId || '',
      referredName: referred.name || '',
      status: 'registered',
      hasSubmittedDeposit: false,
      pendingDepositInr: 0,
      pendingDepositUsdt: 0,
      firstDepositAt: null,
      firstDepositInr: 0,
      firstDepositUsdt: 0,
      firstDepositStatus: null,
      depositCount: 0,
      totalApprovedInr: 0,
      totalApprovedUsdt: 0,
      totalCommissionInr: 0,
      totalCommissionUsdt: 0,
      registeredAt: serverTimestamp(),
      lastActivityAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    console.warn('createReferralRelationship (rules may need publishing):', error.message);
    return { success: false, error: error.message };
  }
};

// Real-time list of people the given user referred.
export const listenReferrals = (referrerUid, callback) => {
  try {
    const q = query(collection(db, 'referrals'), where('referrerUid', '==', referrerUid));
    return onSnapshot(q, (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.registeredAt?.toMillis?.() || 0) - (a.registeredAt?.toMillis?.() || 0));
      callback(items);
    }, (error) => { console.warn('listenReferrals (rules?):', error.message); callback([]); });
  } catch (e) { callback([]); return () => {}; }
};

// Real-time commission history for the given referrer.
export const listenReferralCommissions = (referrerUid, callback) => {
  try {
    const q = query(collection(db, 'referral_commissions'), where('referrerUid', '==', referrerUid));
    return onSnapshot(q, (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      callback(items);
    }, (error) => { console.warn('listenReferralCommissions (rules?):', error.message); callback([]); });
  } catch (e) { callback([]); return () => {}; }
};

// Admin: all referral relationships (read-only view).
export const getAllReferrals = async () => {
  try {
    const snap = await getDocs(query(collection(db, 'referrals'), limit(500)));
    const referrals = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return { success: true, referrals };
  } catch (error) {
    return { success: false, error: error.message, referrals: [] };
  }
};

// Admin: all commission records (read-only view).
export const getAllCommissions = async () => {
  try {
    const snap = await getDocs(query(collection(db, 'referral_commissions'), limit(500)));
    const commissions = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return { success: true, commissions };
  } catch (error) {
    return { success: false, error: error.message, commissions: [] };
  }
};
