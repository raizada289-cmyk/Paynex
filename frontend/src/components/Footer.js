import React from 'react';
import { Mail, MessageCircle } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'Outfit, sans-serif' }}>
              Paynex
            </h3>
            <p className="text-slate-400 text-sm">
              Fast, secure, and reliable crypto exchange platform.
            </p>
          </div>

          {/* About */}
          <div>
            <h4 className="text-white font-semibold mb-4">About</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <a href="#rates" className="text-slate-400 hover:text-white text-sm transition-colors">
                  Rates
                </a>
              </li>
              <li>
                <a href="#features" className="text-slate-400 hover:text-white text-sm transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#support" className="text-slate-400 hover:text-white text-sm transition-colors">
                  Support
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <div className="space-y-3">
              <a
                href="mailto:support@paynex.co"
                className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors"
                data-testid="footer-email"
              >
                <Mail size={16} />
                support@paynex.co
              </a>
              <a
                href="https://t.me/paynex_support"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors"
                data-testid="footer-telegram"
              >
                <MessageCircle size={16} />
                @paynex_support
              </a>
              <p className="text-slate-500 text-xs mt-4">
                Our support team is available 24/7.
              </p>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="border-t border-slate-800 mt-8 pt-8">
          <p className="text-slate-500 text-xs text-center" data-testid="footer-disclaimer">
            Disclaimer: All transactions are processed manually. Processing time may vary.
          </p>
          <p className="text-slate-600 text-xs text-center mt-2">
            © 2024 Paynex. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;