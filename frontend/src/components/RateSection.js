import React from 'react';
import { motion } from 'framer-motion';
import { rateCards } from '../utils/mockData';

const RateSection = () => {
  return (
    <section id="rates" className="py-24 sm:py-32" data-testid="rate-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2
            className="text-2xl sm:text-3xl lg:text-4xl font-medium text-white mb-4"
            style={{ fontFamily: 'Outfit, sans-serif' }}
            data-testid="rate-section-heading"
          >
            Current Exchange Rates
          </h2>
          <p className="text-slate-400" data-testid="rate-section-subheading">
            Rates may vary based on market conditions
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rateCards.map((card, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -4 }}
              className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-8 hover:border-slate-700 transition-all shadow-2xl shadow-black/50 relative"
              data-testid={`rate-card-${idx}`}
            >
              {card.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-blue-500 text-white text-xs font-semibold px-4 py-1 rounded-full">
                    {card.badge}
                  </span>
                </div>
              )}
              <div className="text-center">
                <p className="text-slate-400 mb-2">{card.type}</p>
                <h3
                  className="text-5xl font-bold text-white mb-2"
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                  data-testid={`rate-value-${idx}`}
                >
                  ₹{card.rate}
                </h3>
                <p className="text-slate-500 text-sm">per USDT</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RateSection;