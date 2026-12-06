import { useCallback, useEffect, useRef, useState } from 'react';
import { CapsuleCounter } from './components/CapsuleCounter';
import { CapsuleStage } from './components/CapsuleStage';
import { FinalPaperNote } from './components/FinalPaperNote';
import { HammerMinigame } from './components/HammerMinigame';
import { MemoryMachineSVG } from './components/MemoryMachineSVG';
import { MemoryRevealModal } from './components/MemoryRevealModal';
import {
  ParticleCanvas,
  type ParticleCanvasHandle,
} from './components/ParticleCanvas';
import { CAPSULE_PALETTES } from './data/memories';
import { useLeverPhysics } from './hooks/useLeverPhysics';
import { useMemoryMachine } from './hooks/useMemoryMachine';
import type { CapsuleColorKey } from './types/machine';

interface TouchBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function App() {
  const particleRef = useRef<ParticleCanvasHandle | null>(null);
  const chuteAnchorRef = useRef<SVGGElement | null>(null);
  const leverAnchorRef = useRef<SVGRectElement | null>(null);
  const leverHitDivRef = useRef<HTMLDivElement | null>(null);

  const [leverBox, setLeverBox] = useState<TouchBox | null>(null);

  const capsulePosRef = useRef<{ x: number; y: number }>({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 200,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.55 : 420,
  });

  const [shakeClass, setShakeClass] = useState<'' | 'screen-shake' | 'screen-shake--heavy'>('');

  const handleCapsuleScreenPos = useCallback((x: number, y: number) => {
    capsulePosRef.current = { x, y };
  }, []);

  const triggerScreenShake = useCallback((heavy = false) => {
    setShakeClass('');
    window.requestAnimationFrame(() => {
      setShakeClass(heavy ? 'screen-shake--heavy' : 'screen-shake');
      window.setTimeout(() => setShakeClass(''), heavy ? 360 : 220);
    });
  }, []);

  const handleSparks = useCallback((color: string) => {
    const { x, y } = capsulePosRef.current;
    particleRef.current?.burstSparks(x, y, color);
  }, []);

  const handleShatterBurst = useCallback((colorKey: CapsuleColorKey) => {
    const { x, y } = capsulePosRef.current;
    particleRef.current?.burstShatter(x, y, CAPSULE_PALETTES[colorKey]);
  }, []);

  const handleGoldenBurst = useCallback(() => {
    const x = window.innerWidth * 0.5;
    const y = window.innerHeight * 0.52;
    particleRef.current?.burstGolden(x, y);
  }, []);

  const machine = useMemoryMachine({
    onSparks: handleSparks,
    onShatterBurst: handleShatterBurst,
    onGoldenBurst: handleGoldenBurst,
    onScreenShake: triggerScreenShake,
  });

  const lever = useLeverPhysics({
    enabled: machine.leverEnabled,
    onPullStart: machine.handlePullStart,
    onPullCancel: machine.handlePullCancel,
    onTrigger: machine.handleLeverTrigger,
  });

