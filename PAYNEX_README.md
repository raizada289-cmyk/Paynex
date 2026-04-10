# Paynex - Premium Crypto Exchange Platform

A complete, premium crypto exchange demo website where users can sell USDT and receive INR payments.

## 🌟 Features

### Core Functionality
- **USDT to INR Exchange**: Sell USDT and receive INR with competitive rates
- **Demo Mode**: Fully functional without real backend - all data stored in localStorage
- **Real-time Rates**: Live scrolling ticker showing cryptocurrency prices
- **Transaction Management**: Deposit USDT and withdraw INR seamlessly

### User Features
- ✅ **Authentication System**: Register/Login with auto-generated user IDs (PX + 5 digits)
- 💰 **Dashboard**: View balance, user info, and quick actions
- 📥 **Deposit**: TRC20 USDT deposits with QR code and wallet address
- 📤 **Withdraw**: Manage UPI/Bank accounts and request withdrawals
- 👤 **Profile**: View user details, transaction history, and referral stats
- 🎁 **Referral System**: Earn ₹100 per referral with unique codes
- 💬 **Live Chat**: Floating support chat with quick options

### Advanced Features
- ⏱️ **Transaction Simulator**: Auto-progress transactions (Pending → Processing → Completed)
- 🔔 **Toast Notifications**: Real-time success/error messages
- 👁️ **Transaction Details**: Click any transaction to view full details
- 📊 **Live Stats**: Real-time balance updates and exchange rates
- 🎨 **Premium UI**: Dark theme with smooth animations (Binance/Coinbase style)
- 📱 **Fully Responsive**: Works perfectly on desktop, tablet, and mobile

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- Python 3.8+
- Yarn package manager

### Installation

1. **Install Frontend Dependencies**
```bash
cd frontend
yarn install
```

2. **Install Backend Dependencies**
```bash
cd backend
pip install -r requirements.txt
```

### Running the Application

**Frontend (React)**
```bash
cd frontend
yarn start
```
The app will run on `http://localhost:3000`

**Backend (FastAPI - Optional for demo mode)**
```bash
cd backend
python server.py
```
The API will run on `http://localhost:8001`

## 📁 Project Structure

```
paynex/
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── ui/            # Shadcn UI components
│   │   │   ├── Navbar.js
│   │   │   ├── Footer.js
│   │   │   ├── FloatingChat.js
│   │   │   ├── TransactionModal.js
│   │   │   └── ToastProvider.js
│   │   ├── pages/             # Page components
│   │   │   ├── Homepage.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Deposit.js
│   │   │   ├── Withdraw.js
│   │   │   └── Profile.js
│   │   ├── utils/             # Utility functions
│   │   │   ├── storage.js     # localStorage operations
│   │   │   ├── mockData.js    # Mock data generators
│   │   │   ├── transactionSimulator.js
│   │   │   └── referralSystem.js
│   │   ├── App.js             # Main app component
│   │   ├── App.css            # Global styles
│   │   └── index.js           # Entry point
│   ├── public/
│   ├── package.json
│   └── tailwind.config.js
├── backend/
│   ├── server.py              # FastAPI server
│   ├── requirements.txt
│   └── .env
└── README.md
```

## 🎨 Design System

### Colors
- **Background**: #020617 (Dark Blue)
- **Surface**: #0F172A, #1E293B (Slate variations)
- **Primary**: #3B82F6 (Blue)
- **Success**: #10B981 (Green)
- **Warning**: #F59E0B (Orange)

### Typography
- **Headings**: Outfit (Google Fonts)
- **Body**: IBM Plex Sans
- **Monospace**: JetBrains Mono (for rates, balances, IDs)

### Components
- Shadcn UI component library
- Framer Motion for animations
- React Fast Marquee for scrolling rates
- Lucide React for icons

## 💾 LocalStorage Structure

```javascript
{
  paynex_user: {
    email: string,
    userId: string,      // Format: PX12345
    joinDate: string,
    isAuthenticated: boolean
  },
  paynex_balance: number,
  paynex_accounts: Array<{
    id: string,
    type: 'upi' | 'bank',
    name: string,
    upiId?: string,
    accountNumber?: string,
    ifsc?: string
  }>,
  paynex_deposits: Array<{
    id: string,
    amount: number,
    txid: string,
    status: 'Pending' | 'Processing' | 'Completed',
    timestamp: string
  }>,
  paynex_withdrawals: Array<{
    id: string,
    amount: number,
    method: 'UPI' | 'CDM',
    accountId: string,
    status: 'Pending' | 'Processing' | 'Completed',
    timestamp: string
  }>,
  paynex_referral_code: string,
  paynex_referrals: Array<{
    id: string,
    referrerUserId: string,
    newUserEmail: string,
    rewardAmount: number,
    timestamp: string
  }>
}
```

## 🔄 Transaction Flow

### Deposit Flow
1. User navigates to Deposit page
2. Scans QR code or copies TRC20 wallet address
3. Sends USDT from their wallet
4. Submits deposit form with amount and TXID
5. Transaction status: Pending (2 min) → Processing (5 min) → Completed
6. INR balance auto-credited: USDT amount × ₹106

