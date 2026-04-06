import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Shield, TrendingUp, HeadphonesIcon } from 'lucide-react';
import { features } from '../utils/mockData';

const iconMap = {
  Zap,
  Shield,
  TrendingUp,
  HeadphonesIcon
};

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24 sm:py-32" data-testid="features-section">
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
            data-testid="features-heading"
          >
            Why Choose Paynex?
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => {
            const Icon = iconMap[feature.icon];
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
                className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 hover:border-blue-500/50 transition-all shadow-2xl shadow-black/50"
                data-testid={`feature-card-${idx}`}
              >
                <div className="bg-blue-500/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="text-blue-500" size={24} />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Growth Chart Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="mt-16 flex justify-center"
        >
          <img
            src="https://static.prod-images.emergentagent.com/jobs/e226877b-b8f9-455a-a7e1-1fc87c244c35/images/9a19e533f25893a779fdb02759df1959c839e535d06d6f02f542aae483f118f5.png"
            alt="Growth Analytics"
            className="max-w-md opacity-70"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturesSection;