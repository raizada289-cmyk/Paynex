// LocalStorage utility functions for Paynex

const STORAGE_KEYS = {
  USER: 'paynex_user',
  BALANCE: 'paynex_balance',
  ACCOUNTS: 'paynex_accounts',
  DEPOSITS: 'paynex_deposits',
  WITHDRAWALS: 'paynex_withdrawals',
  REFERRAL_CODE: 'paynex_referral_code',
  CHAT_MESSAGES: 'paynex_chat_messages'
};

// User operations
export const saveUser = (user) => {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
};

export const getUser = () => {
  const user = localStorage.getItem(STORAGE_KEYS.USER);
  return user ? JSON.parse(user) : null;
};

export const clearUser = () => {
  localStorage.removeItem(STORAGE_KEYS.USER);
};

// Balance operations
export const saveBalance = (balance) => {
  localStorage.setItem(STORAGE_KEYS.BALANCE, JSON.stringify(balance));
};

export const getBalance = () => {
  const balance = localStorage.getItem(STORAGE_KEYS.BALANCE);
  return balance ? JSON.parse(balance) : 0;
};

// Accounts operations
export const saveAccounts = (accounts) => {
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
};

export const getAccounts = () => {
  const accounts = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
  return accounts ? JSON.parse(accounts) : [];
};

export const addAccount = (account) => {
  const accounts = getAccounts();
  const newAccount = {
    ...account,
    id: Date.now().toString(),
    createdAt: new Date().toISOString()
  };
  accounts.push(newAccount);
  saveAccounts(accounts);
  return newAccount;
};

export const deleteAccount = (accountId) => {
  const accounts = getAccounts().filter(a => a.id !== accountId);
  saveAccounts(accounts);
  return accounts;
};

// Deposits operations
export const saveDeposits = (deposits) => {
  localStorage.setItem(STORAGE_KEYS.DEPOSITS, JSON.stringify(deposits));
};

export const getDeposits = () => {
  const deposits = localStorage.getItem(STORAGE_KEYS.DEPOSITS);
  return deposits ? JSON.parse(deposits) : [];
};

export const addDeposit = (deposit) => {
  const deposits = getDeposits();
  const newDeposit = {
    ...deposit,
    id: Date.now().toString(),
    status: 'Pending',
    timestamp: new Date().toISOString()
  };
  deposits.unshift(newDeposit);
  saveDeposits(deposits);
  return newDeposit;
};

// Withdrawals operations
export const saveWithdrawals = (withdrawals) => {
  localStorage.setItem(STORAGE_KEYS.WITHDRAWALS, JSON.stringify(withdrawals));
};

export const getWithdrawals = () => {
  const withdrawals = localStorage.getItem(STORAGE_KEYS.WITHDRAWALS);
  return withdrawals ? JSON.parse(withdrawals) : [];
};

export const addWithdrawal = (withdrawal) => {
  const withdrawals = getWithdrawals();
  const newWithdrawal = {
    ...withdrawal,
    id: Date.now().toString(),
    status: 'Pending',
    timestamp: new Date().toISOString()
  };
  withdrawals.unshift(newWithdrawal);
  saveWithdrawals(withdrawals);
  return newWithdrawal;
};

// Referral code operations
export const saveReferralCode = (code) => {
  localStorage.setItem(STORAGE_KEYS.REFERRAL_CODE, code);
};

export const getReferralCode = () => {
  return localStorage.getItem(STORAGE_KEYS.REFERRAL_CODE);
};

export const generateReferralCode = (userId) => {
  const code = `${userId}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  saveReferralCode(code);
  return code;
};

// Chat messages operations
export const saveChatMessages = (messages) => {
  localStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify(messages));
};

export const getChatMessages = () => {
  const messages = localStorage.getItem(STORAGE_KEYS.CHAT_MESSAGES);
  return messages ? JSON.parse(messages) : [
    { id: 1, sender: 'bot', text: 'Hello! How can we help you?', timestamp: new Date().toISOString() }
  ];
};

export const addChatMessage = (message) => {
  const messages = getChatMessages();
  const newMessage = {
    ...message,
    id: Date.now(),
    timestamp: new Date().toISOString()
  };
  messages.push(newMessage);
  saveChatMessages(messages);
  return newMessage;
};

// Generate user ID
export const generateUserId = () => {
  return `PX${Math.floor(10000 + Math.random() * 90000)}`;
};

// Clear all data
export const clearAllData = () => {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
};