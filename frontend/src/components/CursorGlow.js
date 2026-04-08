import { useEffect, useRef } from 'react';

const CursorGlow = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let mouseX = -300, mouseY = -300;
    let renderX = -300, renderY = -300;
    let prevX = -300, prevY = -300;
    let stretchX = 1, stretchY = 1;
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

      renderX = lerp(renderX, mouseX, 0.22);
      renderY = lerp(renderY, mouseY, 0.22);

      const velX = renderX - prevX;
      const velY = renderY - prevY;
      prevX = renderX;
      prevY = renderY;

      const speed = Math.sqrt(velX * velX + velY * velY);
      const angle = Math.atan2(velY, velX);

      const targetStretch = Math.min(1 + speed * 0.012, 1.3);
      const targetSqueeze = 1 / targetStretch;

      stretchX = lerp(stretchX, speed > 0.3 ? targetStretch : 1, 0.12);
      stretchY = lerp(stretchY, speed > 0.3 ? targetSqueeze : 1, 0.12);

      ctx.save();
      ctx.translate(renderX, renderY);
      ctx.rotate(angle);
      ctx.scale(stretchX, stretchY);

      // Outer glow — diffuse aura
      const outerR = 120;
      const outer = ctx.createRadialGradient(0, 0, 0, 0, 0, outerR);
      outer.addColorStop(0, 'rgba(190, 80, 240, 0.28)');
      outer.addColorStop(0.3, 'rgba(150, 60, 220, 0.16)');
      outer.addColorStop(0.6, 'rgba(90, 100, 250, 0.08)');
      outer.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.fill();

      // Mid glow — pink/purple dominant
      const midR = 70;
      const mid = ctx.createRadialGradient(0, 0, 0, 0, 0, midR);
      mid.addColorStop(0, 'rgba(220, 110, 255, 0.55)');
      mid.addColorStop(0.3, 'rgba(190, 80, 240, 0.38)');
      mid.addColorStop(0.55, 'rgba(140, 80, 245, 0.22)');
      mid.addColorStop(0.8, 'rgba(100, 120, 255, 0.10)');
      mid.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.arc(0, 0, midR, 0, Math.PI * 2);
      ctx.fill();

      // Hot core — bright pink center
      const coreR = 28;
      const core = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR);
      core.addColorStop(0, 'rgba(250, 160, 255, 0.6)');
      core.addColorStop(0.4, 'rgba(220, 120, 250, 0.35)');
      core.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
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
        filter: 'blur(12px)',
      }}
      data-testid="cursor-glow-canvas"
    />
  );
};

export default CursorGlow;
