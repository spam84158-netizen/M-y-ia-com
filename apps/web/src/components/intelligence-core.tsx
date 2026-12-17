'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';

export type CoreState =
  | 'idle'
  | 'thinking'
  | 'researching'
  | 'coding'
  | 'creating'
  | 'executing'
  | 'reviewing'
  | 'completed'
  | 'error';

const STATE_LABELS: Record<CoreState, string> = {
  idle: 'Prêt',
  thinking: 'Réflexion',
  researching: 'Recherche',
  coding: 'Code',
  creating: 'Création',
  executing: 'Exécution',
  reviewing: 'Revue',
  completed: 'Terminé',
  error: 'Erreur',
};

interface Props {
  state?: CoreState;
  size?: number;
  className?: string;
}

/**
 * Intelligence Core (Livre 4.5)
 * - SVG/Canvas2D léger, pas de WebGL.
 * - État piloté par prop (sera branché au store d'événements réels).
 * - prefers-reduced-motion => statique + libellé.
 * - Pause quand onglet caché.
 */
export function IntelligenceCore({ state = 'idle', size = 160, className }: Props) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const rafRef = React.useRef<number>(0);
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const maxR = size * 0.42;
    const particles = Array.from({ length: 24 }, (_, i) => ({
      angle: (i / 24) * Math.PI * 2,
      radius: maxR * (0.55 + (i % 5) * 0.08),
      speed: 0.00025 + (i % 3) * 0.00008,
      size: 1 + (i % 3) * 0.6,
      gold: i % 3 !== 0,
    }));

    let running = true;
    let last = performance.now();
    let tick = 0;

    const onVisibility = () => {
      running = !document.hidden;
      if (running) {
        last = performance.now();
        rafRef.current = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    function color(gold: boolean, alpha: number) {
      return gold ? `rgba(212,175,106,${alpha})` : `rgba(201,205,211,${alpha})`;
    }

    function draw(now: number) {
      if (!running || !ctx) return;
      const dt = Math.min(now - last, 50);
      last = now;
      tick += dt;

      ctx.clearRect(0, 0, size, size);

      // motion profile per state
      const speedMul =
        state === 'thinking' ? 4 :
        state === 'researching' ? 2.5 :
        state === 'coding' ? 2 :
        state === 'executing' ? 3 :
        state === 'creating' ? 1.5 :
        state === 'error' ? 0.5 : 1;
      const breathe = 1 + Math.sin(tick / 3000) * (state === 'idle' ? 0.03 : 0.02);
      const pulse = state === 'thinking' ? 1 + Math.sin(tick / 300) * 0.06 :
                    state === 'completed' ? 1 + Math.max(0, 1 - tick / 1200) * 0.15 : 1;
      const contracted = state === 'error' ? 0.9 : 1;
      const r = maxR * breathe * pulse * contracted;

      // outer ring
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = state === 'error' ? 'rgba(229,88,79,0.45)' : 'rgba(212,175,106,0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // secondary ring
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(201,205,211,0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // scanning/researching arc
      if (state === 'researching' || state === 'reviewing') {
        const a = (tick / 900) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, a, a + Math.PI * 0.7);
        ctx.strokeStyle = 'rgba(212,175,106,0.7)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // coding segments
      if (state === 'coding') {
        const seg = Math.floor((tick / 220) % 8);
        for (let i = 0; i < 8; i++) {
          const a0 = (i / 8) * Math.PI * 2 - Math.PI / 2;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.86, a0 + 0.04, a0 + Math.PI / 4 - 0.04);
          ctx.strokeStyle = i <= seg ? 'rgba(212,175,106,0.65)' : 'rgba(201,205,211,0.1)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // executing progress ring
      if (state === 'executing') {
        const p = ((tick / 2000) % 1) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + p);
        ctx.strokeStyle = 'rgba(212,175,106,0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // particles
      for (const p of particles) {
        p.angle += p.speed * dt * speedMul;
        const wobble = Math.sin(tick / 800 + p.angle * 2) * (size * 0.01);
        const pr = p.radius * breathe * contracted + wobble;
        const x = cx + Math.cos(p.angle) * pr;
        const y = cy + Math.sin(p.angle) * pr;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = color(p.gold, p.gold ? 0.75 : 0.35);
        ctx.fill();
      }

      // core
      const coreR = size * 0.08 * (state === 'thinking' ? 1 + Math.sin(tick / 250) * 0.12 : 1);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.2);
      grad.addColorStop(0, state === 'error' ? 'rgba(229,88,79,0.9)' : 'rgba(244,244,245,0.95)');
      grad.addColorStop(0.5, state === 'error' ? 'rgba(229,88,79,0.25)' : 'rgba(212,175,106,0.35)');
      grad.addColorStop(1, 'rgba(212,175,106,0)');
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 2.2, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fillStyle = state === 'error' ? 'rgba(229,88,79,0.9)' : 'rgba(212,175,106,0.9)';
      ctx.fill();

      if (!reduced) {
        rafRef.current = requestAnimationFrame(draw);
      }
    }

    if (reduced) {
      // draw a single static frame
      draw(performance.now());
    } else {
      rafRef.current = requestAnimationFrame(draw);
    }

    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [size, state, reduced]);

  return (
    <div className={cn('inline-flex flex-col items-center gap-3', className)}>
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
      <div className="flex items-center gap-2 text-[12px] text-[var(--text-2)]">
        <span
          className={cn(
            'inline-block size-1.5 rounded-full',
            state === 'error' ? 'bg-[var(--danger)]' : state === 'completed' ? 'bg-[var(--success)]' : 'bg-[var(--accent)]',
          )}
        />
        <span>{STATE_LABELS[state]}</span>
      </div>
    </div>
  );
}
