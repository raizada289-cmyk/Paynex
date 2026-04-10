# Paynex - GitHub Repository Import

## Original Problem Statement
Import the GitHub repository "Paynex" from branch `main-2` and set up the project with preview.

Repository URL: https://github.com/raizada289-cmyk/Paynex.git
Branch: main-2

## Project Overview
Paynex is a premium USDT to INR crypto exchange demo platform with:
- User authentication (register/login)
- Dashboard with balance display
- Deposit USDT via TRC20
- Withdraw INR to UPI/Bank accounts
- Referral system
- Transaction history
- Live chat support

## Tech Stack
- Frontend: React 19, Tailwind CSS, Shadcn UI, Framer Motion
- Backend: FastAPI, Motor (MongoDB async driver)
- Database: MongoDB
- State: localStorage for demo mode

## What's Been Implemented (Jan 10, 2026)
- ✅ Successfully cloned repository from main-2 branch
- ✅ Created environment files (.env) for frontend and backend
- ✅ Installed all dependencies (yarn install, pip install)
- ✅ Started backend (FastAPI on port 8001)
- ✅ Started frontend (React on port 3000)
- ✅ Fixed health check plugin to work with visual edits wrapper
- ✅ Local services verified working:
  - Frontend: http://localhost:3000 - Paynex | USDT to INR Exchange
  - Backend: http://localhost:8001/api/ - {"message":"Hello World"}
  - Health check: /health/ready - {"ready":true,"state":"success"}

## Known Issues
- External preview URL shows "Preview Unavailable" - platform routing/caching issue
- This is a transient platform-level issue, not an application issue

## Environment Configuration
### Frontend (.env)
- REACT_APP_BACKEND_URL=https://1fd35693-68e7-496a-810d-01e5f4b4a741.preview.emergentagent.com
- WDS_SOCKET_PORT=443
- ENABLE_HEALTH_CHECK=true

### Backend (.env)
- MONGO_URL=mongodb://localhost:27017
- DB_NAME=paynex_database
- CORS_ORIGINS=*

## Code Modifications
- Modified craco.config.js to fix health check endpoint registration after visual edits wrapper

## Next Steps
- Wait for platform routing to update and show external preview
- If issue persists, contact Emergent support

## Files Modified
- /app/frontend/.env (created)
- /app/backend/.env (created)
- /app/frontend/craco.config.js (health check fix)

## Bug Fix: Deposit Submission Error (Jan 10, 2026)

### Issue
"Failed to submit deposit" error when trying to submit deposit with screenshot.

### Root Cause
1. Firebase Storage bucket configuration was incorrect (`paynex-b6610.firebasestorage.app` instead of `paynex-b6610.appspot.com`)
2. Insufficient error logging to identify failures
3. User authentication flow wasn't properly using Firebase user

### Fixes Applied
1. **Firebase Config** (`/app/frontend/src/lib/firebase.js`):
   - Fixed storageBucket: `paynex-b6610.appspot.com`

2. **Deposit Component** (`/app/frontend/src/pages/RedesignedDeposit.js`):
   - Added `firebaseUser` from AuthContext for proper authentication
   - Added comprehensive console.log statements for debugging
   - Improved error handling with specific error codes
   - Fixed user ID resolution: `currentUser.uid || user.userId || user.email`
   - Sanitized file names for storage paths

### Data Flow (Fixed)
1. User fills form (amount, txid, screenshot)
2. Get authenticated user from Firebase Auth or local state
3. Upload screenshot to Firebase Storage at `deposits/{userId}/{timestamp}_{filename}`
4. Get download URL from uploaded file
5. Save transaction to Firestore `transactions` collection with:
   - userId, email, type: "deposit", amount, inrAmount, txId
   - network, networkName, screenshotURL
   - status: "pending", timestamp, createdAt

### Error Messages Added
- Storage permission denied
- Upload cancelled
- Storage error
- Database error
- Generic error with message
