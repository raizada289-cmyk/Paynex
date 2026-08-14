# Paynex PRD

## Architecture
- Frontend: React 19 + Tailwind CSS + Firebase SDK
- Database: Firebase Firestore
- Storage: Firebase Storage
- Auth: Firebase Authentication

## Implemented
- [x] Firebase Auth (register/login/logout)
- [x] USDT-based balance (balanceUsdt only)
- [x] Deposits in USDT, withdrawals in INR
- [x] Atomic balance updates on approval (runTransaction)
- [x] Double-processing prevention
- [x] Admin panel with full control
- [x] Real-time listeners (onSnapshot)
- [x] Input validation on all write operations
- [x] Negative balance prevention
- [x] Firestore security rules
- [x] Login self-heal (auto-creates missing Firestore profile)
- [x] Withdrawal accounts in Firestore (per-user, no localStorage)
- [x] Logout clears all local data (no data leak)
- [x] All config in .env (no hardcoded secrets)

## Firestore Security Rules
- File: /app/firestore.rules
- Users read/write own data only
- Users cannot modify balance/admin fields
- Only admin can approve/reject transactions
- Only admin can access admin_logs

## Test Scripts
- /app/tests/e2e_flow_test.js (requires admin auth for approval steps)
- /app/tests/stability_test.js (requires admin auth for approval steps)

## Referral System (restored on main-6)
- [x] Referral code per user (referral_codes/{userId} -> uid), public read for pre-auth verify
- [x] Self-heal: AuthContext creates missing referral_codes mapping on login (idempotent, never overwrites)
- [x] Register: ?ref= link + manual code + Verify (real Firestore lookup); "Referral code verified" / "Invalid referral code"
- [x] 1 USDT signup bonus: credited at user-doc creation ONLY (exactly-once by construction; markers referralBonusCredited/referralBonusUsdt/referredBy/referredByCode)
- [x] 25% commission on EVERY approved deposit, idempotent via referral_commissions/{depositId}
- [x] Referral Dashboard (Profile) + Admin referrals tab, real-time (onSnapshot)

## Admin: raizada289@gmail.com
## Rate: 106 INR = 1 USDT
