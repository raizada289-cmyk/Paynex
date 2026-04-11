# Paynex PRD - Production Requirements Document

## Original Problem Statement
Import GitHub repository "Paynex" (branch main-3), convert from demo/localStorage to production-ready Firebase system with USDT-based balance logic, real authentication, and full admin control.

## Architecture
- Frontend: React 19 + Tailwind CSS + Firebase SDK
- Backend: FastAPI (minimal, Firebase handles most logic)
- Database: Firebase Firestore
- Storage: Firebase Storage (screenshots)
- Auth: Firebase Authentication

## Core Requirements
1. Registration: Name + Email + Password (NO OTP)
2. Login: Email + Password (unlimited attempts)
3. Forgot Password: Redirects to Telegram support
4. Balance stored in USDT only (balanceUsdt)
5. Deposits in USDT, Withdrawals in INR (converted to USDT)
6. Atomic balance updates on approval
7. Admin panel with full user/transaction control
8. Activity logging in admin_logs collection
9. Real-time transaction history (onSnapshot)

## What's Been Implemented (Jan 2026)
- [x] Firebase Authentication integration
- [x] Firestore user management (balanceUsdt only)
- [x] USDT-based balance system (no INR balance field)
- [x] Deposit system (USDT input, stores amountUsdt + amountInr)
- [x] Withdrawal system (INR input, converts to USDT, validates, stores both)
- [x] Admin panel: users, deposits, withdrawals, balance controls, activity logs
- [x] Transaction approval with automatic atomic balance updates
- [x] Double-processing prevention
- [x] Real-time listeners (onSnapshot) for Profile page
- [x] Homepage restored from GitHub main-3 branch
- [x] Removed all demo/localStorage transaction logic
- [x] Profile shows USDT primary, INR secondary
- [x] Admin shows both INR + USDT everywhere
- [x] Fixed Firestore compound query index issues (client-side sort)
- [x] E2E tested: deposit->approve->balance update->withdraw->approve->balance decrease

## E2E Test Results (Latest)
- Registration: PASS
- Login: PASS
- Deposit creation (20 USDT): PASS
- Deposit approval -> balance +20: PASS
- Withdrawal creation (₹1060 = 10 USDT): PASS
- Balance validation before withdrawal: PASS
- Withdrawal approval -> balance -10: PASS
- Transaction history (real-time): PASS
- Double-processing prevention: PASS
- Profile displays correct balance + history: PASS

## Firestore Collections
- users: balanceUsdt, totalDepositsUsdt, totalWithdrawalsUsdt
- deposits: amountUsdt, amountInr, txId, screenshotUrl, status
- withdrawals: amountUsdt, amountInr, withdrawalDetails, status
- admin_logs: action, targetUid, amountUsdt, amountInr, timestamp

## Admin Credentials
- Email: raizada289@gmail.com
- Access: /admin route

## Conversion Rate
- 106 INR = 1 USDT (Fixed)

## Backlog
- P0: Firebase Admin SDK for password reset (requires backend Cloud Function)
- P1: Email notifications for transaction status changes
- P2: Export transaction reports
- P2: Advanced analytics dashboard
