# Paynex - USDT to INR Exchange (Demo Mode)

## Problem Statement
Premium, realistic crypto exchange website "Paynex" for selling USDT to receive INR. Runs entirely in demo mode — no real backend/database; everything mocked and persisted via browser localStorage.

## Architecture
- **Frontend Only**: React + Tailwind CSS + Framer Motion
- **State**: localStorage (mock database)
- **Auth**: Mocked (any email/password works, any OTP accepted)
- **External API**: CoinGecko (live price ticker, no key needed)

## Key Files
- `/app/frontend/src/pages/ImprovedHomepage.js` — Homepage with calculator, stats, time-aware animated withdrawal table (UPI/IMPS/CDM distribution)
- `/app/frontend/src/pages/RedesignedDeposit.js` — Deposit with strict UPI/CDM validation
- `/app/frontend/src/pages/Dashboard.js` — User dashboard with reactive balance
- `/app/frontend/src/pages/Profile.js` — User profile with transaction history
- `/app/frontend/src/pages/ImprovedWithdraw.js` — Withdrawal with UPI/IMPS/CDM routing
- `/app/frontend/src/pages/Login.js` — Login with error UI, shake animation, forgot password link
- `/app/frontend/src/pages/Register.js` — Multi-step registration (Name+Email+CAPTCHA → OTP → Password)
- `/app/frontend/src/pages/ForgotPassword.js` — 3-step forgot password flow (Email → OTP → New Password)
- `/app/frontend/src/utils/transactionSimulator.js` — Mock status progression + balance events
- `/app/frontend/src/utils/useBalance.js` — Reactive balance hook via custom events
- `/app/frontend/src/utils/storage.js` — localStorage CRUD wrappers
- `/app/frontend/src/utils/mockData.js` — Mock withdrawal data with weighted method distribution

## Completed Features
- [x] localStorage-based Auth, Profile, Dashboard
- [x] Minimal USDT-to-INR calculator homepage
- [x] Live CoinGecko price ticker
- [x] 4-network deposit system (TRC20, BEP20, ERC20, SOL) with QR codes + 30min timer
- [x] Deposit validation: UPI min 10 USDT, CDM min 500 USDT, red border, shake, disabled button
- [x] Withdrawal system with UPI/IMPS/CDM routing rules
- [x] React Router smooth navigation
- [x] Homepage stats: 9,000+ Transactions, 1,200+ Users, ₹106 rate
- [x] Time-aware animated withdrawal table (Night 10PM-10AM: 20-40s, ₹30k+; Day 10AM-10PM: 2-20s, mixed)
- [x] Withdrawal method distribution: 50% UPI, 35% IMPS, 10-15% CDM with distinct badge colors
- [x] Auto-updating balance system (deposits add, withdrawals deduct, instant via custom events)
- [x] Multi-step Registration: Name+Email+CAPTCHA → OTP verification → Set Password
- [x] Login with error UI: shake animation, red borders, proper error messages
- [x] Forgot Password: 3-step flow (Email → OTP → New Password) with success screen
- [x] Referral system (mock), Draggable chat widget, Mobile bottom nav

## Known Limitations
- "Made with Emergent" watermark is injected by deployment env — cannot be removed
- OTP verification is UI-only (any 6 digits accepted)
- Balance auto-update requires waiting for mock transaction to reach "Completed" status

## Backlog
- No remaining cleanup tasks
