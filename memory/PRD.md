# Paynex - Product Requirements Document

## Original Problem Statement
Import existing Paynex project from GitHub repository (https://github.com/raizada289-cmyk/Paynex.git) using main branch. Set it up and run the project without changing any UI or functionality.

## Latest Update: Admin Panel (Jan 2026)
Added complete Admin Panel system with Firebase/Firestore integration:
- Route: /admin (protected - admin only)
- Admin email: raizada289@gmail.com
- Features: Users table, Transactions table, Approve/Reject actions
- Firestore integration for real-time data

## Project Overview
Paynex is a cryptocurrency exchange demo platform that allows users to:
- Register and login
- Deposit USDT (TRC20) and receive INR
- Withdraw INR to UPI/Bank accounts
- Track transactions and referrals
- View live crypto rates

## Architecture
- **Frontend**: React 19 with Tailwind CSS, Framer Motion, Shadcn UI
- **Data Storage**: Firebase Firestore for admin data, localStorage for demo mode
- **Backend**: FastAPI (minimal, mostly for health checks)
- **Authentication**: localStorage-based session management

## Tech Stack
- React 19
- Tailwind CSS
- Framer Motion (animations)
- Shadcn UI (component library)
- React Router DOM
- Recharts (charts)
- Firebase SDK (Firestore)
- CRACO (Create React App Configuration Override)

## Core Features
1. **User Authentication**: Login, Register, Forgot Password
2. **Dashboard**: Balance display, exchange rates, quick actions
3. **Deposit**: TRC20 wallet address, QR code, transaction submission
4. **Withdraw**: UPI/Bank account management, withdrawal requests
5. **Profile**: Transaction history, referral system
6. **Live Features**: Real-time balance updates, toast notifications, floating chat
7. **Admin Panel** (NEW): User management, transaction approval/rejection

## Admin Panel Features
- **Route**: /admin
- **Access Control**: Only raizada289@gmail.com can access
- **Users Tab**: View all users (email, userId, balance, createdAt)
- **Transactions Tab**: View all transactions with Approve/Reject buttons
- **Actions**: 
  - Approve: Status → completed, balance updated
  - Reject: Status → rejected

## Firebase Configuration
```javascript
apiKey: "AIzaSyA_WszC-7V5yeAMiPEldLPlk-t0DGss-yI"
authDomain: "paynex-b6610.firebaseapp.com"
projectId: "paynex-b6610"
storageBucket: "paynex-b6610.firebasestorage.app"
```

## IMPORTANT: Firebase Security Rules Setup Required
To enable admin panel data fetching, add these rules in Firebase Console:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if true;
    }
    match /transactions/{transactionId} {
      allow read, write: if true;
    }
  }
}
```

## What's Been Implemented
- **Date**: Jan 2026
- Imported project from GitHub
- Session persistence fix in AuthContext
- Admin Panel with Firestore integration
- Admin route protection
- Admin link in navbar (visible only to admin)
- **Firebase Authentication** integrated for Login/Register
- Seed Data utility at /admin/seed

## Authentication System
- **Login**: Uses Firebase `signInWithEmailAndPassword`
- **Register**: Creates Firebase Auth user + Firestore user document
- **Logout**: Signs out from Firebase Auth + clears localStorage
- **Session**: Syncs with Firebase Auth state via `onAuthStateChanged`

## Admin Panel Features
- **Route**: /admin (protected - admin email only)
- **Users Tab**: Displays all users from Firestore `users` collection
- **Transactions Tab**: Displays all transactions with Approve/Reject actions
- **Seed Data**: /admin/seed - adds 5 sample users + 8 transactions
- **Actions**:
  - Approve: Updates status to "completed", adjusts user balance
  - Reject: Updates status to "rejected"

## Testing Results
- **Iteration 1**: 95% pass (session fix)
- **Iteration 2**: 95% pass (admin panel UI complete)
- Firebase Auth integration complete - ready for manual testing

## Testing Results
- **Iteration 1**: 95% pass (session fix)
- **Iteration 2**: 95% pass (admin panel UI complete, Firestore permissions pending)

## Backlog / Future Enhancements
- P0: Configure Firestore security rules (user action required)
- P1: Add real-time listeners for live updates
- P2: Add search/filter for users and transactions
- P2: Export data functionality

## Access URLs
- **App URL**: https://7b9515d8-9c23-414a-aa2b-fcb3bb6c79ef.preview.emergentagent.com
- **Admin Panel**: /admin (requires raizada289@gmail.com login)
- **Login**: /login
- **Register**: /register
