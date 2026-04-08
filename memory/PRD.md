# Paynex - USDT to INR Exchange (Demo Mode)

## Problem Statement
Premium, realistic crypto exchange website "Paynex" for selling USDT to receive INR. Runs entirely in demo mode — no real backend/database; everything mocked and persisted via browser localStorage.

## Architecture
- **Frontend Only**: React + Tailwind CSS + Framer Motion
- **State**: localStorage (mock database) + React AuthContext (reactive auth state)
- **Auth**: Mocked (any email/password works, any OTP accepted)
- **External API**: CoinGecko (live price ticker, no key needed)

## Key Routes
- `/` — Home page (calculator, rates, animated withdrawal table)
- `/deposit` — Sell USDT deposit page
- `/withdraw` — Withdraw INR page
- `/profile` — Profile, saved accounts, referral, transaction history
- `/login` — Login page
- `/register` — Multi-step registration (supports ?ref= param)
- `/forgot-password` — 3-step password reset
- `/home` — Homepage with calculator + animated withdrawal table

## Completed Features
- [x] Clean Dashboard at / with balance card + 3 quick action cards
- [x] Top navbar: Dashboard/Deposit/Withdraw/Profile/Logout (no Back to Dashboard buttons)
- [x] Reactive AuthContext with ProtectedRoute/GuestRoute
- [x] Profile: editable profile image upload, Active status, email, user ID, balance
- [x] Referral system: 5% of first deposit reward, Copy Code + Copy Link (/register?ref=CODE)
- [x] Registration: optional referral code input with auto-fill from URL + validation
- [x] Multi-step Registration: Name+Email+Referral+CAPTCHA → OTP → Password
- [x] Login with error UI, shake, Forgot Password link
- [x] Forgot Password 3-step flow
- [x] Deposit validation: UPI min 10 USDT, CDM min 500 USDT (debounced, no cursor loss)
- [x] Saved accounts on Profile with delete + confirmation modal
- [x] Transaction history: deposits (TxID, INR, status) + withdrawals (method, status)
- [x] Time-aware animated withdrawal table (50% UPI, 35% IMPS, 15% CDM)
- [x] Auto-updating balance via custom events
- [x] Emergent branding removed
- [x] Mobile responsive with bottom nav

## Known Limitations
- OTP verification is UI-only (any 6 digits accepted)
- Referral reward is credited when referrer's code is stored in paynex_all_users

## Backlog
- No remaining tasks
