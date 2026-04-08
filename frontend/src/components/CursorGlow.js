import { useEffect, useRef } from 'react';

const CursorGlow = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let mouseX = -400, mouseY = -400;
    let outerX = -400, outerY = -400;
    let prevOuterX = -400, prevOuterY = -400;
    let stretchX = 1, stretchY = 1;
    let animId;
    let time = 0;

    // Trail history — stores recent positions for liquid flow
    const trail = [];
    const TRAIL_LEN = 8;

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

    const lerp = (a, b, t) => a + (b - a) * t;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      time += 0.02;

      // Subtle pulse factor (smooth sine wave)
      const pulse = 1 + Math.sin(time * 2.5) * 0.06;

      // Outer glow follows cursor with elastic lag
      outerX = lerp(outerX, mouseX, 0.14);
      outerY = lerp(outerY, mouseY, 0.14);

      const velX = outerX - prevOuterX;
      const velY = outerY - prevOuterY;
      prevOuterX = outerX;
      prevOuterY = outerY;

      const speed = Math.sqrt(velX * velX + velY * velY);
      const angle = Math.atan2(velY, velX);

      const targetStretch = Math.min(1 + speed * 0.018, 1.4);
      const targetSqueeze = Math.max(1 / targetStretch, 0.75);

      stretchX = lerp(stretchX, speed > 0.4 ? targetStretch : 1, 0.1);
      stretchY = lerp(stretchY, speed > 0.4 ? targetSqueeze : 1, 0.1);

      // Record trail
      trail.unshift({ x: outerX, y: outerY });
      if (trail.length > TRAIL_LEN) trail.pop();

      // --- LAYER 1: Liquid trail (oldest to newest, fading) ---
      for (let i = trail.length - 1; i >= 1; i--) {
        const t = trail[i];
        const fade = 1 - (i / TRAIL_LEN);
        const trailR = 60 * fade * pulse;
        if (trailR < 5) continue;
        const tg = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, trailR);
        tg.addColorStop(0, `rgba(180, 80, 240, ${0.12 * fade})`);
        tg.addColorStop(0.5, `rgba(120, 60, 220, ${0.06 * fade})`);
        tg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(t.x, t.y, trailR, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- LAYER 2: Outer jelly glow (stretches with motion) ---
      ctx.save();
      ctx.translate(outerX, outerY);
      ctx.rotate(angle);
      ctx.scale(stretchX, stretchY);

      const outerR = 140 * pulse;
      const outer = ctx.createRadialGradient(0, 0, 0, 0, 0, outerR);
      outer.addColorStop(0, 'rgba(200, 90, 255, 0.38)');
      outer.addColorStop(0.25, 'rgba(160, 70, 235, 0.26)');
      outer.addColorStop(0.5, 'rgba(110, 80, 250, 0.14)');
      outer.addColorStop(0.75, 'rgba(70, 120, 255, 0.06)');
      outer.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.fill();

      // Inner jelly layer
      const jellyR = 80 * pulse;
      const jelly = ctx.createRadialGradient(0, 0, 0, 0, 0, jellyR);
      jelly.addColorStop(0, 'rgba(230, 120, 255, 0.50)');
      jelly.addColorStop(0.3, 'rgba(200, 90, 245, 0.35)');
      jelly.addColorStop(0.6, 'rgba(150, 80, 240, 0.18)');
      jelly.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = jelly;
      ctx.beginPath();
      ctx.arc(0, 0, jellyR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // --- LAYER 3: Core glow (FIXED to cursor, never stretches) ---
      // Bright core — always at exact cursor position
      const coreR = 45 * pulse;
      const coreGrad = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, coreR);
      coreGrad.addColorStop(0, 'rgba(255, 180, 255, 0.70)');
      coreGrad.addColorStop(0.25, 'rgba(240, 140, 255, 0.50)');
      coreGrad.addColorStop(0.55, 'rgba(200, 100, 250, 0.25)');
      coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Hot center spot
      const hotR = 18;
      const hot = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, hotR);
      hot.addColorStop(0, 'rgba(255, 210, 255, 0.80)');
      hot.addColorStop(0.4, 'rgba(255, 170, 255, 0.45)');
      hot.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = hot;
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, hotR, 0, Math.PI * 2);
      ctx.fill();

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
        filter: 'blur(8px)',
      }}
      data-testid="cursor-glow-canvas"
    />
  );
};

export default CursorGlow;
