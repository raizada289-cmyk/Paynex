import { useEffect, useRef } from 'react';

const CursorGlow = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let mouseX = -200, mouseY = -200;
    let renderX = -200, renderY = -200;
    let prevX = -200, prevY = -200;
    let velX = 0, velY = 0;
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

      renderX = lerp(renderX, mouseX, 0.15);
      renderY = lerp(renderY, mouseY, 0.15);

      velX = renderX - prevX;
      velY = renderY - prevY;
      prevX = renderX;
      prevY = renderY;

      const speed = Math.sqrt(velX * velX + velY * velY);
      const targetStretch = Math.min(1 + speed * 0.008, 1.2);
      const targetSqueeze = 1 / targetStretch;

      const angle = Math.atan2(velY, velX);

      stretchX = lerp(stretchX, speed > 0.5 ? targetStretch : 1, 0.1);
      stretchY = lerp(stretchY, speed > 0.5 ? targetSqueeze : 1, 0.1);

      const radius = 80;

      ctx.save();
      ctx.translate(renderX, renderY);
      ctx.rotate(angle);
      ctx.scale(stretchX, stretchY);

      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      grad.addColorStop(0, 'rgba(100, 130, 255, 0.18)');
      grad.addColorStop(0.3, 'rgba(140, 80, 220, 0.10)');
      grad.addColorStop(0.6, 'rgba(60, 200, 220, 0.05)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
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
        filter: 'blur(30px)',
      }}
      data-testid="cursor-glow-canvas"
    />
  );
};

export default CursorGlow;
