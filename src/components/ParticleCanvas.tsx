import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { CapsulePalette } from '../types/machine';

export interface ParticleCanvasHandle {
  burstSparks: (x: number, y: number, color: string) => void;
  burstShatter: (x: number, y: number, palette: CapsulePalette) => void;
  burstGolden: (x: number, y: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  highlight?: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  drag: number;
  kind: 'shard' | 'spark' | 'star' | 'heart' | 'ring';
}

interface Props {
  ambientGolden?: boolean;
}

export const ParticleCanvas = forwardRef<ParticleCanvasHandle, Props>(
  ({ ambientGolden = false }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const ambientGoldenRef = useRef(ambientGolden);

    useEffect(() => {
      ambientGoldenRef.current = ambientGolden;
    }, [ambientGolden]);

    useImperativeHandle(ref, () => ({
      burstSparks(x: number, y: number, color: string) {
        const list = particlesRef.current;
        list.push({
          x,
          y,
          vx: 0,
          vy: 0,
          size: 16,
          rotation: 0,
          vRot: 0,
          color: '#ffffff',
          alpha: 0.9,
          life: 0,
          maxLife: 0.28,
          gravity: 0,
          drag: 1,
          kind: 'ring',
        });

        for (let i = 0; i < 16; i += 1) {
          const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
          const speed = 120 + Math.random() * 240;
          list.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60,
            size: 4 + Math.random() * 6,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 14,
            color: i % 3 === 0 ? '#ffffff' : color,
            alpha: 1,
            life: 0,
            maxLife: 0.35 + Math.random() * 0.25,
            gravity: 620,
            drag: 0.96,
            kind: i % 4 === 0 ? 'star' : 'spark',
          });
        }
      },

      burstShatter(x: number, y: number, palette: CapsulePalette) {
        const list = particlesRef.current;

        // Onda expansiva de impacto
        list.push({
          x,
          y,
          vx: 0,
          vy: 0,
          size: 24,
          rotation: 0,
          vRot: 0,
          color: palette.topLight,
          alpha: 0.95,
          life: 0,
          maxLife: 0.4,
          gravity: 0,
          drag: 1,
          kind: 'ring',
        });

        // Fragmentos de plástico brillante
        const shardColors = [
          palette.topMain,
          palette.topLight,
          palette.bottomMain,
          palette.topShadow,
          palette.band,
        ];
        for (let i = 0; i < 32; i += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 150 + Math.random() * 440;
          list.push({
            x: x + (Math.random() - 0.5) * 28,
            y: y + (Math.random() - 0.5) * 28,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 150,
            size: 9 + Math.random() * 14,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 18,
            color: shardColors[i % shardColors.length],
            highlight: '#ffffff',
            alpha: 1,
            life: 0,
            maxLife: 0.72 + Math.random() * 0.45,
            gravity: 980,
            drag: 0.975,
            kind: 'shard',
          });
        }

        // Destellos y estrellitas
        for (let i = 0; i < 24; i += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 90 + Math.random() * 320;
          list.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 90,
            size: 6 + Math.random() * 8,
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 8,
            color: i % 2 === 0 ? '#fff6c4' : '#ffffff',
            alpha: 1,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.4,
            gravity: 340,
            drag: 0.95,
            kind: i % 3 === 0 ? 'heart' : 'star',
          });
        }
      },

      burstGolden(x: number, y: number) {
        const list = particlesRef.current;
        list.push({
          x,
          y,
          vx: 0,
          vy: 0,
          size: 30,
          rotation: 0,
          vRot: 0,
          color: '#ffe57f',
          alpha: 0.95,
          life: 0,
          maxLife: 0.75,
          gravity: 0,
          drag: 1,
          kind: 'ring',
        });

        const colors = ['#fff5b8', '#ffd24c', '#ff9e7d', '#ffffff', '#ff7aa2'];
        for (let i = 0; i < 42; i += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 60 + Math.random() * 260;
          list.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 110,
            size: 7 + Math.random() * 11,
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 5,
            color: colors[i % colors.length],
            alpha: 1,
            life: 0,
            maxLife: 1.1 + Math.random() * 0.9,
            gravity: 120,
            drag: 0.97,
            kind: i % 3 === 0 ? 'heart' : 'star',
          });
        }
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let rafId = 0;
      let lastTime = performance.now();
      let ambientAccumulator = 0;

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();
      window.addEventListener('resize', resize);

