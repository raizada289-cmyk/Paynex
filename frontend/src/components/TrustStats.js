import React from 'react';
import { motion } from 'framer-motion';
import { trustStats } from '../utils/mockData';

const TrustStats = () => {
  return (
    <section className="py-16 bg-slate-950/50" data-testid="trust-stats-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {trustStats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="text-center"
              data-testid={`trust-stat-${idx}`}
            >
              <h3
                className="text-3xl sm:text-4xl font-bold text-white mb-2"
                style={{ fontFamily: 'Outfit, sans-serif' }}
              >
                {stat.value}
              </h3>
              <p className="text-slate-400 text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustStats;