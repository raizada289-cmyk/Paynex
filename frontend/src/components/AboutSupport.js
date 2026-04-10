import React from 'react';
import { motion } from 'framer-motion';
import { Mail, MessageCircle } from 'lucide-react';

const AboutSupport = () => {
  return (
    <>
      {/* About Section */}
      <section className="py-24 sm:py-32" data-testid="about-section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-medium text-white mb-6"
              style={{ fontFamily: 'Outfit, sans-serif' }}
              data-testid="about-heading"
            >
              About Paynex
            </h2>
            <p className="text-slate-300 text-lg leading-relaxed" data-testid="about-text">
              Paynex is a fast-growing crypto exchange platform providing instant USDT to INR
              conversion services. We have been serving users for over 2+ years with smooth and
              reliable transactions.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Support Section */}
      <section id="support" className="py-24 sm:py-32 bg-slate-950/50" data-testid="support-section">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-medium text-white mb-6"
              style={{ fontFamily: 'Outfit, sans-serif' }}
              data-testid="support-heading"
            >
              24/7 Support
            </h2>
            <p className="text-slate-400 mb-8">Our support team is available 24/7.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
              <motion.a
                href="mailto:support@paynex.co"
                whileHover={{ scale: 1.05 }}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-blue-500/50 transition-all"
                data-testid="support-email-card"
              >
                <div className="bg-blue-500/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <Mail className="text-blue-500" size={24} />
                </div>
                <h3 className="text-white font-semibold mb-2">Email</h3>
                <p className="text-slate-400 text-sm">support@paynex.co</p>
              </motion.a>

              <motion.a
                href="https://t.me/paynex_support"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.05 }}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-blue-500/50 transition-all"
                data-testid="support-telegram-card"
              >
                <div className="bg-blue-500/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <MessageCircle className="text-blue-500" size={24} />
                </div>
                <h3 className="text-white font-semibold mb-2">Telegram</h3>
                <p className="text-slate-400 text-sm">@paynex_support</p>
              </motion.a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default AboutSupport;