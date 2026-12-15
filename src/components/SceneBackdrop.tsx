import React, { useEffect, useRef, useState } from 'react';

interface SceneBackdropProps {
  imageUrl: string;
  alt: string;
  scrimVariant?: 'title' | 'stage' | 'quarantine' | 'victory';
  celebrate?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rot: number;
  vrot: number;
}

const CELEBRATION_COLORS = ['#F4B400', '#1E8A5B', '#D92638', '#38BDF8', '#F8FAFC'];

export const SceneBackdrop: React.FC<SceneBackdropProps> = ({
  imageUrl,
  alt,
  scrimVariant = 'stage',
  celebrate = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  // Pooled zero-GC celebration particles on victory screen only
  useEffect(() => {
    if (!celebrate) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const POOL_SIZE = 72;
    const pool: Particle[] = Array.from({ length: POOL_SIZE }, (_, idx) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 32,
      vy: 28 + Math.random() * 54,
      size: 4 + (idx % 5) * 1.4,
      color: CELEBRATION_COLORS[idx % CELEBRATION_COLORS.length],
      alpha: 0.45 + Math.random() * 0.45,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.5,
    }));

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < POOL_SIZE; i++) {
        const p = pool[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        if (p.y > canvas.height + 16) {
          p.y = -12;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -16) p.x = canvas.width + 12;
        if (p.x > canvas.width + 16) p.x = -12;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [celebrate]);

  const scrimClass =
    scrimVariant === 'title'
      ? 'bg-gradient-to-r from-[#07111F]/96 via-[#0B192C]/82 to-[#0B192C]/45'
      : scrimVariant === 'quarantine'
        ? 'bg-gradient-to-b from-[#2B0910]/92 via-[#150914]/92 to-[#07111F]/96'
        : scrimVariant === 'victory'
          ? 'bg-gradient-to-b from-[#07111F]/80 via-[#0B192C]/82 to-[#07111F]/95'
          : 'bg-gradient-to-b from-[#07111F]/88 via-[#0B192C]/88 to-[#07111F]/95';

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
      {!imgFailed ? (
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center transition-opacity duration-300"
        />
      ) : (
        <div
          aria-hidden="true"
          className="h-full w-full bg-[radial-gradient(ellipse_at_top_right,#1A3354_0%,#0B192C_58%,#07111F_100%)]"
        />
      )}

      <div className={`absolute inset-0 ${scrimClass}`} />

      {celebrate && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full pointer-events-none"
        />
      )}
    </div>
  );
};
