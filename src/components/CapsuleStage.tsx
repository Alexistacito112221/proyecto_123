import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../engine/soundEngine';
import type { CapsuleColorKey } from '../types/machine';
import { CapsuleVisual } from './CapsuleVisual';

interface CapsuleStageProps {
  colorKey: CapsuleColorKey;
  mode: 'EJECTING' | 'READY' | 'SHATTERING' | 'GOLDEN_EJECTING' | 'GOLDEN_OPENING';
  crackLevel: 0 | 1 | 2;
  hitImpactTick: number;
  chuteAnchorRef: React.RefObject<SVGGElement | null>;
  onEjectComplete: () => void;
  onCapsuleScreenPos?: (x: number, y: number) => void;
}

interface TransformState {
  x: number;
  y: number;
  scale: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  opacity: number;
}

/**
 * Controla la física real de expulsión, gravedad, rebotes y rodamiento
 * de la cápsula desde la boca del dispensador hasta el primer plano.
 */
export function CapsuleStage({
  colorKey,
  mode,
  crackLevel,
  hitImpactTick,
  chuteAnchorRef,
  onEjectComplete,
  onCapsuleScreenPos,
}: CapsuleStageProps) {
  const isGolden = mode === 'GOLDEN_EJECTING' || mode === 'GOLDEN_OPENING';
  const [pose, setPose] = useState<TransformState>({
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.56,
    scale: mode === 'READY' ? 1.15 : 0.35,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: mode === 'READY' ? 1 : 0,
  });
  const [hitSquash, setHitSquash] = useState(false);
  const completedRef = useRef(false);

  // Pequeña deformación reactiva cuando recibe un golpe de martillo
  useEffect(() => {
    if (hitImpactTick === 0) return;
    setHitSquash(true);
    const id = window.setTimeout(() => setHitSquash(false), 180);
    return () => window.clearTimeout(id);
  }, [hitImpactTick]);

  // Reporta la posición central de la cápsula al padre para efectos de partículas
  useEffect(() => {
    if (mode === 'READY' || mode === 'GOLDEN_OPENING') {
      const cx = window.innerWidth * 0.5;
      const cy = window.innerHeight * 0.55;
      onCapsuleScreenPos?.(cx, cy);
      setPose((prev) => ({
        ...prev,
        x: cx,
        y: cy,
        scale: isGolden ? 1.24 : 1.16,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        opacity: 1,
      }));
    }
  }, [mode, isGolden, onCapsuleScreenPos]);

  // Física de expulsión normal (gravedad + rebotes + rodamiento al frente)
  useEffect(() => {
    if (mode !== 'EJECTING') return;
    completedRef.current = false;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const rect = chuteAnchorRef.current?.getBoundingClientRect();

    const startX = rect ? rect.left + rect.width * 0.45 : w * 0.34;
    const startY = rect ? rect.top + rect.height * 0.55 : h * 0.64;
    const floorY = Math.min(h * 0.78, startY + 135);
    const targetX = w * 0.5;
    const targetY = h * 0.55;

    let x = startX;
    let y = startY;
    let vx = (targetX - startX) * 1.15 + 16;
    let vy = -155;
    let rotation = -24;
    let vRot = 310;
    let scale = 0.36;
    let scaleX = 1;
    let scaleY = 1;
    let bounces = 0;
    let phase: 'FALLING' | 'ROLL_TO_FRONT' = 'FALLING';
    let rollElapsed = 0;
    let rollStartX = x;
    let rollStartY = y;
    let rollStartRot = rotation;

    const gravity = 1580;
    let lastTime = performance.now();
    let rafId = 0;

    soundEngine.playCapsuleEject();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.035);
      lastTime = now;

      if (phase === 'FALLING') {
        vy += gravity * dt;
        x += vx * dt;
        y += vy * dt;
        rotation += vRot * dt;
        scale = Math.min(0.84, scale + dt * 0.55);

        // Relajar squash & stretch hacia (1, 1)
        scaleX += (1 - scaleX) * Math.min(1, dt * 15);
        scaleY += (1 - scaleY) * Math.min(1, dt * 15);

        if (y >= floorY) {
          y = floorY;
          const impactSpeed = Math.abs(vy);
          bounces += 1;

          if (bounces <= 2 && impactSpeed > 140) {
            const restitution = bounces === 1 ? 0.54 : 0.42;
            vy = -impactSpeed * restitution;
            vx *= 0.74;
            vRot *= 0.78;
            // Squash físico al chocar con el suelo
            const squashAmount = Math.min(0.24, impactSpeed / 2600);
            scaleX = 1 + squashAmount;
            scaleY = 1 - squashAmount * 0.9;
            soundEngine.playCapsuleBounce(bounces === 1 ? 0.95 : 0.55);
          } else {
            soundEngine.playCapsuleBounce(0.32);
            phase = 'ROLL_TO_FRONT';
            rollElapsed = 0;
            rollStartX = x;
            rollStartY = y;
            rollStartRot = rotation;
          }
        }
      } else {
        // Rueda hacia el primer plano y se agranda con suavidad
        rollElapsed += dt;
        const duration = 0.52;
        const t = Math.min(1, rollElapsed / duration);
        // Ease-out cubic
        const ease = 1 - Math.pow(1 - t, 3);

        x = rollStartX + (targetX - rollStartX) * ease;
        // Pequeño arco hacia arriba al acercarse a la cámara
        const lift = Math.sin(t * Math.PI) * 28;
        y = rollStartY + (targetY - rollStartY) * ease - lift;
        scale = 0.8 + (1.16 - 0.8) * ease;
        rotation = rollStartRot + (360 - (rollStartRot % 360)) * ease;
        scaleX = 1;
        scaleY = 1;

        if (t >= 1) {
          setPose({
            x: targetX,
            y: targetY,
            scale: 1.16,
            scaleX: 1,
            scaleY: 1,
            rotation: 0,
            opacity: 1,
          });
          onCapsuleScreenPos?.(targetX, targetY);
          if (!completedRef.current) {
            completedRef.current = true;
            onEjectComplete();
          }
          return;
        }
      }

      setPose({
        x,
        y,
        scale,
        scaleX,
        scaleY,
        rotation,
        opacity: 1,
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, chuteAnchorRef, onEjectComplete, onCapsuleScreenPos]);

  // Física especial lenta y mágica para la CÁPSULA DORADA final
  useEffect(() => {
    if (mode !== 'GOLDEN_EJECTING') return;
    completedRef.current = false;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const rect = chuteAnchorRef.current?.getBoundingClientRect();

    const startX = rect ? rect.left + rect.width * 0.45 : w * 0.34;
    const startY = rect ? rect.top + rect.height * 0.55 : h * 0.64;
    const targetX = w * 0.5;
    const targetY = h * 0.52;

    let elapsed = 0;
    const duration = 1.65;
    let lastTime = performance.now();
    let rafId = 0;

    soundEngine.playGoldenCapsule();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;
      elapsed += dt;

      const t = Math.min(1, elapsed / duration);
      // Curva suave y solemne
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const floatArc = Math.sin(t * Math.PI) * 58;

      const x = startX + (targetX - startX) * ease;
      const y = startY + (targetY - startY) * ease - floatArc;
      const scale = 0.38 + (1.26 - 0.38) * ease;
      const rotation = Math.sin(t * Math.PI * 2) * 14 * (1 - t);

      setPose({
        x,
        y,
        scale,
        scaleX: 1,
        scaleY: 1,
        rotation,
        opacity: Math.min(1, t * 4),
      });

      if (t >= 1) {
        onCapsuleScreenPos?.(targetX, targetY);
        if (!completedRef.current) {
          completedRef.current = true;
          onEjectComplete();
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, chuteAnchorRef, onEjectComplete, onCapsuleScreenPos]);

  if (mode === 'SHATTERING') {
    return null;
  }

  return (
    <div
      className={`capsule-stage-item ${mode === 'READY' ? 'capsule-stage-item--ready' : ''} ${
        isGolden ? 'capsule-stage-item--golden' : ''
      }`}
      style={{
        left: `${pose.x}px`,
        top: `${pose.y}px`,
        opacity: pose.opacity,
        transform: `translate(-50%, -50%) scale(${pose.scale * (hitSquash ? 1.12 : 1)}) scaleX(${
          pose.scaleX * (hitSquash ? 1.14 : 1)
        }) scaleY(${pose.scaleY * (hitSquash ? 0.84 : 1)}) rotate(${pose.rotation}deg)`,
      }}
    >
      {/* Sombra proyectada debajo de la cápsula */}
      <div
        className="capsule-ground-shadow"
        style={{
          opacity: mode === 'EJECTING' ? 0.35 : 0.48,
          transform: `scale(${mode === 'GOLDEN_OPENING' ? 0.7 : 1})`,
        }}
      />
      <CapsuleVisual
        colorKey={colorKey}
        size={136}
        crackLevel={crackLevel}
        isGolden={isGolden}
        splitOpen={mode === 'GOLDEN_OPENING'}
      />
    </div>
  );
}
