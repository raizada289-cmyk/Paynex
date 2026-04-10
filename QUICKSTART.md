# Paynex Quick Start Guide

## 📥 Download and Setup

1. **Extract the ZIP file**
   ```bash
   unzip paynex-complete-project.zip
   cd paynex-complete-project
   ```

2. **Install Dependencies**
   
   **Option A: Use the install script (Linux/Mac)**
   ```bash
   chmod +x install.sh
   ./install.sh
   ```
   
   **Option B: Manual installation**
   ```bash
   cd frontend
   yarn install
   ```

3. **Start the Application**
   ```bash
   cd frontend
   yarn start
   ```
   
   The app will open at `http://localhost:3000`

## 🚀 First Steps

1. **Register a New Account**
   - Click "Register" in the navbar
   - Enter any email and password (demo mode - no validation)
   - You'll get a User ID like `PX12345`

2. **Explore the Dashboard**
   - View your balance (starts at ₹0)
   - Check exchange rates
   - Access quick actions

3. **Try Making a Deposit**
   - Click "Deposit" button
   - Copy the TRC20 wallet address or scan QR code
   - Fill in amount and transaction ID (any value works in demo)
   - Submit and watch status change automatically!

4. **Add a Withdrawal Account**
   - Click "Withdraw"
   - Add UPI ID or Bank Account
   - Make a test withdrawal request

5. **Check Your Profile**
   - View transaction history
   - Get your referral code
   - Click on transactions to see details

## 🎯 Key Demo Features

### Automatic Transaction Updates
- Deposits: Pending (2 min) → Processing (5 min) → Completed
- Withdrawals: Pending (1 min) → Processing (3 min) → Completed
- Balance auto-updates when deposits complete

### Referral System
- Each user gets a unique referral code
- Earn ₹100 per referral (auto-added to balance)
- Track referrals in profile page

### Live Features
- Real-time balance updates
- Toast notifications for all actions
- Transaction detail modals
- Floating support chat

## 📁 What's Included

```
paynex-complete-project/
├── PAYNEX_README.md          # Full documentation
├── QUICKSTART.md             # This file
├── install.sh                # Auto-installation script
├── design_guidelines.json    # UI/UX design system
├── frontend/                 # React application
│   ├── src/
│   │   ├── components/      # UI components
│   │   ├── pages/           # Page components
│   │   ├── utils/           # Utility functions
│   │   └── App.js           # Main app
│   ├── package.json
│   └── .env.example
└── backend/                  # FastAPI (optional)
    ├── server.py
    ├── requirements.txt
    └── .env.example
```

## 🛠️ Customization

### Change Wallet Address
Edit `frontend/src/pages/Deposit.js`:
```javascript
const WALLET_ADDRESS = 'YOUR_TRC20_WALLET_ADDRESS';
```

### Modify Exchange Rates
Edit `frontend/src/utils/mockData.js`:
```javascript
export const rateCards = [
  { type: 'Standard Rate (UPI)', rate: 106, badge: 'Most Popular' },
  { type: 'VIP Rate', rate: 107, badge: 'Best Rate' },
  { type: 'CDM Rate', rate: 103, badge: null }
];
```

### Adjust Transaction Timing
Edit `frontend/src/utils/transactionSimulator.js`:
```javascript
// Change minutes for status progression
if (deposit.status === 'Pending' && minutesElapsed >= 2)  // Pending to Processing
if (deposit.status === 'Processing' && minutesElapsed >= 5)  // Processing to Completed
```

## 🎨 Technology Stack

- **React 19** - UI framework
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Shadcn UI** - Component library
- **LocalStorage** - Data persistence

## 💡 Tips

1. **Data Persistence**: All data is saved in browser localStorage. Clear it anytime via browser dev tools.

2. **Testing Transactions**: Use any values for TXID and amounts - it's all demo data!

3. **Balance Updates**: Wait 2-5 minutes to see deposits complete and balance update automatically.

4. **Referral Testing**: Register multiple accounts with different emails to test referral system.

5. **Mobile View**: Resize browser or use device emulator to see responsive design.

## 🐛 Common Issues

**Issue: yarn not found**
```bash
npm install -g yarn
```

**Issue: Port 3000 already in use**
```bash
# Kill process on port 3000
kill -9 $(lsof -ti:3000)
# Or use different port
PORT=3001 yarn start
```

**Issue: Module not found errors**
```bash
cd frontend
rm -rf node_modules yarn.lock
yarn install
```

## 📞 Support

For questions or issues:
- Check the full documentation in `PAYNEX_README.md`
- Use the in-app support chat
- Clear localStorage if data gets corrupted

## 🎉 Enjoy!

You now have a fully functional crypto exchange demo platform!

Start trading (in demo mode) and explore all the features. 🚀

---

**Important**: This is a DEMO application. No real money is involved. All transactions are simulated using browser localStorage.
