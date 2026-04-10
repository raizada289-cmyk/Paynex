import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Marquee from 'react-fast-marquee';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { fetchMarketData } from '../utils/coinGeckoAPI';

const LiveCryptoTicker = () => {
  const [cryptoData, setCryptoData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await fetchMarketData();
      if (data.length > 0) {
        setCryptoData(data);
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-black/40 border-b border-slate-800/50 py-3">
        <div className="text-center text-slate-500 text-sm">Loading live rates...</div>
      </div>
    );
  }

  return (
    <div className="bg-black/40 backdrop-blur-sm border-b border-slate-800/50" data-testid="live-crypto-ticker">
      <Marquee gradient={false} speed={40}>
        {cryptoData.map((crypto, idx) => (
          <div
            key={idx}
            className="flex items-center gap-3 mx-8 py-3"
            data-testid={`ticker-item-${crypto.symbol}`}
          >
            <span
              className="text-white font-semibold text-sm"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              {crypto.symbol}
            </span>
            <span
              className="text-slate-300 text-sm"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              ₹{crypto.price?.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
            {crypto.change !== 0 && (
              <span
                className={`flex items-center gap-1 text-xs ${
                  crypto.change > 0 ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {crypto.change > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {Math.abs(crypto.change).toFixed(2)}%
              </span>
            )}
          </div>
        ))}
      </Marquee>
    </div>
  );
};

export default LiveCryptoTicker;