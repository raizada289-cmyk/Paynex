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
- [x] Firestore security rules created
- [x] Stability tested: 17/17 edge cases pass
- [x] E2E tested: 14/14 flow steps pass

## Firestore Security Rules
File: /app/firestore.rules (deploy in Firebase Console)

## Test Scripts
- /app/tests/e2e_flow_test.js - Full deposit/approval/withdrawal flow
- /app/tests/stability_test.js - 17 edge case tests

## Admin: raizada289@gmail.com
## Rate: 106 INR = 1 USDT

## Backlog
- P0: Deploy firestore.rules to Firebase Console
- P0: Firebase Admin SDK for password reset
- P1: Email notifications on status change
- P2: Export reports
