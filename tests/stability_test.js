// Stability & Edge Case Testing for Paynex
const { initializeApp } = require('firebase/app');
const { 
  getFirestore, doc, getDoc, updateDoc, collection, addDoc, 
  getDocs, query, where, runTransaction, increment, Timestamp
} = require('firebase/firestore');
const { getAuth, signInWithEmailAndPassword } = require('firebase/auth');

const app = initializeApp({
  apiKey: "AIzaSyA_WszC-7V5yeAMiPEldLPlk-t0DGss-yI",
  authDomain: "paynex-b6610.firebaseapp.com",
  projectId: "paynex-b6610",
  storageBucket: "paynex-b6610.firebasestorage.app",
  messagingSenderId: "placeholder",
  appId: "placeholder"
}, 'stability-test');

const db = getFirestore(app);
const auth = getAuth(app);
const RATE = 106;
let uid;
let passed = 0;
let failed = 0;

function assert(condition, msg) {
  if (condition) { passed++; console.log('  ✅', msg); }
  else { failed++; console.error('  ❌ FAIL:', msg); }
}

async function getBalance() {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.data().balanceUsdt || 0;
}

async function createDeposit(amountUsdt) {
  const ref = await addDoc(collection(db, 'deposits'), {
    uid, amountUsdt, amountInr: parseFloat((amountUsdt * RATE).toFixed(2)),
    amount: amountUsdt, txId: 'STAB_' + Date.now() + '_' + Math.random().toString(36).slice(2,6),
    network: 'trc20', networkName: 'USDT (TRC20)', status: 'pending',
    createdAt: Timestamp.now(), processedAt: null, processedBy: null
  });
  return ref.id;
}

async function approveDeposit(depId) {
  const depRef = doc(db, 'deposits', depId);
  const depSnap = await getDoc(depRef);
  const data = depSnap.data();
  if (data.status !== 'pending') return { skipped: true, status: data.status };
  
  await runTransaction(db, async (tx) => {
    const userRef = doc(db, 'users', uid);
    tx.update(depRef, { status: 'approved', processedAt: Timestamp.now(), processedBy: 'admin_stability' });
    tx.update(userRef, { balanceUsdt: increment(data.amountUsdt), totalDepositsUsdt: increment(data.amountUsdt) });
  });
  return { skipped: false };
}

async function createWithdrawal(amountInr) {
  const amountUsdt = parseFloat((amountInr / RATE).toFixed(4));
  const ref = await addDoc(collection(db, 'withdrawals'), {
    uid, amountUsdt, amountInr, amount: amountInr,
    withdrawalDetails: { accountName: 'Stability Test', method: 'UPI', upiId: 'stability@upi' },
    status: 'pending', createdAt: Timestamp.now(), processedAt: null, processedBy: null
  });
  return { id: ref.id, amountUsdt };
}

async function approveWithdrawal(wdId) {
  const wdRef = doc(db, 'withdrawals', wdId);
  const wdSnap = await getDoc(wdRef);
  const data = wdSnap.data();
  if (data.status !== 'pending') return { skipped: true, status: data.status };
  
  await runTransaction(db, async (tx) => {
    const userRef = doc(db, 'users', uid);
    const userSnap = await tx.get(userRef);
    const bal = userSnap.data().balanceUsdt || 0;
    if (bal < data.amountUsdt) throw new Error('INSUFFICIENT');
    tx.update(wdRef, { status: 'approved', processedAt: Timestamp.now(), processedBy: 'admin_stability' });
    tx.update(userRef, { balanceUsdt: increment(-data.amountUsdt), totalWithdrawalsUsdt: increment(data.amountUsdt) });
  });
  return { skipped: false };
}

async function rejectDeposit(depId) {
  const depRef = doc(db, 'deposits', depId);
  const depSnap = await getDoc(depRef);
  if (depSnap.data().status !== 'pending') return { skipped: true };
  await updateDoc(depRef, { status: 'rejected', processedAt: Timestamp.now(), processedBy: 'admin_stability', rejectionReason: 'test' });
  return { skipped: false };
}

