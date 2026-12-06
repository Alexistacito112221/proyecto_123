import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../engine/soundEngine';

interface HammerMinigameProps {
  crackLevel: 0 | 1 | 2;
  disabled?: boolean;
  onHit: (power: 'normal' | 'strong') => void;
}

type SwingStage = 'IDLE' | 'WINDUP' | 'SWINGING' | 'IMPACT' | 'RECOVER';

/**
 * Minijuego interactivo del martillo (Estado D).
 * Soporta tanto tocar directamente como mantener presionado y deslizar hacia abajo (swipe)
 * en cualquier navegador móvil (incluyendo iOS Safari, Chrome y el navegador interno de WhatsApp).
 */
export function HammerMinigame({ crackLevel, disabled = false, onHit }: HammerMinigameProps) {
  const [stage, setStage] = useState<SwingStage>('IDLE');
  const [dragWindup, setDragWindup] = useState(0);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  const gestureRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    maxPullUp: number;
  }>({ active: false, startX: 0, startY: 0, maxPullUp: 0 });

  const busyRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const executeSwing = useCallback(
    (power: 'normal' | 'strong') => {
      if (busyRef.current || disabled) return;
      busyRef.current = true;
      gestureRef.current.active = false;
      setDragWindup(0);

      setStage('WINDUP');

      const t1 = window.setTimeout(() => {
        setStage('SWINGING');
        soundEngine.playHammerSwing();
      }, power === 'strong' ? 70 : 120);

      const t2 = window.setTimeout(() => {
        setStage('IMPACT');
        onHit(power);
      }, power === 'strong' ? 165 : 220);

      const t3 = window.setTimeout(() => {
        setStage('RECOVER');
      }, power === 'strong' ? 285 : 340);

      const t4 = window.setTimeout(() => {
        setStage('IDLE');
        busyRef.current = false;
      }, power === 'strong' ? 420 : 475);

      timersRef.current.push(t1, t2, t3, t4);
    },
    [disabled, onHit],
  );

  const startGesture = useCallback(
    (x: number, y: number) => {
      if (disabled || busyRef.current) return;
      soundEngine.unlock();
      gestureRef.current = {
        active: true,
        startX: x,
        startY: y,
        maxPullUp: 0,
      };
    },
    [disabled],
  );

  const moveGesture = useCallback(
    (x: number, y: number) => {
      const g = gestureRef.current;
      if (!g.active || busyRef.current) return;

      const dx = x - g.startX;
      const dy = y - g.startY;

      const pullCharge = Math.max(0, Math.min(1, (-dy + dx * 0.6) / 85));
      if (pullCharge > g.maxPullUp) {
        g.maxPullUp = pullCharge;
      }
      setDragWindup(pullCharge);

      if (dy > 50 || dx < -58) {
        g.active = false;
        executeSwing(g.maxPullUp > 0.3 || crackLevel >= 1 ? 'strong' : 'normal');
      }
    },
    [crackLevel, executeSwing],
  );

  const endGesture = useCallback(() => {
    const g = gestureRef.current;
    if (!g.active) return;
    g.active = false;
    if (busyRef.current) return;

    if (g.maxPullUp >= 0.5) {
      executeSwing('strong');
    } else {
      executeSwing('normal');
    }
  }, [executeSwing]);

  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;

    const onTouchStart = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
      const t = e.touches[0];
      if (t) startGesture(t.clientX, t.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!gestureRef.current.active) return;
      if (e.cancelable) e.preventDefault();
      const t = e.touches[0];
      if (t) moveGesture(t.clientX, t.clientY);
    };
    const onTouchEnd = () => endGesture();

    el.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: false });
    window.addEventListener('touchcancel', onTouchEnd, { passive: false });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [startGesture, moveGesture, endGesture]);

  let angle = 22 + dragWindup * 44;
  let translateX = dragWindup * 16;
  let translateY = -dragWindup * 18;

  if (stage === 'WINDUP') {
    angle = 62;
    translateX = 18;
    translateY = -20;
  } else if (stage === 'SWINGING' || stage === 'IMPACT') {
    angle = -58;
    translateX = -26;
    translateY = 14;
  } else if (stage === 'RECOVER') {
    angle = 8;
    translateX = 0;
    translateY = 0;
  }

  const transitionCss =
    stage === 'SWINGING'
      ? 'transform 0.095s cubic-bezier(0.7, 0, 1, 0.55)'
      : stage === 'WINDUP'
        ? 'transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)'
        : stage === 'IMPACT'
          ? 'transform 0.05s ease-out'
          : stage === 'RECOVER'
            ? 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)'
            : dragWindup > 0
              ? 'none'
              : 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <div
      ref={overlayRef}
      className="hammer-overlay"
      onMouseDown={(e) => {
        e.preventDefault();
        startGesture(e.clientX, e.clientY);
      }}
      onMouseMove={(e) => {
        if (gestureRef.current.active) {
          moveGesture(e.clientX, e.clientY);
        }
      }}
      onMouseUp={() => endGesture()}
      role="button"
      tabIndex={0}
      aria-label="Golpear la cápsula con el martillo"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          executeSwing('normal');
        }
      }}
    >
      {/* Anillo de impacto táctil sobre la cápsula */}
      <div className={`hammer-target-ring ${crackLevel >= 1 ? 'hammer-target-ring--cracked' : ''}`} />

      {/* Martillo de juguete 3D brillante */}
      <div className="hammer-enter-wrap">
        <div className={stage === 'IDLE' && dragWindup === 0 ? 'hammer-float-wrap' : undefined}>
          <div
            className="hammer-actor"
            style={{
              transform: `translate(${translateX}px, ${translateY}px) rotate(${angle}deg)`,
              transition: transitionCss,
            }}
          >
            <svg viewBox="0 0 150 170" width="136" height="154" aria-hidden="true">
              <defs>
                <linearGradient id="hammerWood" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffe5be" />
                  <stop offset="45%" stopColor="#f3b873" />
                  <stop offset="100%" stopColor="#c78038" />
                </linearGradient>
                <linearGradient id="hammerHead" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffb44c" />
                  <stop offset="50%" stopColor="#ff7c14" />
                  <stop offset="100%" stopColor="#c94900" />
                </linearGradient>
                <linearGradient id="hammerCapMint" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#d4faf3" />
                  <stop offset="50%" stopColor="#7cd4c6" />
                  <stop offset="100%" stopColor="#4aa396" />
                </linearGradient>
              </defs>

              <rect
                x="64"
                y="52"
                width="22"
                height="108"
                rx="11"
                fill="url(#hammerWood)"
                stroke="#b66f2b"
                strokeOpacity="0.35"
                strokeWidth="2"
              />
              <rect x="69" y="64" width="5" height="82" rx="2.5" fill="#fff5e3" opacity="0.55" />
              <rect x="62" y="114" width="26" height="44" rx="12" fill="url(#hammerCapMint)" />
              <rect x="67" y="121" width="5" height="30" rx="2.5" fill="#ffffff" opacity="0.55" />

              <rect
                x="24"
                y="18"
                width="102"
                height="54"
                rx="22"
                fill="url(#hammerHead)"
                stroke="#b94100"
                strokeOpacity="0.32"
                strokeWidth="2"
              />
              <rect x="16" y="21" width="22" height="48" rx="11" fill="url(#hammerCapMint)" />
              <rect x="112" y="21" width="22" height="48" rx="11" fill="url(#hammerCapMint)" />

              <rect x="64" y="18" width="22" height="54" rx="4" fill="#fff8ee" opacity="0.9" />
              <path
                d="M 75 40 C 72 35 65 37 67 43 C 69 48 75 52 75 52 C 75 52 81 48 83 43 C 85 37 78 35 75 40 Z"
                fill="#f25c43"
              />

              <rect x="34" y="24" width="80" height="9" rx="4.5" fill="#ffffff" opacity="0.45" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
