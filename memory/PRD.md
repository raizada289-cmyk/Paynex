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
- `/deposit` — Manual USDT deposit (4-network selection with QR codes)
- `/withdraw` — Withdraw INR page
- `/profile` — Profile, saved accounts, referral, transaction history
- `/login` — Login page
- `/register` — Multi-step registration (supports ?ref= param)
- `/forgot-password` — 3-step password reset

## Completed Features
- [x] Clean Home page with balance card + quick actions + animated withdrawal table
- [x] Top navbar: Home/Deposit/Withdraw/Profile/Logout
- [x] Reactive AuthContext with ProtectedRoute/GuestRoute
- [x] Profile: editable profile image, Active status, email, user ID, balance
- [x] Referral system: 5% of first deposit reward, Copy Code + Copy Link
- [x] Registration: multi-step (Name+Email+Referral+CAPTCHA -> OTP -> Password)
- [x] Login with error UI, shake, Forgot Password link
- [x] Forgot Password 3-step flow
- [x] Saved accounts on Profile with delete + confirmation modal
- [x] Transaction history: deposits (network, TxID, INR, status) + withdrawals (method, status)
- [x] Time-aware animated withdrawal table (50% UPI, 35% IMPS, 15% CDM)
- [x] Auto-updating balance via custom events
- [x] Mobile responsive with bottom nav
- [x] Manual 4-network USDT deposit flow (TRC20, ERC20, BEP20, SOL) - Feb 2026
  - Network selection with distinct color-coded cards
  - 1.5s loading animation between steps
  - QR code + wallet address display per network
  - Proof submission form (amount, TXID, screenshot upload)
  - Screenshot stored as filename-only (no Base64 to prevent localStorage quota overflow)
  - INR conversion display (amount * 106)
  - Success screen with New Deposit / View History options
- [x] Profile deposit history shows pending deposits with yellow badge, network name, amount, TXID
- [x] Invite Friends modal in referral section (WhatsApp, Telegram, Facebook share) - Feb 2026
- [x] Cursor effects removed completely (clean normal cursor) - Feb 2026
- [x] 30-minute countdown timer on deposit details page (resets on refresh, disables form on expiry) - Feb 2026

## Key Technical Details
- Screenshot upload: filename-only stored in localStorage (not Base64) to prevent quota overflow
- Network addresses: TRC20 (TUFfhY...), ERC20/BEP20 (0xCa28...), SOL (6wMyj...)
- QR images: /public/qr-trc20.jpeg, qr-erc20.jpeg, qr-bep20.jpeg, qr-sol.jpeg

## Known Limitations
- OTP verification is UI-only (any 6 digits accepted)
- All data is client-side localStorage only

## Backlog
- No remaining tasks
