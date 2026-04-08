import { useEffect, useRef } from 'react';

const CursorGlow = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let mouseX = -400, mouseY = -400;
    let smoothVelX = 0, smoothVelY = 0;
    let prevMouseX = -400, prevMouseY = -400;
    let stretchAmt = 1;
    let smoothAngle = 0;
    let time = 0;
    let animId;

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
      time += 0.018;

      // Raw velocity from cursor movement
      const rawVelX = mouseX - prevMouseX;
      const rawVelY = mouseY - prevMouseY;
      prevMouseX = mouseX;
      prevMouseY = mouseY;

      // Smooth velocity for stable stretch direction
      smoothVelX = lerp(smoothVelX, rawVelX, 0.25);
      smoothVelY = lerp(smoothVelY, rawVelY, 0.25);

      const speed = Math.sqrt(smoothVelX * smoothVelX + smoothVelY * smoothVelY);

      // Smooth angle — only update when moving to prevent jitter at rest
      if (speed > 0.5) {
        const targetAngle = Math.atan2(smoothVelY, smoothVelX);
        // Handle angle wrapping for smooth interpolation
        let diff = targetAngle - smoothAngle;
        if (diff > Math.PI) diff -= Math.PI * 2;
        if (diff < -Math.PI) diff += Math.PI * 2;
        smoothAngle += diff * 0.2;
      }

      // Stretch: front stays at cursor, body elongates backward
      const targetStretch = Math.min(1 + speed * 0.025, 1.5);
      stretchAmt = lerp(stretchAmt, speed > 0.4 ? targetStretch : 1, 0.1);
      const squeezeAmt = 1 / Math.sqrt(stretchAmt); // Preserve area, gentle squeeze

      // Subtle brightness pulse
      const pulse = 1 + Math.sin(time * 2.8) * 0.04;

      // --- Single continuous body, always anchored at cursor ---
      ctx.save();
      ctx.translate(mouseX, mouseY);
      ctx.rotate(smoothAngle);
      ctx.scale(stretchAmt, squeezeAmt);

      // Shift gradient center backward so the bright core hugs the front (cursor tip)
      const backShift = -(stretchAmt - 1) * 45;

      // LAYER: Outer aura (soft wide glow)
      const outerR = 130 * pulse;
      const outer = ctx.createRadialGradient(backShift * 0.8, 0, 0, backShift * 0.8, 0, outerR);
      outer.addColorStop(0, 'rgba(200, 80, 255, 0.32)');
      outer.addColorStop(0.3, 'rgba(160, 60, 240, 0.20)');
      outer.addColorStop(0.55, 'rgba(100, 80, 250, 0.10)');
      outer.addColorStop(0.8, 'rgba(60, 100, 255, 0.04)');
      outer.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(backShift * 0.8, 0, outerR, 0, Math.PI * 2);
      ctx.fill();

      // LAYER: Main neon body
      const mainR = 75 * pulse;
      const main = ctx.createRadialGradient(backShift * 0.5, 0, 0, backShift * 0.5, 0, mainR);
      main.addColorStop(0, 'rgba(240, 120, 255, 0.65)');
      main.addColorStop(0.2, 'rgba(220, 100, 250, 0.50)');
      main.addColorStop(0.45, 'rgba(180, 80, 245, 0.30)');
      main.addColorStop(0.7, 'rgba(130, 70, 240, 0.12)');
      main.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = main;
      ctx.beginPath();
      ctx.arc(backShift * 0.5, 0, mainR, 0, Math.PI * 2);
      ctx.fill();

      // LAYER: Bright neon core (always at front = 0,0 = cursor tip)
      const coreR = 35 * pulse;
      const core = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR);
      core.addColorStop(0, 'rgba(255, 200, 255, 0.90)');
      core.addColorStop(0.15, 'rgba(255, 160, 255, 0.72)');
      core.addColorStop(0.35, 'rgba(240, 120, 250, 0.45)');
      core.addColorStop(0.6, 'rgba(200, 90, 245, 0.18)');
      core.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();

      // LAYER: Hotspot (tiny intense center)
      const hotR = 12;
      const hot = ctx.createRadialGradient(0, 0, 0, 0, 0, hotR);
      hot.addColorStop(0, 'rgba(255, 230, 255, 0.95)');
      hot.addColorStop(0.5, 'rgba(255, 190, 255, 0.50)');
      hot.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = hot;
      ctx.beginPath();
      ctx.arc(0, 0, hotR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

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
        filter: 'blur(6px)',
      }}
      data-testid="cursor-glow-canvas"
    />
  );
};

export default CursorGlow;
