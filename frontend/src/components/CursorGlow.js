import { useEffect, useRef } from 'react';

const CursorGlow = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let mouseX = -100, mouseY = -100;
    let lastX = -100, lastY = -100;
    let animId;

    const trail = [];
    const MAX_POINTS = 160;
    const FADE_MS = 5000;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener('mousemove', onMove);

    // Glow pass configs: [lineWidth, r, g, b, maxAlpha]
    const GLOW_PASSES = [
      [70,  255, 0,   180, 0.04],  // ambient bloom
      [48,  255, 20,  200, 0.07],  // wide bloom
      [32,  255, 40,  210, 0.12],  // outer glow
      [20,  255, 60,  225, 0.22],  // mid glow
      [11,  255, 100, 240, 0.45],  // inner glow
      [5.5, 255, 180, 250, 0.80],  // bright inner
      [2.5, 255, 235, 255, 1.00],  // hot core
    ];

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const now = performance.now();

      // Record point
      const dx = mouseX - lastX;
      const dy = mouseY - lastY;
      if (dx * dx + dy * dy > 2.5) {
        trail.push({ x: mouseX, y: mouseY, t: now });
        lastX = mouseX;
        lastY = mouseY;
      }

      while (trail.length > MAX_POINTS) trail.shift();
      while (trail.length > 0 && now - trail[0].t > FADE_MS) trail.shift();

      if (trail.length < 2) {
        animId = requestAnimationFrame(draw);
        return;
      }

      // Enable additive blending for real neon light stacking
      ctx.globalCompositeOperation = 'lighter';

      // Draw each glow pass as a full smooth path with per-segment fade
      for (let p = 0; p < GLOW_PASSES.length; p++) {
        const [lw, r, g, b, maxA] = GLOW_PASSES[p];

        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];

          const age0 = Math.max(0, 1 - (now - p0.t) / FADE_MS);
          const age1 = Math.max(0, 1 - (now - p1.t) / FADE_MS);
          const alpha = ((age0 + age1) / 2) * maxA;
          if (alpha < 0.003) continue;

          // Smooth curve control point
          let cx, cy;
          if (i < trail.length - 1) {
            cx = (p1.x + trail[i + 1].x) / 2;
            cy = (p1.y + trail[i + 1].y) / 2;
          } else {
            cx = p1.x;
            cy = p1.y;
          }

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo(p1.x, p1.y, cx, cy);
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          ctx.lineWidth = lw;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
      }

      // Head glow — bright neon dot at cursor tip
      if (trail.length > 0) {
        const h = trail[trail.length - 1];
        const ha = Math.max(0, 1 - (now - h.t) / FADE_MS);
        if (ha > 0.05) {
          // Bloom
          const b1 = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, 45);
          b1.addColorStop(0, `rgba(255, 60, 220, ${ha * 0.18})`);
          b1.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = b1;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 45, 0, Math.PI * 2);
          ctx.fill();

          // Hot center
          const b2 = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, 14);
          b2.addColorStop(0, `rgba(255, 245, 255, ${ha * 0.9})`);
          b2.addColorStop(0.4, `rgba(255, 160, 250, ${ha * 0.45})`);
          b2.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = b2;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 14, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Reset blending
      ctx.globalCompositeOperation = 'source-over';

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        pointerEvents: 'none',
      }}
      data-testid="cursor-glow-canvas"
    />
  );
};

export default CursorGlow;
