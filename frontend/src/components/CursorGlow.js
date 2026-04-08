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
    let time = 0;

    const trail = [];
    const MAX_POINTS = 150;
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

    // Draws a smooth path through points with quadratic curves
    const tracePath = (points, now) => {
      if (points.length < 2) return;
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length - 1; i++) {
        const mx = (points[i].x + points[i + 1].x) / 2;
        const my = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, mx, my);
      }
      const last = points[points.length - 1];
      ctx.lineTo(last.x, last.y);
    };

    // Draw a single glow pass with per-segment alpha
    const drawGlowPass = (points, now, width, r, g, b, maxAlpha) => {
      for (let i = 1; i < points.length; i++) {
        const p0 = points[i - 1];
        const p1 = points[i];
        const age0 = Math.max(0, 1 - (now - p0.t) / FADE_MS);
        const age1 = Math.max(0, 1 - (now - p1.t) / FADE_MS);
        const alpha = ((age0 + age1) / 2) * maxAlpha;
        if (alpha <= 0.005) continue;

        // Shimmer: subtle brightness variation per segment
        const shimmer = 1 + Math.sin(time * 4 + i * 0.5) * 0.08;

        let cx, cy;
        if (i < points.length - 1) {
          cx = (p1.x + points[i + 1].x) / 2;
          cy = (p1.y + points[i + 1].y) / 2;
        } else {
          cx = p1.x;
          cy = p1.y;
        }

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(p1.x, p1.y, cx, cy);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(alpha * shimmer, 1)})`;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      time += 0.016;
      const now = performance.now();

      // Add point if cursor moved enough
      const dx = mouseX - lastX;
      const dy = mouseY - lastY;
      if (dx * dx + dy * dy > 3) {
        trail.push({ x: mouseX, y: mouseY, t: now });
        lastX = mouseX;
        lastY = mouseY;
      }

      // Trim
      while (trail.length > MAX_POINTS) trail.shift();
      while (trail.length > 0 && now - trail[0].t > FADE_MS) trail.shift();

      if (trail.length < 2) {
        animId = requestAnimationFrame(draw);
        return;
      }

      // === LAYER 1: Background illumination (very wide, very soft) ===
      drawGlowPass(trail, now, 60, 255, 40, 200, 0.06);

      // === LAYER 2: Wide outer bloom ===
      drawGlowPass(trail, now, 38, 255, 50, 210, 0.12);

      // === LAYER 3: Outer glow ===
      drawGlowPass(trail, now, 24, 255, 60, 220, 0.22);

      // === LAYER 4: Mid glow (neon pink) ===
      drawGlowPass(trail, now, 14, 255, 80, 235, 0.45);

      // === LAYER 5: Inner glow (bright pink-white) ===
      drawGlowPass(trail, now, 7, 255, 150, 245, 0.75);

      // === LAYER 6: Hot core (near white) ===
      drawGlowPass(trail, now, 3, 255, 220, 255, 0.95);

      // === Bright head glow at cursor tip ===
      if (trail.length > 0) {
        const head = trail[trail.length - 1];
        const headAge = Math.max(0, 1 - (now - head.t) / FADE_MS);
        if (headAge > 0.1) {
          // Wide bloom around head
          const bloom = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 50);
          bloom.addColorStop(0, `rgba(255, 100, 240, ${headAge * 0.25})`);
          bloom.addColorStop(0.5, `rgba(255, 50, 210, ${headAge * 0.08})`);
          bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = bloom;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 50, 0, Math.PI * 2);
          ctx.fill();

          // Bright head dot
          const g = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 16);
          g.addColorStop(0, `rgba(255, 240, 255, ${headAge * 0.95})`);
          g.addColorStop(0.3, `rgba(255, 180, 255, ${headAge * 0.65})`);
          g.addColorStop(0.7, `rgba(255, 80, 240, ${headAge * 0.25})`);
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 16, 0, Math.PI * 2);
          ctx.fill();
        }
      }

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
