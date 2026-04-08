import React, { useEffect, useRef } from 'react';

const FluidCursor = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = window.innerWidth;
    let h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    const mouse = { x: w / 2, y: h / 2 };
    let isMoving = false;
    let moveTimer = null;

    const TRAIL_LENGTH = 50;
    const trail = [];

    for (let i = 0; i < TRAIL_LENGTH; i++) {
      trail.push({ x: mouse.x, y: mouse.y, vx: 0, vy: 0 });
    }

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      isMoving = true;
      clearTimeout(moveTimer);
      moveTimer = setTimeout(() => { isMoving = false; }, 100);
    };

    const handleResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    let fadeAlpha = 1;
    let raf;

    const animate = () => {
      ctx.clearRect(0, 0, w, h);

      // Update trail points with spring physics
      for (let i = 0; i < TRAIL_LENGTH; i++) {
        const p = trail[i];
        const target = i === 0 ? mouse : trail[i - 1];
        const spring = 0.28 - i * 0.003;
        const friction = 0.72 + i * 0.003;

        p.vx += (target.x - p.x) * spring;
        p.vy += (target.y - p.y) * spring;
        p.vx *= friction;
        p.vy *= friction;
        p.x += p.vx;
        p.y += p.vy;
      }

      // Fade when stopped
      if (isMoving) {
        fadeAlpha = Math.min(1, fadeAlpha + 0.08);
      } else {
        fadeAlpha = Math.max(0, fadeAlpha - 0.015);
      }

      if (fadeAlpha <= 0.001) {
        raf = requestAnimationFrame(animate);
        return;
      }

      // Draw fluid body using quadratic curves
      ctx.save();
      ctx.globalAlpha = fadeAlpha;

      // Outer glow layer
      const drawFluidLayer = (widthMult, colors, blur, alpha) => {
        ctx.save();
        ctx.globalAlpha = fadeAlpha * alpha;
        ctx.filter = `blur(${blur}px)`;
        ctx.beginPath();

        const head = trail[0];
        ctx.moveTo(head.x, head.y);

        // Right side
        for (let i = 1; i < TRAIL_LENGTH - 1; i++) {
          const p = trail[i];
          const next = trail[i + 1];
          const progress = i / TRAIL_LENGTH;
          const width = (1 - progress) * widthMult * (1 + Math.sin(Date.now() * 0.003 + i * 0.5) * 0.15);
          const nx = -(next.y - p.y);
          const ny = next.x - p.x;
          const len = Math.sqrt(nx * nx + ny * ny) || 1;
          const ox = (nx / len) * width;
          const oy = (ny / len) * width;
          const cpx = (p.x + next.x) / 2 + ox;
          const cpy = (p.y + next.y) / 2 + oy;
          ctx.quadraticCurveTo(p.x + ox, p.y + oy, cpx, cpy);
        }

        // Tail tip
        const tail = trail[TRAIL_LENGTH - 1];
        ctx.lineTo(tail.x, tail.y);

        // Left side (reverse)
        for (let i = TRAIL_LENGTH - 2; i >= 1; i--) {
          const p = trail[i];
          const next = trail[Math.max(0, i - 1)];
          const progress = i / TRAIL_LENGTH;
          const width = (1 - progress) * widthMult * (1 + Math.sin(Date.now() * 0.003 + i * 0.5) * 0.15);
          const nx = -(next.y - p.y);
          const ny = next.x - p.x;
          const len = Math.sqrt(nx * nx + ny * ny) || 1;
          const ox = -(nx / len) * width;
          const oy = -(ny / len) * width;
          const cpx = (p.x + next.x) / 2 + ox;
          const cpy = (p.y + next.y) / 2 + oy;
          ctx.quadraticCurveTo(p.x + ox, p.y + oy, cpx, cpy);
        }

        ctx.closePath();

        const grad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
        colors.forEach(([stop, color]) => grad.addColorStop(stop, color));
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      };

      // Large soft glow
      drawFluidLayer(32, [
        [0, 'rgba(56, 189, 248, 0.08)'],
        [0.5, 'rgba(139, 92, 246, 0.06)'],
        [1, 'rgba(6, 182, 212, 0.02)']
      ], 40, 0.6);

      // Medium glow
      drawFluidLayer(18, [
        [0, 'rgba(56, 189, 248, 0.25)'],
        [0.3, 'rgba(139, 92, 246, 0.2)'],
        [0.7, 'rgba(6, 182, 212, 0.15)'],
        [1, 'rgba(139, 92, 246, 0.03)']
      ], 16, 0.7);

      // Core bright trail
      drawFluidLayer(8, [
        [0, 'rgba(103, 232, 249, 0.6)'],
        [0.3, 'rgba(139, 92, 246, 0.5)'],
        [0.7, 'rgba(56, 189, 248, 0.3)'],
        [1, 'rgba(6, 182, 212, 0.05)']
      ], 4, 0.9);

      // Inner bright core
      drawFluidLayer(3, [
        [0, 'rgba(255, 255, 255, 0.7)'],
        [0.4, 'rgba(165, 180, 252, 0.5)'],
        [1, 'rgba(103, 232, 249, 0.1)']
      ], 1, 0.8);

      ctx.restore();

      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(moveTimer);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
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
        pointerEvents: 'none',
        zIndex: 1
      }}
      data-testid="fluid-cursor-canvas"
    />
  );
};

export default FluidCursor;