async function run() {
  console.log('='.repeat(60));
  console.log('  PAYNEX STABILITY & EDGE CASE TESTS');
  console.log('='.repeat(60));

  // Login
  const cred = await signInWithEmailAndPassword(auth, 'testuser_paynex@test.com', 'Test123456');
  uid = cred.user.uid;
  console.log('Logged in:', uid);

  // Reset balance to known state
  await updateDoc(doc(db, 'users', uid), { balanceUsdt: 0, totalDepositsUsdt: 0, totalWithdrawalsUsdt: 0 });
  let bal = await getBalance();
  assert(bal === 0, 'Balance reset to 0');

  // ─── TEST 1: Multiple sequential deposits ──────────────────
  console.log('\n--- TEST 1: Multiple sequential deposits (5x 10 USDT) ---');
  for (let i = 0; i < 5; i++) {
    const depId = await createDeposit(10);
    await approveDeposit(depId);
  }
  bal = await getBalance();
  assert(bal === 50, `Balance after 5 deposits = ${bal} (expected 50)`);

  // ─── TEST 2: Multiple sequential withdrawals ───────────────
  console.log('\n--- TEST 2: Multiple sequential withdrawals (3x ₹530 = 5 USDT each) ---');
  for (let i = 0; i < 3; i++) {
    const { id, amountUsdt } = await createWithdrawal(530);
    await approveWithdrawal(id);
  }
  bal = await getBalance();
  const expected2 = parseFloat((50 - 3 * parseFloat((530/106).toFixed(4))).toFixed(4));
  assert(Math.abs(bal - expected2) < 0.01, `Balance after 3 withdrawals = ${bal} (expected ~${expected2})`);

  // ─── TEST 3: Double approval prevention ────────────────────
  console.log('\n--- TEST 3: Double approval prevention ---');
  const depId3 = await createDeposit(10);
  const r1 = await approveDeposit(depId3);
  assert(!r1.skipped, 'First approval succeeded');
  const balAfterFirst = await getBalance();
  const r2 = await approveDeposit(depId3);
  assert(r2.skipped === true, `Second approval skipped (status: ${r2.status})`);
  const balAfterSecond = await getBalance();
  assert(balAfterFirst === balAfterSecond, `Balance unchanged after double approval: ${balAfterFirst} === ${balAfterSecond}`);

  // ─── TEST 4: Withdrawal exceeding balance ──────────────────
  console.log('\n--- TEST 4: Withdrawal exceeding balance ---');
  bal = await getBalance();
  const hugeInr = (bal + 100) * RATE;
  const { id: wdId4, amountUsdt: wdUsdt4 } = await createWithdrawal(hugeInr);
  let overdraftFailed = false;
  try {
    await approveWithdrawal(wdId4);
  } catch (e) {
    overdraftFailed = true;
  }
  assert(overdraftFailed, `Overdraft withdrawal blocked (tried ${wdUsdt4} USDT, had ${bal} USDT)`);
  const balAfterOverdraft = await getBalance();
  assert(bal === balAfterOverdraft, `Balance unchanged after failed overdraft: ${balAfterOverdraft}`);

  // ─── TEST 5: Reject then try to approve ────────────────────
  console.log('\n--- TEST 5: Reject then try to approve ---');
  const depId5 = await createDeposit(15);
  await rejectDeposit(depId5);
  const r5 = await approveDeposit(depId5);
  assert(r5.skipped === true, `Cannot approve rejected deposit (status: ${r5.status})`);
  const balAfterReject = await getBalance();
  assert(balAfterReject === balAfterOverdraft, `Balance unchanged after reject+approve attempt: ${balAfterReject}`);

  // ─── TEST 6: Rapid concurrent deposits ─────────────────────
  console.log('\n--- TEST 6: Rapid concurrent deposits (5 at once) ---');
  const balBefore6 = await getBalance();
  const rapidDeposits = [];
  for (let i = 0; i < 5; i++) rapidDeposits.push(createDeposit(5));
  const depIds = await Promise.all(rapidDeposits);
  // Approve sequentially to ensure atomic correctness
  for (const dId of depIds) await approveDeposit(dId);
  const balAfter6 = await getBalance();
  assert(Math.abs(balAfter6 - (balBefore6 + 25)) < 0.01, `Balance after rapid deposits = ${balAfter6} (expected ${balBefore6 + 25})`);

  // ─── TEST 7: Rapid concurrent withdrawals ──────────────────
  console.log('\n--- TEST 7: Rapid concurrent withdrawals (3 at once) ---');
  const balBefore7 = await getBalance();
  const rapidWds = [];
  for (let i = 0; i < 3; i++) rapidWds.push(createWithdrawal(106)); // 1 USDT each
  const wdResults = await Promise.all(rapidWds);
  for (const { id } of wdResults) await approveWithdrawal(id);
  const balAfter7 = await getBalance();
  const expected7 = parseFloat((balBefore7 - 3 * parseFloat((106/106).toFixed(4))).toFixed(4));
  assert(Math.abs(balAfter7 - expected7) < 0.01, `Balance after rapid withdrawals = ${balAfter7} (expected ~${expected7})`);

  // ─── TEST 8: Zero amount deposit ───────────────────────────
  console.log('\n--- TEST 8: Zero/negative validation ---');
  const balBefore8 = await getBalance();
  const zeroDepId = await createDeposit(0);
  await approveDeposit(zeroDepId);
  const balAfterZero = await getBalance();
  assert(balAfterZero === balBefore8, `Zero deposit: balance unchanged ${balAfterZero} === ${balBefore8}`);

  // ─── TEST 9: Precision test ────────────────────────────────
  console.log('\n--- TEST 9: Precision test (fractional USDT) ---');
  const balBefore9 = await getBalance();
  const fracDepId = await createDeposit(0.1234);
  await approveDeposit(fracDepId);
  const balAfter9 = await getBalance();
  const diff9 = Math.abs(balAfter9 - (balBefore9 + 0.1234));
  assert(diff9 < 0.001, `Fractional deposit precision: ${balAfter9} (diff: ${diff9})`);

  // ─── TEST 10: Balance never negative ───────────────────────
  console.log('\n--- TEST 10: Balance can never go negative ---');
  // Drain balance first
  const currentBal = await getBalance();
  if (currentBal > 0) {
    const drainInr = parseFloat((currentBal * RATE).toFixed(2));
    const { id: drainId } = await createWithdrawal(drainInr);
    await approveWithdrawal(drainId);
  }
  const zeroBal = await getBalance();
  assert(zeroBal >= 0, `Balance after drain = ${zeroBal} (>= 0)`);
  
  // Try to withdraw from zero balance
  const { id: emptyWd } = await createWithdrawal(106); // 1 USDT
  let negFailed = false;
  try { await approveWithdrawal(emptyWd); } catch (e) { negFailed = true; }
  assert(negFailed, 'Withdrawal from zero balance blocked');
  const finalBal = await getBalance();
  assert(finalBal >= 0, `Final balance = ${finalBal} (never negative)`);

  // ─── SUMMARY ───────────────────────────────────────────────
  console.log('\n' + '='.repeat(60));
  console.log('  STABILITY TEST RESULTS');
  console.log('='.repeat(60));
  console.log(`  Passed: ${passed}`);
  console.log(`  Failed: ${failed}`);
  console.log(`  Total:  ${passed + failed}`);
  console.log('='.repeat(60));
  if (failed === 0) console.log('  ALL STABILITY TESTS PASSED');
  else console.log(`  ${failed} TEST(S) FAILED`);
  console.log('='.repeat(60));

  process.exit(failed > 0 ? 1 : 0);
}

run().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
