# Paynex - Product Requirements Document

## Original Problem Statement
Import existing Paynex project from GitHub repository (https://github.com/raizada289-cmyk/Paynex.git) using main branch. Set it up and run the project without changing any UI or functionality.

## Project Overview
Paynex is a cryptocurrency exchange demo platform that allows users to:
- Register and login
- Deposit USDT (TRC20) and receive INR
- Withdraw INR to UPI/Bank accounts
- Track transactions and referrals
- View live crypto rates

## Architecture
- **Frontend**: React 19 with Tailwind CSS, Framer Motion, Shadcn UI
- **Data Storage**: Browser localStorage (demo mode - no backend database)
- **Backend**: FastAPI (minimal, mostly for health checks)
- **Authentication**: localStorage-based session management

## Tech Stack
- React 19
- Tailwind CSS
- Framer Motion (animations)
- Shadcn UI (component library)
- React Router DOM
- Recharts (charts)
- CRACO (Create React App Configuration Override)

## Core Features
1. **User Authentication**: Login, Register, Forgot Password
2. **Dashboard**: Balance display, exchange rates, quick actions
3. **Deposit**: TRC20 wallet address, QR code, transaction submission
4. **Withdraw**: UPI/Bank account management, withdrawal requests
5. **Profile**: Transaction history, referral system
6. **Live Features**: Real-time balance updates, toast notifications, floating chat

## What's Been Implemented
- **Date**: Jan 2026
- Imported project from GitHub
- Created environment files (.env for frontend and backend)
- Installed all dependencies
- Services running (frontend on port 3000, backend on port 8001)

## Testing Results (Iteration 1)
- **Success Rate**: 95%
- **Passed Tests**: 
  - Login/Register pages load correctly
  - Multi-step registration works
  - Dashboard accessible after login
  - Deposit/Withdraw/Profile pages accessible
  - Navigation works
  - Floating chat widget visible

## Bug Fix (Jan 2026)
- **Issue**: Session persistence - user occasionally logged out during navigation
- **Fix**: Added event listeners in AuthContext.js for:
  - `visibilitychange` - syncs user state when tab becomes visible
  - `storage` - syncs across tabs when localStorage changes
  - `focus` - syncs when window regains focus
- **Status**: Fixed

## Backlog / Future Enhancements
- P0: None (app is functional as imported)
- P1: Session persistence improvement
- P2: Backend integration for real data storage
- P2: Firebase authentication integration

## Access URLs
- **App URL**: https://7b9515d8-9c23-414a-aa2b-fcb3bb6c79ef.preview.emergentagent.com
- **Login**: /login
- **Register**: /register (demo mode - any email/password works)
