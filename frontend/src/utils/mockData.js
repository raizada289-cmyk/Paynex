// Mock data for recent withdrawals
const getWeightedMethod = () => {
  const roll = Math.random();
  if (roll < 0.50) return 'UPI';
  if (roll < 0.85) return 'IMPS';
  return 'CDM';
};

export const generateRecentWithdrawals = () => {
  const indianNames = [
    'Rahul Kumar', 'Priya Sharma', 'Amit Patel', 'Sneha Singh', 'Vikram Rao',
    'Pooja Gupta', 'Arjun Reddy', 'Anjali Verma', 'Rohan Mehta', 'Divya Nair',
    'Karthik Iyer', 'Neha Kapoor', 'Sanjay Joshi', 'Kavya Menon', 'Aditya Shah',
    'Ritu Agarwal', 'Manish Kumar', 'Shreya Desai', 'Nikhil Chopra', 'Swati Pillai',
    'Rajesh Kulkarni', 'Meera Bhat', 'Varun Malhotra', 'Isha Saxena', 'Deepak Yadav',
    'Tanvi Jain', 'Harish Shetty', 'Nidhi Bansal', 'Kunal Arora', 'Riya Khanna',
    'Sameer Bhatt', 'Ananya Das', 'Prakash Nambiar', 'Simran Kaur', 'Ashish Mishra',
    'Preeti Rao', 'Gaurav Pandey', 'Megha Thakur', 'Suresh Raman', 'Kriti Sinha',
    'Mohit Ahluwalia', 'Aditi Chatterjee', 'Vishal Dubey', 'Pallavi Hegde', 'Naveen Kumar',
    'Sonali Bose', 'Abhishek Jha', 'Ritika Tiwari', 'Sandeep Naik', 'Bhavya Menon'
  ];

  const withdrawals = [];

  for (let i = 0; i < 50; i++) {
    withdrawals.push({
      id: i + 1,
      name: indianNames[i],
      amount: Math.floor(Math.random() * (50000 - 2000 + 1)) + 2000,
      method: getWeightedMethod(),
      status: 'Completed'
    });
  }

  return withdrawals;
};

export { getWeightedMethod };

// Crypto rates data
export const cryptoRates = [
  { symbol: 'BTC', price: 6200000, change: 2.4 },
  { symbol: 'ETH', price: 320000, change: 1.8 },
  { symbol: 'TRX', price: 10.5, change: 0.5 },
  { symbol: 'USDT', price: 106, change: 0 },
  { symbol: 'VIP', price: 107, change: 0 },
  { symbol: 'CDM', price: 103, change: 0 },
  { symbol: 'BNB', price: 45000, change: -0.3 },
  { symbol: 'XRP', price: 85, change: 3.2 },
  { symbol: 'ADA', price: 52, change: 1.5 },
  { symbol: 'SOL', price: 18500, change: -1.2 }
];

// Trust stats
export const trustStats = [
  { label: 'Daily Volume', value: '₹25,00,000+' },
  { label: 'Active Users', value: '1,200+' },
  { label: 'Transactions Completed', value: '9,000+' },
  { label: 'Years Experience', value: '2+' }
];

// Features
export const features = [
  {
    icon: 'Zap',
    title: 'Instant Processing',
    description: 'Get your INR within 5-10 minutes'
  },
  {
    icon: 'Shield',
    title: 'Secure Transactions',
    description: 'Bank-grade security for all transfers'
  },
  {
    icon: 'TrendingUp',
    title: 'High Volume Support',
    description: 'Handle large transactions with ease'
  },
  {
    icon: 'HeadphonesIcon',
    title: '24/7 Support',
    description: 'Round-the-clock customer assistance'
  }
];

// Rate cards
export const rateCards = [
  { type: 'Standard Rate (UPI)', rate: 106, badge: 'Most Popular' },
  { type: 'VIP Rate', rate: 107, badge: 'Best Rate' },
  { type: 'CDM Rate', rate: 103, badge: null }
];
