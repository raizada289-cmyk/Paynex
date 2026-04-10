import React from 'react';
import { motion } from 'framer-motion';
import Marquee from 'react-fast-marquee';
import { cryptoRates } from '../utils/mockData';
import { TrendingUp, TrendingDown } from 'lucide-react';

const ScrollingRateBar = () => {
  return (
    <div className="marquee-container border-b border-slate-800" data-testid="scrolling-rate-bar">
      <Marquee gradient={false} speed={40}>
        {cryptoRates.map((rate, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 mx-6 py-3"
            data-testid={`rate-item-${rate.symbol}`}
          >
            <span
              className="text-white font-semibold"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              {rate.symbol}
            </span>
            <span
              className="text-slate-300"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              ₹{rate.price.toLocaleString('en-IN')}
            </span>
            {rate.change !== 0 && (
              <span
                className={`flex items-center gap-1 text-sm ${
                  rate.change > 0 ? 'text-green-500' : 'text-red-500'
                }`}
              >
                {rate.change > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {Math.abs(rate.change)}%
              </span>
            )}
          </div>
        ))}
      </Marquee>
    </div>
  );
};

export default ScrollingRateBar;