// LocalStorage utility functions for Paynex
// Only keeps essential localStorage items - all transactions are in Firebase

const STORAGE_KEYS = {
  USER: 'paynex_user',
  ACCOUNTS: 'paynex_accounts',
  CHAT_MESSAGES: 'paynex_chat_messages'
};

// User operations (for caching auth state)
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

// Accounts operations (withdrawal accounts - can stay in localStorage)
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
