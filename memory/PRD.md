# Paynex - USDT to INR Exchange (Demo Mode)

## Problem Statement
Premium, realistic crypto exchange website "Paynex" for selling USDT to receive INR. Runs entirely in demo mode — no real backend/database; everything mocked and persisted via browser localStorage.

## Architecture
- **Frontend Only**: React + Tailwind CSS + Framer Motion
- **State**: localStorage (mock database) + React AuthContext (reactive auth state)
- **Auth**: Mocked (any email/password works, any OTP accepted)
- **External API**: CoinGecko (live price ticker, no key needed)

## Completed Features
- [x] Reactive AuthContext with ProtectedRoute/GuestRoute
- [x] Multi-step Registration: Name+Email+CAPTCHA(spinner 1-2s) → OTP → Password
- [x] Login with error UI, shake, red borders, Forgot Password link
- [x] Forgot Password 3-step flow
- [x] Time-aware animated withdrawal table (50% UPI, 35% IMPS, 15% CDM)
- [x] Deposit validation: UPI min 10 USDT, CDM min 500 USDT (debounced 400ms, no cursor loss)
- [x] Saved accounts on Profile with delete + confirmation modal
- [x] Deposit history: Amount, INR, TxID, date/time, color-coded status
- [x] Withdrawal history: Amount, method badge, date/time, color-coded status
- [x] Withdraw page: form only, no account management
- [x] Auto-updating balance system
- [x] Emergent branding removed (MutationObserver + CSS + HTML)
- [x] Navigation freeze fixed, all buttons work unlimited times
- [x] Mobile bottom nav z-[10000], no overlay blocking

## Known Limitations
- OTP verification is UI-only (any 6 digits accepted)
- Emergent badge removed in app code but may re-appear in deployment preview

## Backlog
- No remaining tasks
