# Paynex - USDT to INR Exchange (Demo Mode)

## Problem Statement
Premium, realistic crypto exchange website "Paynex" for selling USDT to receive INR. Runs entirely in demo mode — no real backend/database; everything mocked and persisted via browser localStorage.

## Architecture
- **Frontend Only**: React + Tailwind CSS + Framer Motion
- **State**: localStorage (mock database)
- **Auth**: Mocked (any email/password works)
- **External API**: CoinGecko (live price ticker, no key needed)

## Key Files
- `/app/frontend/src/pages/ImprovedHomepage.js` — Homepage with calculator, stats, time-aware animated withdrawal table
- `/app/frontend/src/pages/RedesignedDeposit.js` — Deposit with strict UPI/CDM validation, shake animation, red borders
- `/app/frontend/src/pages/Dashboard.js` — User dashboard with reactive balance
- `/app/frontend/src/pages/Profile.js` — User profile with transaction history
- `/app/frontend/src/pages/ImprovedWithdraw.js` — Withdrawal with UPI/IMPS/CDM routing
- `/app/frontend/src/utils/transactionSimulator.js` — Mock status progression + balance events
- `/app/frontend/src/utils/useBalance.js` — Reactive balance hook via custom events
- `/app/frontend/src/utils/storage.js` — localStorage CRUD wrappers
- `/app/frontend/src/utils/mockData.js` — Mock withdrawal data generation

## Completed Features
- [x] localStorage-based Auth, Profile, Dashboard
- [x] Minimal USDT-to-INR calculator homepage
- [x] Live CoinGecko price ticker
- [x] 4-network deposit system (TRC20, BEP20, ERC20, SOL) with QR codes + 30min timer
- [x] Withdrawal system with UPI/IMPS/CDM routing rules
- [x] React Router smooth navigation
- [x] Homepage stats: 9,000+ Transactions, 1,200+ Users, ₹106 rate (3 cards)
- [x] Time-aware animated withdrawal table (Night 10PM-10AM: 20-40s, ₹30k+; Day 10AM-10PM: 2-20s, mixed)
- [x] Auto-updating balance system (deposits add, withdrawals deduct, instant via custom events)
- [x] Deposit validation: UPI min 10 USDT, CDM min 500 USDT, red border, shake, disabled button
- [x] Referral system (mock)
- [x] Draggable chat widget, Mobile bottom nav

## Known Limitations
- "Made with Emergent" watermark is injected by deployment env — cannot be removed from frontend code
- Balance auto-update requires waiting for mock transaction to reach "Completed" status

## Backlog
- No remaining cleanup tasks — orphan homepage files already removed
