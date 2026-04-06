# Paynex - USDT to INR Exchange (Demo Mode)

## Problem Statement
Premium, realistic crypto exchange website "Paynex" for selling USDT to receive INR. Runs entirely in demo mode — no real backend/database; everything mocked and persisted via browser localStorage.

## Architecture
- **Frontend Only**: React + Tailwind CSS + Framer Motion
- **State**: localStorage (mock database)
- **Auth**: Mocked (any email/password works)
- **External API**: CoinGecko (live price ticker, no key needed)

## Key Files
- `/app/frontend/src/pages/ImprovedHomepage.js` — Main homepage with calculator, stats, animated withdrawal table
- `/app/frontend/src/pages/Dashboard.js` — User dashboard with reactive balance
- `/app/frontend/src/pages/Profile.js` — User profile with transaction history
- `/app/frontend/src/pages/RedesignedDeposit.js` — 4-network deposit system (TRC20/BEP20/ERC20/SOL)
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
- [x] Homepage stats: 9,000+ Transactions, 1,200+ Users, ₹106 rate (3 cards, no "Processing")
- [x] Animated withdrawal table: 1 new row every 1-10s with framer-motion AnimatePresence
- [x] Auto-updating balance: deposits add, withdrawals deduct, instant UI update via custom events
- [x] Referral system (mock)
- [x] Draggable chat widget
- [x] Mobile bottom nav

## Known Limitations
- "Made with Emergent" watermark is injected by deployment env — cannot be removed from frontend code
- Balance auto-update requires waiting for mock transaction to reach "Completed" status (2min→Processing, 5min→Completed for deposits; 1min→Processing, 3min→Completed for withdrawals)

## Backlog (P2)
- No remaining cleanup tasks — orphan homepage files already removed
