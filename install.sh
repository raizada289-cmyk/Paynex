#!/bin/bash

echo "================================================"
echo "   Paynex - Crypto Exchange Platform Setup"
echo "================================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16+ from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js $(node --version) detected"

# Check if Yarn is installed
if ! command -v yarn &> /dev/null; then
    echo "⚠️  Yarn not found. Installing Yarn..."
    npm install -g yarn
fi

echo "✅ Yarn $(yarn --version) detected"
echo ""

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
yarn install

if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed successfully"
else
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

echo ""
echo "================================================"
echo "   Installation Complete! 🎉"
echo "================================================"
echo ""
echo "To start the application:"
echo ""
echo "1. Frontend (React):"
echo "   cd frontend"
echo "   yarn start"
echo ""
echo "2. Open your browser and visit:"
echo "   http://localhost:3000"
echo ""
echo "================================================"
echo "   Quick Demo Access"
echo "================================================"
echo ""
echo "Register with any email/password to try the demo!"
echo ""
echo "Features:"
echo "  ✓ Deposit USDT (demo mode)"
echo "  ✓ Withdraw INR to UPI/Bank"
echo "  ✓ Referral system (earn ₹100 per referral)"
echo "  ✓ Live transaction status updates"
echo "  ✓ Real-time balance tracking"
echo ""
echo "Happy Trading! 🚀"
echo "================================================"
