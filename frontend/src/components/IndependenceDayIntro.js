import React, { useEffect, useState, useCallback } from 'react';
import './IndependenceDayIntro.css';

// ============================================================
// Premium Independence Day cinematic opening intro (~10s).
// Self-contained overlay shown once per browser session on load.
// It NEVER reloads the page, NEVER touches auth/session/Firebase.
// A "Skip Intro" button closes it immediately. If audio is blocked
// the intro still runs normally.
// ============================================================

const SESSION_KEY = 'pnx_indep_intro_v2';

// Shared wavy diagonal flight path (lower-left -> upper-right).
const RIBBON_PATH =
  'M -60 1020 C 180 860, 150 700, 380 600 C 560 525, 620 380, 760 300 C 880 232, 900 100, 1080 -40';

// Short, cinematic aircraft fly-by whoosh via the Web Audio API.
// No external asset. Noticeable but not loud. Silent no-op if blocked.
function playWhoosh() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    if (ctx.state === 'suspended') { ctx.resume().catch(() => {}); }

    const dur = 0.9;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      // amplitude swells then fades -> a passing fly-by feel
      const env = Math.sin(Math.PI * t);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 0.9;

    const now = ctx.currentTime;
    band.frequency.setValueAtTime(320, now);
    band.frequency.exponentialRampToValueAtTime(1800, now + 0.42);
    band.frequency.exponentialRampToValueAtTime(280, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.22); // noticeable, not loud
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

// Soft, premium floating particles (not confetti).
const PARTICLES = Array.from({ length: 22 }).map((_, i) => ({
  id: i,
  left: Math.random() * 100,
  top: 10 + Math.random() * 85,
  size: 2 + Math.random() * 4,
  color: ['#FF9933', '#FFFFFF', '#138808', '#ffd27a'][i % 4],
  delay: Math.random() * 6,
  dur: 4 + Math.random() * 4,
}));

const CHAKRA_SPOKES = Array.from({ length: 24 });

function Chakra({ className }) {
  return (
    <svg className={className} viewBox="-25 -25 50 50" xmlns="http://www.w3.org/2000/svg">
      <circle cx="0" cy="0" r="21" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="0" cy="0" r="3" fill="currentColor" />
      {CHAKRA_SPOKES.map((_, i) => {
        const a = (i * 15 * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={Math.cos(a) * 4}
            y1={Math.sin(a) * 4}
            x2={Math.cos(a) * 19}
            y2={Math.sin(a) * 19}
            stroke="currentColor"
            strokeWidth="1"
          />
        );
      })}
    </svg>
  );
}

export default function IndependenceDayIntro() {
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem(SESSION_KEY); } catch (e) { return true; }
  });
  const [exit, setExit] = useState(false);

  const close = useCallback(() => {
    setExit(true);
    // fade first, then unmount -> no reload, no state changes
    setTimeout(() => setShow(false), 620);
  }, []);

  useEffect(() => {
    if (!show) return undefined;
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) { /* noop */ }

    const whoosh = setTimeout(() => playWhoosh(), 2200); // synced with aircraft entry
    const startExit = setTimeout(() => setExit(true), 9400);
    const remove = setTimeout(() => setShow(false), 10000);

    return () => {
      clearTimeout(whoosh);
      clearTimeout(startExit);
      clearTimeout(remove);
    };
  }, [show]);

  if (!show) return null;

  return (
    <div className={`pnx-indep-overlay${exit ? ' pnx-exit' : ''}`} role="dialog" aria-label="Independence Day greeting">
      {/* depth / lighting layers */}
      <div className="pnx-vignette" />
      <div className="pnx-glow pnx-glow-a" />
      <div className="pnx-glow pnx-glow-b" />
      <Chakra className="pnx-chakra-bg" />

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

      {/* Flowing Indian tricolor ribbon trailing the aircraft */}
      <div className="pnx-ribbon-wrap">
        <svg className="pnx-ribbon" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <g transform="translate(0,-30)">
            <path className="pnx-band pnx-saffron" pathLength="1" strokeWidth="30" d={RIBBON_PATH} />
          </g>
          <g>
            <path className="pnx-band pnx-white" pathLength="1" strokeWidth="30" d={RIBBON_PATH} />
          </g>
          <g transform="translate(0,30)">
            <path className="pnx-band pnx-green" pathLength="1" strokeWidth="30" d={RIBBON_PATH} />
          </g>
        </svg>
      </div>

      {/* Military-style aircraft with a subtle motion streak */}
      <div className="pnx-plane">
        <svg viewBox="0 0 200 120" style={{ overflow: 'visible' }} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="pnxJet" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#c9d6ea" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
            <linearGradient id="pnxTrail" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          {/* speed streak (motion blur feel) */}
          <path className="pnx-trail" d="M -150 57 L 26 55 L 26 65 L -150 63 Z" fill="url(#pnxTrail)" />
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

      {/* Opening flourish (Scene 1) */}
      <div className="pnx-flourish">Celebrating the spirit of freedom</div>

      {/* Main message + Paynex message (Scenes 3 & 4) */}
      <div className="pnx-stage">
        <div className="pnx-content">
          <Chakra className="pnx-chakra" />
          <h1 className="pnx-title">🇮🇳 HAPPY INDEPENDENCE DAY 🇮🇳</h1>
          <div className="pnx-sub">80th Independence Day</div>
          <div className="pnx-greet">Team Paynex wishes you a Happy 80th Independence Day 🇮🇳</div>

          <div className="pnx-promo">
            <div className="pnx-promo-accent" />
            <div className="pnx-promo-title">Celebrate Independence with Paynex 🇮🇳</div>
            <div className="pnx-promo-badge">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span>30 Days Anti-Freezing Protection Guarantee</span>
            </div>
            <div className="pnx-promo-text">Trade with confidence with Paynex&apos;s 30-day anti-freezing protection policy.</div>
          </div>
        </div>
      </div>

      {/* Skip Intro */}
      <button type="button" className="pnx-skip" onClick={close} aria-label="Skip intro">
        Skip Intro <span className="pnx-skip-arrow">→</span>
      </button>
    </div>
  );
}
