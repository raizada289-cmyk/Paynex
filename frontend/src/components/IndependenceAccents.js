import React from 'react';
import './IndependenceAccents.css';

// ============================================================
// Very subtle, decorative Independence Day accents for the hero.
// Purely visual: absolutely positioned, pointer-events: none,
// low opacity. Never interferes with text or existing layout.
// ============================================================

const SPOKES = Array.from({ length: 24 });

export default function IndependenceAccents() {
  return (
    <div className="pnx-accents" aria-hidden="true">
      {/* subtle tricolor glow ribbon near the top edge of the hero */}
      <div className="pnx-accent-ribbon" />

      {/* faint Ashoka Chakra watermark */}
      <svg className="pnx-accent-chakra" viewBox="-25 -25 50 50" xmlns="http://www.w3.org/2000/svg">
        <circle cx="0" cy="0" r="21" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="0" cy="0" r="2.4" fill="currentColor" />
        {SPOKES.map((_, i) => {
          const a = (i * 15 * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={Math.cos(a) * 3.5}
              y1={Math.sin(a) * 3.5}
              x2={Math.cos(a) * 19}
              y2={Math.sin(a) * 19}
              stroke="currentColor"
              strokeWidth="0.8"
            />
          );
        })}
      </svg>
    </div>
  );
}
