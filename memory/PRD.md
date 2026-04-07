# Paynex - USDT to INR Exchange (Demo Mode)

## Problem Statement
Premium, realistic crypto exchange website "Paynex" for selling USDT to receive INR. Runs entirely in demo mode — no real backend/database; everything mocked and persisted via browser localStorage.

## Architecture
- **Frontend Only**: React + Tailwind CSS + Framer Motion
- **State**: localStorage (mock database) + React AuthContext (reactive auth state)
- **Auth**: Mocked (any email/password works, any OTP accepted)
- **External API**: CoinGecko (live price ticker, no key needed)

## Key Files
- `/app/frontend/src/App.js` — Routes with ProtectedRoute/GuestRoute, AuthProvider wrapper
- `/app/frontend/src/utils/AuthContext.js` — Reactive auth context (login/logout/refreshUser)
- `/app/frontend/src/components/SimpleNavbar.js` — Uses useAuth(), no layoutId conflicts
- `/app/frontend/src/components/MobileBottomNav.js` — Uses useAuth(), z-[10000], only renders when logged in
- `/app/frontend/src/pages/ImprovedHomepage.js` — Homepage with calculator, stats, animated withdrawals
- `/app/frontend/src/pages/RedesignedDeposit.js` — Deposit with UPI/CDM validation
- `/app/frontend/src/pages/Login.js` — Login with error UI, uses useAuth().login
- `/app/frontend/src/pages/Register.js` — Multi-step registration, uses useAuth().login
- `/app/frontend/src/pages/ForgotPassword.js` — 3-step forgot password flow
- `/app/frontend/src/pages/Dashboard.js` — User dashboard with reactive balance
- `/app/frontend/src/pages/Profile.js` — User profile with transaction history
- `/app/frontend/src/utils/transactionSimulator.js` — Mock status progression + balance events
- `/app/frontend/src/utils/useBalance.js` — Reactive balance hook via custom events

## Completed Features
- [x] Reactive AuthContext replacing stale getUser() calls across all components
- [x] Auth guards: ProtectedRoute (redirects to /login), GuestRoute (redirects to /)
- [x] Default route / redirects to /login when not authenticated
- [x] Navigation freeze fix (removed framer-motion layoutId, reactive state via AuthContext)
- [x] All nav buttons work unlimited times on desktop and mobile
- [x] Emergent branding removed via MutationObserver + CSS + HTML cleanup
- [x] Mobile bottom nav z-[10000] — never blocked by overlays
- [x] Multi-step Registration: Name+Email+CAPTCHA → OTP → Set Password
- [x] Login with error UI, shake animation, red borders, Forgot Password link
- [x] Forgot Password 3-step flow
- [x] Time-aware animated withdrawal table (50% UPI, 35% IMPS, 15% CDM)
- [x] Deposit validation: UPI min 10 USDT, CDM min 500 USDT
- [x] Auto-updating balance system
- [x] Live CoinGecko price ticker
- [x] 4-network deposit system with QR codes
- [x] Referral system, Draggable chat, Mobile bottom nav

## Known Limitations
- OTP verification is UI-only (any 6 digits accepted)
- Balance auto-update requires waiting for mock transaction completion

## Backlog
- No remaining tasks
