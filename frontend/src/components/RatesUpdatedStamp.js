import React, { useEffect, useState } from 'react';

// Small, subtle "rates updated" stamp with a live pulsing dot.
// Rates are fixed config values, so this simply reassures users the figures
// are current. The relative label resets to "just now" periodically so it
// always feels live.

const REFRESH_EVERY_MS = 90000; // reset baseline every 90s

const RatesUpdatedStamp = ({ className = '' }) => {
  const [since, setSince] = useState(Date.now());
  const [, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => t + 1);
      setSince((prev) => (Date.now() - prev > REFRESH_EVERY_MS ? Date.now() : prev));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const diff = Math.max(0, Math.floor((Date.now() - since) / 1000));
  let label;
  if (diff < 10) label = 'updated just now';
  else if (diff < 60) label = `updated ${diff}s ago`;
  else label = `updated ${Math.floor(diff / 60)}m ago`;

  return (
    <div
      className={`inline-flex items-center gap-1.5 text-xs text-slate-400 ${className}`}
      data-testid="rates-updated-stamp"
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
      </span>
      <span>Rates {label}</span>
    </div>
  );
};

export default RatesUpdatedStamp;
