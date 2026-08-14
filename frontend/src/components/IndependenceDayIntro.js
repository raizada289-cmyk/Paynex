import React, { useEffect, useState } from 'react';
import './IndependenceDayIntro.css';

// ============================================================
// TEMPORARY Independence Day opening animation.
// Self-contained overlay shown once per browser session on load,
// then it unmounts and the existing Paynex site appears normally.
// Touches no existing functionality.
// ============================================================

const SESSION_KEY = 'pnx_indep_intro_v1';

// Shared wavy diagonal flight path (bottom-left -> upper-right).
const RIBBON_PATH =
  'M -60 1020 C 180 860, 150 700, 380 600 C 560 525, 620 380, 760 300 C 880 232, 900 100, 1080 -40';

// Subtle, low-volume cinematic whoosh generated with the Web Audio API.
// No external asset. If autoplay is blocked, it silently does nothing —
// the intro never waits for audio and never prompts the user.
function playWhoosh() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    if (ctx.state === 'suspended') { ctx.resume().catch(() => {}); }

    const dur = 0.7;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      // gentle noise, fading in amplitude for a soft fly-by feel
      data[i] = (Math.random() * 2 - 1) * (i / data.length);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 0.8;

    const now = ctx.currentTime;
    band.frequency.setValueAtTime(350, now);
    band.frequency.exponentialRampToValueAtTime(1700, now + 0.32);
    band.frequency.exponentialRampToValueAtTime(300, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.18); // low + professional
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noise.connect(band);
    band.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
    noise.onended = () => { try { ctx.close(); } catch (e) { /* noop */ } };
  } catch (e) {
    /* audio blocked -> continue silently */
  }
}

// A few soft floating particles (premium, not confetti).
const PARTICLES = Array.from({ length: 14 }).map((_, i) => ({
  id: i,
  left: Math.random() * 100,
  top: 42 + Math.random() * 52,
  size: 3 + Math.random() * 4,
  color: ['#FF9933', '#FFFFFF', '#138808', '#ffd27a'][i % 4],
  delay: 1.55 + Math.random() * 1.1,
  dur: 2 + Math.random() * 1.4,
}));

const CHAKRA_SPOKES = Array.from({ length: 24 });

export default function IndependenceDayIntro() {
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem(SESSION_KEY); } catch (e) { return true; }
  });
  const [exit, setExit] = useState(false);

  useEffect(() => {
    if (!show) return undefined;
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) { /* noop */ }

    const whoosh = setTimeout(() => playWhoosh(), 120); // synced with plane entry
    const startExit = setTimeout(() => setExit(true), 2900);
    const remove = setTimeout(() => setShow(false), 3500);

    return () => {
      clearTimeout(whoosh);
      clearTimeout(startExit);
      clearTimeout(remove);
    };
  }, [show]);

  if (!show) return null;

  return (
    <div className={`pnx-indep-overlay${exit ? ' pnx-exit' : ''}`} aria-hidden="true">
      <div className="pnx-vignette" />

      {/* Flowing Indian tricolor ribbon that the aircraft trails behind it */}
      <div className="pnx-ribbon-wrap">
        <svg className="pnx-ribbon" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <g transform="translate(0,-30)">
            <path className="pnx-band pnx-saffron" pathLength="1" strokeWidth="34" d={RIBBON_PATH} />
          </g>
          <g>
            <path className="pnx-band pnx-white" pathLength="1" strokeWidth="34" d={RIBBON_PATH} />
          </g>
          <g transform="translate(0,30)">
            <path className="pnx-band pnx-green" pathLength="1" strokeWidth="34" d={RIBBON_PATH} />
          </g>
        </svg>
      </div>

      {/* Elegant aircraft flying diagonally bottom-left -> upper-right */}
      <div className="pnx-plane">
        <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="pnxJet" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#dbe6f5" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>
          {/* vertical stabilizer / tail */}
          <path d="M24 60 L 40 26 L 50 28 L 44 60 Z" fill="url(#pnxJet)" />
          {/* upper wing */}
          <path d="M96 58 L 132 22 L 150 24 L 118 56 Z" fill="url(#pnxJet)" />
          {/* lower wing */}
          <path d="M96 64 L 132 100 L 150 98 L 118 66 Z" fill="url(#pnxJet)" />
          {/* fuselage */}
          <path
            d="M192 60 C 150 45, 88 43, 28 50 C 16 51.5, 8 55, 4 60 C 8 65, 16 68.5, 28 70 C 88 77, 150 75, 192 60 Z"
            fill="url(#pnxJet)"
          />
          {/* cockpit */}
          <path d="M170 57 C 178 57, 184 58.5, 187 60 C 184 61.5, 178 63, 170 63 Z" fill="#7fa8ff" opacity="0.85" />
        </svg>
      </div>

      {/* Soft floating particles */}
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className="pnx-particle"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: p.color,
            boxShadow: `0 0 8px ${p.color}`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
          }}
        />
      ))}

      {/* Centered greeting revealed after the aircraft passes */}
      <div className="pnx-text">
        <svg className="pnx-chakra" viewBox="-25 -25 50 50" xmlns="http://www.w3.org/2000/svg">
          <circle cx="0" cy="0" r="21" fill="none" stroke="#7fa8ff" strokeWidth="2.4" />
          <circle cx="0" cy="0" r="3" fill="#7fa8ff" />
          {CHAKRA_SPOKES.map((_, i) => {
            const a = (i * 15 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={Math.cos(a) * 4}
                y1={Math.sin(a) * 4}
                x2={Math.cos(a) * 19}
                y2={Math.sin(a) * 19}
                stroke="#7fa8ff"
                strokeWidth="1.1"
              />
            );
          })}
        </svg>
        <h1 className="pnx-title">🇮🇳 HAPPY INDEPENDENCE DAY 🇮🇳</h1>
        <div className="pnx-sub">80th Independence Day</div>
        <div className="pnx-greet">Team Paynex wishes you a Happy 80th Independence Day 🇮🇳</div>
      </div>
    </div>
  );
}