      const drawHeart = (size: number) => {
        ctx.beginPath();
        const s = size * 0.55;
        ctx.moveTo(0, s * 0.4);
        ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.9, -s * 1.25, 0, -s * 0.55);
        ctx.bezierCurveTo(s * 0.9, -s * 1.25, s, -s * 0.35, 0, s * 0.4);
        ctx.closePath();
        ctx.fill();
      };

      const drawStar = (size: number) => {
        ctx.beginPath();
        const outer = size * 0.6;
        const inner = size * 0.22;
        for (let i = 0; i < 8; i += 1) {
          const r = i % 2 === 0 ? outer : inner;
          const a = (i * Math.PI) / 4;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
      };

      const tick = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);

        // Partículas suaves doradas y corazones durante el gran final
        if (ambientGoldenRef.current) {
          ambientAccumulator += dt;
          if (ambientAccumulator > 0.14) {
            ambientAccumulator = 0;
            particlesRef.current.push({
              x: Math.random() * w,
              y: h + 16,
              vx: (Math.random() - 0.5) * 28,
              vy: -(48 + Math.random() * 55),
              size: 7 + Math.random() * 9,
              rotation: Math.random() * Math.PI,
              vRot: (Math.random() - 0.5) * 1.6,
              color: Math.random() > 0.45 ? '#ffe794' : '#ff9db6',
              alpha: 0.82,
              life: 0,
              maxLife: 4.5 + Math.random() * 2,
              gravity: -6,
              drag: 0.996,
              kind: Math.random() > 0.5 ? 'heart' : 'star',
            });
          }
        }

        const list = particlesRef.current;
        for (let i = list.length - 1; i >= 0; i -= 1) {
          const p = list[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            list.splice(i, 1);
            continue;
          }

          const progress = p.life / p.maxLife;
          p.vy += p.gravity * dt;
          p.vx *= Math.pow(p.drag, dt * 60);
          p.vy *= Math.pow(p.drag, dt * 60);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rotation += p.vRot * dt;

          const currentAlpha = p.alpha * (1 - progress * progress);
          ctx.save();
          ctx.globalAlpha = Math.max(0, currentAlpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);

          if (p.kind === 'ring') {
            const radius = p.size + progress * 145;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(1, 6 * (1 - progress));
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, Math.PI * 2);
            ctx.stroke();
          } else if (p.kind === 'shard') {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.moveTo(-p.size * 0.6, -p.size * 0.35);
            ctx.quadraticCurveTo(0, -p.size * 0.72, p.size * 0.65, -p.size * 0.12);
            ctx.lineTo(p.size * 0.25, p.size * 0.52);
            ctx.lineTo(-p.size * 0.48, p.size * 0.34);
            ctx.closePath();
            ctx.fill();
            // Reflejo plástico
            ctx.fillStyle = 'rgba(255,255,255,0.55)';
            ctx.beginPath();
            ctx.ellipse(-p.size * 0.12, -p.size * 0.16, p.size * 0.28, p.size * 0.1, -0.4, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'star') {
            ctx.fillStyle = p.color;
            drawStar(p.size);
          } else if (p.kind === 'heart') {
            ctx.fillStyle = p.color;
            drawHeart(p.size);
          } else {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        className="particle-canvas"
        aria-hidden="true"
      />
    );
  },
);

ParticleCanvas.displayName = 'ParticleCanvas';
