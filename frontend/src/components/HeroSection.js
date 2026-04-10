import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getUser } from '../utils/storage';

const HeroSection = () => {
  const navigate = useNavigate();
  const user = getUser();

  const handleStartSelling = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/register');
    }
  };

  return (
    <section className="relative py-24 sm:py-32 overflow-hidden" data-testid="hero-section">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://static.prod-images.emergentagent.com/jobs/e226877b-b8f9-455a-a7e1-1fc87c244c35/images/d2d91204a4a10582caedbee66dffaa86b6a5a291f35573b87bc248ad1c3989f7.png"
          alt=""
          className="w-full h-full object-cover opacity-40"
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white mb-6 leading-tight"
              style={{ fontFamily: 'Outfit, sans-serif' }}
              data-testid="hero-heading"
            >
              Sell USDT Instantly with Paynex
            </h1>
            <p className="text-xl text-slate-300 mb-8" data-testid="hero-subheading">
              Fast, Secure and Reliable Crypto Exchange Platform
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleStartSelling}
                data-testid="hero-start-selling-button"
                className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all hover:-translate-y-1 flex items-center justify-center gap-2 shadow-xl shadow-blue-500/20"
              >
                Start Selling
                <ArrowRight size={20} />
              </button>
              <button
                onClick={() => document.getElementById('rates')?.scrollIntoView({ behavior: 'smooth' })}
                data-testid="hero-view-rates-button"
                className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all hover:-translate-y-1"
              >
                View Rates
              </button>
            </div>
          </motion.div>

          {/* Right Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex justify-center"
          >
            <img
              src="https://static.prod-images.emergentagent.com/jobs/e226877b-b8f9-455a-a7e1-1fc87c244c35/images/2b839c2e2a7e5453e0ffd996db5c99919f9df74e6ce7d21c4487a496ac749cc8.png"
              alt="USDT Crypto"
              className="w-full max-w-md drop-shadow-2xl"
              data-testid="hero-image"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;