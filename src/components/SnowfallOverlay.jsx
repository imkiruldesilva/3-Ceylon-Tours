import { useEffect, useRef } from 'react';

export function SnowfallOverlay({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const flakeCount = isMobile ? 42 : 78;

    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.6 + 0.9,
      speedY: Math.random() * 0.72 + 0.35,
      speedX: Math.random() * 0.4 - 0.2,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: Math.random() * 0.012 + 0.005,
      opacity: Math.random() * 0.55 + 0.25,
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.driftPhase += f.driftSpeed;
        f.x += f.speedX + Math.sin(f.driftPhase) * 0.35;
        f.y += f.speedY;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();
      }
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] h-full w-full"
    />
  );
}
