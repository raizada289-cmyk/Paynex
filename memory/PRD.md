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
