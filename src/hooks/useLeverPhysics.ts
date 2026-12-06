import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../engine/soundEngine';

interface UseLeverPhysicsOptions {
  enabled: boolean;
  onPullStart: () => void;
  onPullCancel: () => void;
  onTrigger: () => void;
}

/**
 * Recorrido cómodo para el pulgar en pantallas móviles (~92px hacia abajo).
 */
const MAX_DRAG_PX = 92;
const AUTO_TRIGGER_THRESHOLD = 0.84;
const RELEASE_TRIGGER_THRESHOLD = 0.65;
const RATCHET_NOTCHES = [0.2, 0.42, 0.64, 0.8];

function applyMechanicalResistance(rawRatio: number): number {
  const clamped = Math.max(0, Math.min(1.15, rawRatio));
  if (clamped <= 0.75) {
    return clamped * 1.05;
  }
  const over = clamped - 0.75;
  return Math.min(1, 0.75 * 1.05 + over * 0.65);
}

export function useLeverPhysics({
  enabled,
  onPullStart,
  onPullCancel,
  onTrigger,
}: UseLeverPhysicsOptions) {
  const [leverProgress, setLeverProgress] = useState(0);
  const [isGrabbing, setIsGrabbing] = useState(false);

  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const callbacksRef = useRef({ onPullStart, onPullCancel, onTrigger });
  callbacksRef.current = { onPullStart, onPullCancel, onTrigger };

  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const progressRef = useRef(0);
  const lastNotchRef = useRef(-1);
  const triggeredInGestureRef = useRef(false);
  const springRafRef = useRef<number | null>(null);

  const stopSpring = useCallback(() => {
    if (springRafRef.current !== null) {
      window.cancelAnimationFrame(springRafRef.current);
      springRafRef.current = null;
    }
  }, []);

  const animateSpringReturn = useCallback(
    (fromValue: number) => {
      stopSpring();
      if (fromValue <= 0.005) {
        progressRef.current = 0;
        setLeverProgress(0);
        return;
      }

      soundEngine.playLeverSpring(fromValue);

      let position = fromValue;
      let velocity = 0;
      const stiffness = 210;
      const damping = 14.5;
      let lastTime = performance.now();

      const step = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.04);
        lastTime = now;

        const force = -stiffness * position - damping * velocity;
        velocity += force * dt;
        position += velocity * dt;

        if (position < -0.045) {
          position = -0.045;
          velocity = Math.abs(velocity) * 0.25;
        }

        const displayVal = Math.max(0, position);
        progressRef.current = displayVal;
        setLeverProgress(displayVal);

        if (Math.abs(position) < 0.004 && Math.abs(velocity) < 0.04) {
          progressRef.current = 0;
          setLeverProgress(0);
          springRafRef.current = null;
          return;
        }

        springRafRef.current = window.requestAnimationFrame(step);
      };

      springRafRef.current = window.requestAnimationFrame(step);
    },
    [stopSpring],
  );

  useEffect(() => () => stopSpring(), [stopSpring]);

  const completeTrigger = useCallback(() => {
    triggeredInGestureRef.current = true;
    draggingRef.current = false;
    setIsGrabbing(false);
    progressRef.current = 1;
    setLeverProgress(1);
    soundEngine.playLeverClick();

    window.setTimeout(() => {
      animateSpringReturn(1);
    }, 120);

    callbacksRef.current.onTrigger();
  }, [animateSpringReturn]);

  const beginDrag = useCallback(
    (clientY: number) => {
      if (!enabledRef.current || draggingRef.current) return;
      soundEngine.unlock();
      stopSpring();
      draggingRef.current = true;
      triggeredInGestureRef.current = false;
      startYRef.current = clientY;
      lastNotchRef.current = -1;
      setIsGrabbing(true);

      // Pequeño hundimiento inmediato al mantener presionado para confirmar el agarre
      progressRef.current = 0.05;
      setLeverProgress(0.05);

      callbacksRef.current.onPullStart();
      soundEngine.playLeverRatchet(0.05);
      soundEngine.vibrate(12);
    },
    [stopSpring],
  );

  const updateDrag = useCallback(
    (clientY: number) => {
      if (!draggingRef.current || triggeredInGestureRef.current) return;

      const deltaY = Math.max(0, clientY - startYRef.current);
      const rawRatio = deltaY / MAX_DRAG_PX;
      const eased = Math.max(0.05, applyMechanicalResistance(rawRatio));

      progressRef.current = eased;
      setLeverProgress(eased);

      let notchIndex = -1;
      for (let i = 0; i < RATCHET_NOTCHES.length; i += 1) {
        if (eased >= RATCHET_NOTCHES[i]) {
          notchIndex = i;
        }
      }
      if (notchIndex !== lastNotchRef.current) {
        if (notchIndex > lastNotchRef.current) {
          soundEngine.playLeverRatchet(eased);
          soundEngine.vibrate(10);
        }
        lastNotchRef.current = notchIndex;
      }

      if (eased >= AUTO_TRIGGER_THRESHOLD) {
        completeTrigger();
      }
    },
    [completeTrigger],
  );

  const endDrag = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsGrabbing(false);

    if (triggeredInGestureRef.current) return;

    const current = progressRef.current;
    // Si el usuario bajó la palanca lo suficiente y soltó, completamos el accionamiento
    if (current >= RELEASE_TRIGGER_THRESHOLD) {
      completeTrigger();
      return;
    }

    animateSpringReturn(current);
    callbacksRef.current.onPullCancel();
  }, [animateSpringReturn, completeTrigger]);

  // Listeners globales en window (Touch + Mouse/Pointer) mientras está agarrando la palanca
  // Garantiza que iOS Safari y Android Chrome jamás pierdan el arrastre ni hagan scroll.
  useEffect(() => {
    const onTouchMove = (e: TouchEvent) => {
      if (!draggingRef.current) return;
      if (e.cancelable) e.preventDefault();
      const touch = e.touches[0];
      if (touch) {
        updateDrag(touch.clientY);
      }
    };

    const onTouchEnd = () => {
      if (!draggingRef.current) return;
      endDrag();
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      e.preventDefault();
      updateDrag(e.clientY);
    };

    const onMouseUp = () => {
      if (!draggingRef.current) return;
      endDrag();
    };

    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: false });
    window.addEventListener('touchcancel', onTouchEnd, { passive: false });
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [updateDrag, endDrag]);

  return {
    leverProgress,
    isGrabbing,
    beginDrag,
  };
}