### Withdrawal Flow
1. User adds UPI/Bank account
2. Navigates to Withdraw page
3. Selects account and enters amount
4. Chooses method (UPI/CDM)
5. Transaction status: Pending (1 min) → Processing (3 min) → Completed

## 🎯 Key Features Explanation

### Transaction Simulator
Automatically updates transaction statuses in the background:
- Runs every 30 seconds
- Progresses transactions through statuses based on elapsed time
- Auto-credits balance when deposits complete
- Updates UI in real-time

### Referral System
- Each user gets a unique referral code (Format: PX12345-ABC123)
- ₹100 reward per successful referral
- Rewards automatically added to balance
- Stats visible on Profile page

### Toast Notifications
- Success: Green toasts for successful actions
- Error: Red toasts for errors
- Info: Blue toasts for information
- Auto-dismiss after 4 seconds

## 🔧 Configuration

### Environment Variables

**Frontend (.env)**
```
REACT_APP_BACKEND_URL=http://localhost:8001
WDS_SOCKET_PORT=443
ENABLE_HEALTH_CHECK=false
```

**Backend (.env)**
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=paynex_database
CORS_ORIGINS=*
```

### Exchange Rates
Current rates (can be modified in `mockData.js`):
- Standard Rate (UPI): ₹106
- VIP Rate: ₹107
- CDM Rate: ₹103

### Transaction Timing
Can be adjusted in `transactionSimulator.js`:
- Deposit: Pending (2 min) → Processing (5 min) → Completed
- Withdrawal: Pending (1 min) → Processing (3 min) → Completed

## 📱 Pages Overview

### Homepage (/)
- Scrolling rate bar with live crypto prices
- Hero section with call-to-action
- Exchange rate cards
- Trust statistics
- Features showcase
- Recent withdrawals table (50+ Indian names)
- About and support sections

### Dashboard (/dashboard)
- User information card
- Balance display with gradient background
- Quick action buttons (Deposit, Withdraw, Profile)
- Quick stats (Exchange rate, Processing time, Status)

### Deposit (/deposit)
- TRC20 wallet address: `TUFfhYjmtYyCvBfWvKDASapDZEVkyTfP7T`
- QR code for easy scanning
- Copy address button
- Deposit form (Amount + TXID)
- Network warning (TRC20 only)

### Withdraw (/withdraw)
- Account management (Add UPI/Bank)
- Saved accounts list
- Withdrawal form
- Method selection (UPI/CDM)
- Balance validation

### Profile (/profile)
- User details
- Balance and referral rewards
- Referral code with copy button
- Deposit history (clickable for details)
- Withdrawal history (clickable for details)

## 🛠️ Technologies Used

### Frontend
- React 19
- React Router DOM 7.5
- Tailwind CSS 3.4
- Framer Motion 12.38
- Lucide React (icons)
- React Fast Marquee
- QRCode.react
- Shadcn UI components

### Backend (Optional)
- FastAPI
- Motor (MongoDB async driver)
- Python 3.8+

## 🎨 Customization

### Change Exchange Rates
Edit `frontend/src/utils/mockData.js`:
```javascript
export const rateCards = [
  { type: 'Standard Rate (UPI)', rate: 106, badge: 'Most Popular' },
  { type: 'VIP Rate', rate: 107, badge: 'Best Rate' },
  { type: 'CDM Rate', rate: 103, badge: null }
];
```

### Modify Transaction Timing
Edit `frontend/src/utils/transactionSimulator.js`:
```javascript
// Change timing (in minutes)
if (deposit.status === 'Pending' && minutesElapsed >= 2) // Change 2 to your value
if (deposit.status === 'Processing' && minutesElapsed >= 5) // Change 5 to your value
```

### Update Wallet Address
Edit `frontend/src/pages/Deposit.js`:
```javascript
const WALLET_ADDRESS = 'YOUR_TRC20_WALLET_ADDRESS';
const QR_IMAGE_URL = 'YOUR_QR_CODE_IMAGE_URL';
```

## 📊 Mock Data

### Recent Withdrawals
50+ unique Indian names with random amounts (₹2,000 - ₹50,000)
Located in: `frontend/src/utils/mockData.js`

### Crypto Rates
10 cryptocurrencies with live-looking data
Can be customized in `mockData.js`

## 🔒 Security Notes

⚠️ **This is a DEMO application**:
- No real money transactions
- No real authentication/authorization
- All data stored in browser localStorage
- For demonstration purposes only
- Not production-ready without proper backend

## 🐛 Troubleshooting

### Frontend not starting
```bash
cd frontend
rm -rf node_modules yarn.lock
yarn install
yarn start
```

### localStorage data issues
Clear browser localStorage:
```javascript
// In browser console
localStorage.clear()
```

### Hot reload not working
Restart the development server:
```bash
# Stop current process (Ctrl+C)
yarn start
```

## 📝 License

This project is for demonstration purposes. Feel free to use and modify as needed.

## 🤝 Support

For support or questions, use the in-app floating chat widget or contact:
- Email: support@paynex.co
- Telegram: @paynex_support

## 🎉 Credits

Built with ❤️ using modern web technologies
- Design inspired by Binance & Coinbase
- Icons by Lucide React
- UI components by Shadcn
- Animations by Framer Motion

---

**Happy Trading! 🚀**
