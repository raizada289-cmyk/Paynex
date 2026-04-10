import React, { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getChatMessages, addChatMessage } from '../utils/storage';

const FloatingChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(getChatMessages());
  const [inputText, setInputText] = useState('');

  const quickOptions = [
    { id: 1, text: 'Deposit Issue', response: 'Please share your TXID and we will check the status immediately.' },
    { id: 2, text: 'Withdrawal Issue', response: 'Your withdrawal request is being processed. Usually takes 5-10 minutes.' },
    { id: 3, text: 'General Help', response: 'How can we assist you today? Feel free to type your question below.' }
  ];

  const handleQuickOption = (option) => {
    const userMsg = { sender: 'user', text: option.text };
    const botMsg = { sender: 'bot', text: option.response };
    
    addChatMessage(userMsg);
    addChatMessage(botMsg);
    
    setMessages(prev => [...prev, userMsg, botMsg]);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = { sender: 'user', text: inputText };
    addChatMessage(userMsg);
    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    // Auto response
    setTimeout(() => {
      const botMsg = { 
        sender: 'bot', 
        text: 'Thank you for your message. Our support team will get back to you shortly.' 
      };
      addChatMessage(botMsg);
      setMessages(prev => [...prev, botMsg]);
    }, 1000);
  };

  return (
    <>
      {/* Chat Button */}
      <motion.button
        data-testid="floating-chat-button"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-blue-500 hover:bg-blue-600 text-white p-4 rounded-full shadow-2xl"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            data-testid="chat-window"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-40 w-96 h-[500px] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden chat-window"
          >
            {/* Header */}
            <div className="bg-slate-950 border-b border-slate-800 p-4">
              <h3 className="text-white font-semibold text-lg" style={{ fontFamily: 'Outfit, sans-serif' }}>Paynex Support</h3>
              <p className="text-slate-400 text-sm">We're here to help 24/7</p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  data-testid={`chat-message-${msg.sender}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${
                      msg.sender === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    <p className="text-sm">{msg.text}</p>
                  </div>
                </div>
              ))}

              {/* Quick Options */}
              {messages.length <= 1 && (
                <div className="space-y-2" data-testid="chat-quick-options">
                  <p className="text-slate-400 text-xs text-center mb-2">Quick Options</p>
                  {quickOptions.map(option => (
                    <button
                      key={option.id}
                      onClick={() => handleQuickOption(option)}
                      className="w-full text-left p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-sm transition-colors"
                      data-testid={`chat-option-${option.id}`}
                    >
                      {option.text}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="border-t border-slate-800 p-4">
              <div className="flex gap-2">
                <input
                  data-testid="chat-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
                <button
                  data-testid="chat-send-button"
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-colors"
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingChat;