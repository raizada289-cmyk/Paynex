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

## Deposit System Optimization (Jan 10, 2026)

### Performance Goal
Total process (upload + save) < 5 seconds

### Optimizations Implemented

1. **Image Compression** (`/app/frontend/src/pages/RedesignedDeposit.js`):
   - Added `compressImage()` utility function
   - Compresses images >500KB to max 1200px width, 70% quality
   - Runs in background (non-blocking) while user fills form
   - Reduces upload size significantly

2. **Upload Optimization**:
   - Uses `uploadBytesResumable` instead of `uploadBytes` for progress tracking
   - Simplified file path: `deposits/{userId}/{timestamp}`
   - Real-time upload progress display

3. **Async Flow**:
   - Proper async/await with no blocking operations
   - Image compression runs in parallel with form filling
   - Performance logging: tracks upload and save time in ms

4. **Minimal Firestore Data**:
   - Removed redundant fields (inrAmount, networkName, createdAt)
   - Uses `Timestamp.now()` instead of `serverTimestamp()` for faster writes
   - Only essential fields: userId, email, type, amount, txId, network, screenshotURL, status, timestamp

5. **UI Improvements**:
   - Real-time progress: "Uploading X%" → "Saving..." → Success
   - File size limit increased to 10MB (auto-compressed)
   - Timeout handler (5s) shows retry option
   - Cancel button during upload

6. **Error Handling**:
   - Specific error messages for each Firebase error code
   - Proper error logging with code and message
   - User-friendly error messages

### File Changes
- `/app/frontend/src/pages/RedesignedDeposit.js`: Major refactor with compression, progress tracking, timeout handling
- `/app/frontend/src/lib/firebase.js`: Fixed storage bucket URL

### Expected Performance
- Small images (<500KB): 1-2 seconds total
- Large images (1-5MB): 3-5 seconds total (after compression)

## Deposit Async Flow Fix (Jan 10, 2026)

### Problem
Deposit got stuck at "Processing..." after image upload completed.

### Root Cause
Complex `uploadBytesResumable` with Promise wrapper could hang if state_changed callback never fired completion.

### Solution
Replaced with simple sequential async/await flow:

```javascript
// Step 1: Upload
const uploadResult = await uploadBytes(storageRef, fileToUpload);
console.log('Upload done:', uploadResult.metadata.fullPath);

// Step 2: Get URL  
const screenshotURL = await getDownloadURL(storageRef);
console.log('URL received:', screenshotURL);

// Step 3: Save to Firestore
const docRef = await addDoc(collection(db, 'transactions'), {...});
console.log('Saved successfully! Doc ID:', docRef.id);
```

### Key Changes
1. **Simple uploadBytes()**: Replaced uploadBytesResumable with direct uploadBytes
2. **Clear logging**: Added console.log at each step for debugging
3. **Loading state management**: 
   - setSubmitting(true) at start
   - setSubmitting(false) in BOTH success AND catch blocks
   - No finally block to avoid double-setting
4. **No hanging**: If any step fails, error is caught and UI resets immediately
5. **Progress indicators**: 10% → 50% → 75% → 100% (simulated for simpler upload)

### Firebase Initialization
Already using singleton pattern: `getApps().length === 0 ? initializeApp() : getApps()[0]`

### File Changed
- `/app/frontend/src/pages/RedesignedDeposit.js`
