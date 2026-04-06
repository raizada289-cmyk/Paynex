import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';
import { generateRecentWithdrawals } from '../utils/mockData';

const RecentWithdrawalsTable = () => {
  const withdrawals = generateRecentWithdrawals();
  const displayWithdrawals = withdrawals.slice(0, 15);

  return (
    <section className="py-24 sm:py-32 bg-slate-950/30" data-testid="recent-withdrawals-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2
            className="text-2xl sm:text-3xl lg:text-4xl font-medium text-white mb-4"
            style={{ fontFamily: 'Outfit, sans-serif' }}
            data-testid="withdrawals-heading"
          >
            Recent Withdrawals
          </h2>
          <p className="text-slate-400">Live transactions from our users</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/50"
        >
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="withdrawals-table">
              <thead className="bg-slate-950/50 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {displayWithdrawals.map((withdrawal, idx) => (
                  <motion.tr
                    key={withdrawal.id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.02 }}
                    className="hover:bg-slate-800/30 transition-colors"
                    data-testid={`withdrawal-row-${idx}`}
                  >
                    <td className="px-6 py-4 text-slate-300">{withdrawal.name}</td>
                    <td
                      className="px-6 py-4 text-white font-semibold"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    >
                      ₹{withdrawal.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          withdrawal.method === 'UPI'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-purple-500/20 text-purple-400'
                        }`}
                      >
                        {withdrawal.method}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-2 text-green-500">
                        <CheckCircle size={16} />
                        {withdrawal.status}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default RecentWithdrawalsTable;