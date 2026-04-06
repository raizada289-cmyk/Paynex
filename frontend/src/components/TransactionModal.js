import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Hash, Wallet, TrendingUp } from 'lucide-react';

const TransactionModal = ({ transaction, type, isOpen, onClose }) => {
  if (!transaction) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'text-green-500 bg-green-500/20';
      case 'Processing': return 'text-blue-500 bg-blue-500/20';
      case 'Pending': return 'text-yellow-500 bg-yellow-500/20';
      default: return 'text-slate-500 bg-slate-500/20';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            data-testid="transaction-modal-backdrop"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl" data-testid="transaction-modal">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white" style={{ fontFamily: 'Outfit, sans-serif' }}>
                  {type === 'deposit' ? 'Deposit Details' : 'Withdrawal Details'}
                </h3>
                <button
                  onClick={onClose}
                  data-testid="modal-close-button"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Content */}
              <div className="space-y-4">
                {/* Amount */}
                <div className="bg-slate-950 rounded-lg p-4">
                  <p className="text-slate-400 text-sm mb-1">Amount</p>
                  <p
                    className="text-3xl font-bold text-white"
                    style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    data-testid="modal-amount"
                  >
                    {type === 'deposit' 
                      ? `${transaction.amount} USDT`
                      : `₹${transaction.amount.toLocaleString('en-IN')}`
                    }
                  </p>
                  {type === 'deposit' && transaction.inrAmount && (
                    <p className="text-slate-400 text-sm mt-1">
                      ≈ ₹{transaction.inrAmount.toLocaleString('en-IN')}
                    </p>
                  )}
                </div>

                {/* Status */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Status</span>
                  <span className={`px-3 py-1 rounded text-sm font-medium ${getStatusColor(transaction.status)}`}>
                    {transaction.status}
                  </span>
                </div>

                {/* Date */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-2">
                    <Calendar size={18} />
                    Date
                  </span>
                  <span className="text-white">{formatDate(transaction.timestamp)}</span>
                </div>

                {/* Transaction ID */}
                {transaction.txid && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Hash size={18} className="text-slate-400" />
                      <span className="text-slate-400">Transaction ID</span>
                    </div>
                    <div className="bg-slate-950 rounded-lg p-3">
                      <p
                        className="text-slate-300 text-sm break-all"
                        style={{ fontFamily: 'JetBrains Mono, monospace' }}
                      >
                        {transaction.txid}
                      </p>
                    </div>
                  </div>
                )}

                {/* Method (for withdrawals) */}
                {type === 'withdrawal' && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-2">
                      <Wallet size={18} />
                      Method
                    </span>
                    <span className="text-white">{transaction.method}</span>
                  </div>
                )}

                {/* ID */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Transaction #</span>
                  <span className="text-slate-300 text-sm" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    {transaction.id}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-6 pt-6 border-t border-slate-800">
                {transaction.status === 'Pending' && (
                  <p className="text-slate-400 text-sm text-center">
                    Your transaction is being processed. This usually takes 5-10 minutes.
                  </p>
                )}
                {transaction.status === 'Processing' && (
                  <p className="text-blue-400 text-sm text-center flex items-center justify-center gap-2">
                    <TrendingUp size={16} />
                    Processing... Almost there!
                  </p>
                )}
                {transaction.status === 'Completed' && (
                  <p className="text-green-400 text-sm text-center">
                    Transaction completed successfully!
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TransactionModal;