  // Sincroniza la zona táctil HTML exactamente sobre la palanca del SVG en cualquier celular
  const updateLeverBox = useCallback(() => {
    const el = leverAnchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      // Agrega margen cómodo alrededor para que el pulgar siempre agarre al primer intento
      setLeverBox({
        left: Math.max(0, rect.left - 14),
        top: Math.max(0, rect.top - 14),
        width: Math.max(88, rect.width + 28),
        height: Math.max(170, rect.height + 32),
      });
    }
  }, []);

  useEffect(() => {
    updateLeverBox();
    const raf = window.requestAnimationFrame(updateLeverBox);
    window.addEventListener('resize', updateLeverBox);
    window.addEventListener('orientationchange', updateLeverBox);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateLeverBox);
      window.removeEventListener('orientationchange', updateLeverBox);
    };
  }, [updateLeverBox, machine.phase]);

  const isLeverBoxReady = leverBox !== null;
  const { beginDrag } = lever;

  // Listener nativo no-pasivo en el elemento HTML para bloquear el scroll móvil al agarrar la palanca
  useEffect(() => {
    const el = leverHitDivRef.current;
    if (!el || !isLeverBoxReady) return;

    const onTouchStart = (e: TouchEvent) => {
      if (!machine.leverEnabled) return;
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      const touch = e.touches[0];
      if (touch) {
        beginDrag(touch.clientY);
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: false });
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
    };
  }, [machine.leverEnabled, isLeverBoxReady, beginDrag]);

  const showSpotlight =
    machine.phase === 'READY_TO_BREAK' ||
    machine.phase === 'SHATTERING' ||
    machine.phase === 'FINAL_OPENING' ||
    machine.phase === 'FINISHED';

  const isGoldenScene =
    machine.phase === 'FINAL_DISPENSING' ||
    machine.phase === 'FINAL_OPENING' ||
    machine.phase === 'FINISHED';

  const capsuleStageMode = (() => {
    if (machine.phase === 'DISPENSING' && machine.ejectingCapsule) return 'EJECTING' as const;
    if (machine.phase === 'READY_TO_BREAK') return 'READY' as const;
    if (machine.phase === 'SHATTERING') return 'SHATTERING' as const;
    if (machine.phase === 'FINAL_DISPENSING' && machine.ejectingCapsule) {
      return 'GOLDEN_EJECTING' as const;
    }
    if (machine.phase === 'FINAL_OPENING') return 'GOLDEN_OPENING' as const;
    return null;
  })();

  return (
    <main
      className={`game-viewport ${isGoldenScene ? 'game-viewport--golden' : ''} ${shakeClass}`}
    >
      {/* Fondo de estudio cálido fiel a la referencia */}
      <div className="studio-backdrop" aria-hidden="true" />

      {/* Contador mínimo de cápsulas restantes */}
      {machine.phase !== 'FINISHED' && (
        <CapsuleCounter
          remainingTotal={machine.remainingTotal}
          isFinalOnly={machine.isFinalOnly}
        />
      )}

      {/* Escenario principal: la máquina ocupa prácticamente toda la pantalla */}
      <section
        className={`machine-stage ${showSpotlight ? 'machine-stage--dimmed' : ''}`}
        aria-label="Máquina de recuerdos"
      >
        <MemoryMachineSVG
          leverProgress={lever.leverProgress}
          faceMood={machine.faceMood}
          isShaking={machine.isMachineShaking}
          isGoldenMode={isGoldenScene || machine.isFinalOnly}
          remainingTotal={machine.remainingTotal}
          initialTotal={machine.initialTotal}
          leverEnabled={machine.leverEnabled}
          isLeverGrabbing={lever.isGrabbing}
          showLeverCue={machine.phase === 'IDLE'}
          leverAnchorRef={leverAnchorRef}
          chuteAnchorRef={chuteAnchorRef}
        />
      </section>

      {/* Zona táctil HTML dedicada sobre la palanca (compatible al 100% con iOS Safari y Android) */}
      {machine.leverEnabled && leverBox && (
        <div
          ref={leverHitDivRef}
          className="lever-touch-zone"
          style={{
            left: `${leverBox.left}px`,
            top: `${leverBox.top}px`,
            width: `${leverBox.width}px`,
            height: `${leverBox.height}px`,
          }}
          onMouseDown={(e) => {
            e.preventDefault();
            lever.beginDrag(e.clientY);
          }}
          role="slider"
          aria-label="Mantén presionada la palanca y desliza hacia abajo"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(lever.leverProgress * 100)}
          tabIndex={0}
        />
      )}

      {/* Fondo de enfoque suave cuando la cápsula pasa al primer plano */}
      <div
        className={`focus-scrim ${showSpotlight ? 'focus-scrim--visible' : ''} ${
          isGoldenScene ? 'focus-scrim--golden' : ''
        }`}
        aria-hidden="true"
      />

      {/* Cápsula física en movimiento / primer plano / apertura dorada */}
      {capsuleStageMode && (
        <CapsuleStage
          colorKey={machine.activeCapsuleColor}
          mode={capsuleStageMode}
          crackLevel={machine.crackLevel}
          hitImpactTick={machine.hitImpactTick}
          chuteAnchorRef={chuteAnchorRef}
          onEjectComplete={machine.handleEjectComplete}
          onCapsuleScreenPos={handleCapsuleScreenPos}
        />
      )}

      {/* Minijuego táctil del martillo (solo en cápsulas normales) */}
      {machine.phase === 'READY_TO_BREAK' && (
        <HammerMinigame
          crackLevel={machine.crackLevel}
          onHit={machine.handleHammerHit}
        />
      )}

      {/* Revelación del recuerdo */}
      {machine.phase === 'REVEALING_MEMORY' && machine.activeMemory && (
        <MemoryRevealModal
          memory={machine.activeMemory}
          onClose={machine.handleCloseMemory}
        />
      )}

      {/* Papelito final desplegable de la cápsula dorada */}
      {(machine.phase === 'FINAL_OPENING' || machine.phase === 'FINISHED') && (
        <FinalPaperNote unfolded={machine.paperUnfolded} />
      )}

      {/* Capa de partículas físicas (fragmentos plásticos, chispas, brillos y corazones) */}
      <ParticleCanvas
        ref={particleRef}
        ambientGolden={machine.phase === 'FINAL_OPENING' || machine.phase === 'FINISHED'}
      />
    </main>
  );
}

export default App;
