import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Maximize2, Minimize2, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getChatMessages, addChatMessage } from '../utils/storage';

const SUPPORT_URL = process.env.REACT_APP_SUPPORT_URL || 'https://t.me/paynex_support';

// Smart, human-like reply engine with flexible keyword matching (English only)
const getSmartReply = (raw) => {
  const t = (raw || '').toLowerCase();

  if (/(freeze|frozen|freezing|refund|protection)/.test(t)) {
    return 'You get 30 days freeze protection. If your account gets frozen, a 100% refund will be processed safely.';
  }
  if (/deposit/.test(t) && /(time|long|how long|minute|when|confirm|pending|wait|take|status)/.test(t)) {
    return 'Deposits are usually confirmed within 15–45 minutes. Processing time depends on agent availability.';
  }
  if (/(withdraw|withdrawal|payout|cash out|cashout)/.test(t)) {
    return 'Withdrawals are processed quickly after approval. UPI is the fastest method.';
  }
  if (/(payment|not received|didn'?t receive|failed|stuck|error|issue|problem|delay)/.test(t)) {
    return 'Please wait a few minutes and refresh your dashboard. If the issue persists, contact live support.';
  }
  if (/deposit/.test(t)) {
    return 'Deposits are usually confirmed within 15–45 minutes. Processing time depends on agent availability.';
  }
  if (/(account|login|log in|sign in|password|email)/.test(t)) {
    return 'For account help, make sure you are logged in with the correct email. If you still need assistance, tap "Contact Live Support" and our team will help you right away.';
  }
  return 'Happy to help! You can ask me about deposits, withdrawals, account issues, or our freeze protection. What would you like to know?';
};

const QUICK_OPTIONS = [
  { id: 'deposit', label: 'Deposit Issue', query: "I'm having a deposit issue — how long do deposits take?" },
  { id: 'withdrawal', label: 'Withdrawal Issue', query: "I'm having a withdrawal issue." },
  { id: 'account', label: 'Account Problem', query: 'I have an account problem.' },
  { id: 'general', label: 'General Help', query: 'I need general help.' },
  { id: 'live', label: 'Contact Live Support', query: null },
];

const BTN_SIZE = 56;
const MARGIN = 16;

const DraggableChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [messages, setMessages] = useState(getChatMessages());
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [pos, setPos] = useState({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const messagesEndRef = useRef(null);
  const replyTimer = useRef(null);

  // Initial position: bottom-right
  useEffect(() => {
    const setInitial = () => {
      setPos({
        x: window.innerWidth - BTN_SIZE - MARGIN,
        y: window.innerHeight - BTN_SIZE - 80,
      });
    };
    setInitial();
    window.addEventListener('resize', setInitial);
    return () => window.removeEventListener('resize', setInitial);
  }, []);

  // Auto-scroll to newest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  useEffect(() => () => clearTimeout(replyTimer.current), []);

  // ---- Dragging (mouse + touch via pointer events) ----
  const onPointerDown = (e) => {
    if (isOpen) return;
    draggingRef.current = true;
    movedRef.current = false;
    const point = e.touches ? e.touches[0] : e;
    offsetRef.current = { x: point.clientX - pos.x, y: point.clientY - pos.y };
  };

  const onPointerMove = useCallback((e) => {
    if (!draggingRef.current) return;
    const point = e.touches ? e.touches[0] : e;
    const nx = point.clientX - offsetRef.current.x;
    const ny = point.clientY - offsetRef.current.y;
    if (Math.abs(nx - pos.x) > 4 || Math.abs(ny - pos.y) > 4) movedRef.current = true;
    const maxY = window.innerHeight - BTN_SIZE - MARGIN;
    const maxX = window.innerWidth - BTN_SIZE - MARGIN;
    setPos({
      x: Math.max(MARGIN, Math.min(nx, maxX)),
      y: Math.max(MARGIN, Math.min(ny, maxY)),
    });
  }, [pos.x, pos.y]);

  const onPointerUp = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    // Snap to nearest horizontal edge
    setPos((prev) => {
      const snapX = prev.x + BTN_SIZE / 2 < window.innerWidth / 2
        ? MARGIN
        : window.innerWidth - BTN_SIZE - MARGIN;
      return { ...prev, x: snapX };
    });
  }, []);

  useEffect(() => {
    if (draggingRef.current !== undefined) {
      window.addEventListener('mousemove', onPointerMove);
      window.addEventListener('mouseup', onPointerUp);
      window.addEventListener('touchmove', onPointerMove, { passive: false });
      window.addEventListener('touchend', onPointerUp);
    }
    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
    };
  }, [onPointerMove, onPointerUp]);

  const handleButtonClick = () => {
    if (movedRef.current) return; // was a drag, not a click
    setIsOpen((v) => !v);
  };

  // ---- Messaging ----
  const pushUser = (text) => {
    const userMsg = { sender: 'user', text };
    addChatMessage(userMsg);
    setMessages((prev) => [...prev, userMsg]);
  };

  const respond = (sourceText) => {
    setIsTyping(true);
    const delay = 1000 + Math.random() * 1000; // 1–2s
    replyTimer.current = setTimeout(() => {
      const botMsg = { sender: 'bot', text: getSmartReply(sourceText) };
      addChatMessage(botMsg);
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, delay);
  };

  const handleQuickOption = (option) => {
    if (option.id === 'live') {
      window.open(SUPPORT_URL, '_blank', 'noopener,noreferrer');
      return;
    }
    pushUser(option.query);
    respond(option.query);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text) return;
    pushUser(text);
    setInputText('');
    respond(text);
  };

  const side = pos.x + BTN_SIZE / 2 < window.innerWidth / 2 ? 'left' : 'right';

  // Window sizing / positioning
  const windowStyle = isFullscreen
    ? { position: 'fixed', top: MARGIN, left: MARGIN, right: MARGIN, bottom: MARGIN, zIndex: 45 }
    : {
        position: 'fixed',
        bottom: 88,
        [side]: MARGIN,
        width: 'min(384px, calc(100vw - 32px))',
        height: 'min(68vh, 560px)',
        zIndex: 45,
      };

  return (
    <>
      {/* Draggable floating button */}
      <motion.button
        onMouseDown={onPointerDown}
        onTouchStart={onPointerDown}
        onClick={handleButtonClick}
        style={{
          position: 'fixed',
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          width: BTN_SIZE,
          height: BTN_SIZE,
          touchAction: 'none',
          cursor: 'grab',
          zIndex: 50,
          display: isOpen ? 'none' : 'flex',
        }}
        className="bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full shadow-2xl shadow-blue-500/30 flex items-center justify-center"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        data-testid="draggable-chat-button"
        aria-label="Open support chat"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            style={windowStyle}
            className="bg-slate-900/97 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            data-testid="chat-window"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-3 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-white font-semibold text-base leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
                  Paynex Support
                </h3>
                <p className="text-blue-100 text-xs">We are here to help 24/7</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsFullscreen((v) => !v)}
                  className="text-white/90 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                  aria-label={isFullscreen ? 'Minimize' : 'Expand'}
                  data-testid="chat-fullscreen-toggle"
                >
                  {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/90 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                  aria-label="Close chat"
                  data-testid="chat-close"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3" data-testid="chat-messages">
              {messages.length === 0 && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] p-3 rounded-2xl rounded-tl-sm bg-slate-800 text-slate-200">
                    <p className="text-sm">Hi! 👋 Welcome to Paynex support. How can I help you today?</p>
                  </div>
                </div>
              )}

              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`} data-testid={`chat-message-${msg.sender}`}>
                  <div className={`max-w-[80%] p-3 text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-blue-500 text-white rounded-2xl rounded-tr-sm'
                      : 'bg-slate-800 text-slate-200 rounded-2xl rounded-tl-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* Typing animation */}
              {isTyping && (
                <div className="flex justify-start" data-testid="chat-typing">
                  <div className="bg-slate-800 text-slate-200 rounded-2xl rounded-tl-sm p-3 flex items-center gap-1">
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}

              {/* Quick options */}
              {messages.length <= 1 && !isTyping && (
                <div className="space-y-2 pt-1" data-testid="chat-quick-options">
                  <p className="text-slate-500 text-xs">Quick options</p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleQuickOption(opt)}
                        className={`text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors inline-flex items-center gap-1.5 ${
                          opt.id === 'live'
                            ? 'bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 border border-blue-500/30'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                        }`}
                        data-testid={`chat-option-${opt.id}`}
                      >
                        {opt.label}
                        {opt.id === 'live' && <ExternalLink size={12} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input (always visible) */}
            <form onSubmit={handleSendMessage} className="border-t border-slate-800 p-3 shrink-0 bg-slate-900">
              <div className="flex gap-2 items-center">
                <input
                  data-testid="chat-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-full px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 text-sm"
                />
                <button
                  data-testid="chat-send-button"
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600 text-white p-2.5 rounded-full transition-colors shrink-0"
                  aria-label="Send message"
                >
                  <Send size={18} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default DraggableChat;
