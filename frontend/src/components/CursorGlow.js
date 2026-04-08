import { useEffect, useRef } from 'react';

const CursorGlow = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let mouseX = -100, mouseY = -100;
    let animId;

    // Trail stores points with timestamps
    const trail = [];
    const MAX_POINTS = 120;
    const FADE_MS = 4500; // 4.5 second fade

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

    let lastX = -100, lastY = -100;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const now = performance.now();

      // Add point only if cursor moved
      const dx = mouseX - lastX;
      const dy = mouseY - lastY;
      if (dx * dx + dy * dy > 4) {
        trail.push({ x: mouseX, y: mouseY, t: now });
        lastX = mouseX;
        lastY = mouseY;
      }

      // Trim old points
      while (trail.length > MAX_POINTS) trail.shift();
      while (trail.length > 0 && now - trail[0].t > FADE_MS) trail.shift();

      if (trail.length < 2) {
        animId = requestAnimationFrame(draw);
        return;
      }

      // Draw the neon trail using segments with per-segment opacity
      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];

        // Age-based fade (0 = fully faded, 1 = fully bright)
        const age0 = 1 - (now - p0.t) / FADE_MS;
        const age1 = 1 - (now - p1.t) / FADE_MS;
        const alpha = Math.max(0, (age0 + age1) / 2);

        if (alpha <= 0) continue;

        // Smooth curve using midpoints for interpolation
        let cx, cy;
        if (i < trail.length - 1) {
          const p2 = trail[i + 1];
          cx = (p1.x + p2.x) / 2;
          cy = (p1.y + p2.y) / 2;
        } else {
          cx = p1.x;
          cy = p1.y;
        }

        // Outer glow (wide, soft)
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(p1.x, p1.y, cx, cy);
        ctx.strokeStyle = `rgba(180, 60, 220, ${alpha * 0.25})`;
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Mid glow
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(p1.x, p1.y, cx, cy);
        ctx.strokeStyle = `rgba(220, 80, 255, ${alpha * 0.5})`;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Bright core
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(p1.x, p1.y, cx, cy);
        ctx.strokeStyle = `rgba(255, 180, 255, ${alpha * 0.85})`;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      }

      // Bright dot at cursor head
      if (trail.length > 0) {
        const head = trail[trail.length - 1];
        const headAge = 1 - (now - head.t) / FADE_MS;
        if (headAge > 0) {
          const g = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 18);
          g.addColorStop(0, `rgba(255, 210, 255, ${headAge * 0.9})`);
          g.addColorStop(0.3, `rgba(240, 140, 255, ${headAge * 0.5})`);
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 18, 0, Math.PI * 2);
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
        filter: 'blur(1px)',
      }}
      data-testid="cursor-glow-canvas"
    />
  );
};

export default CursorGlow;
