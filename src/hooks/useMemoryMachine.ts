import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CAPSULE_PALETTES,
  MEMORIES,
  NORMAL_CAPSULE_COLORS,
} from '../data/memories';
import { soundEngine } from '../engine/soundEngine';
import { loadProgress, saveProgress } from '../engine/storage';
import type {
  CapsuleColorKey,
  FaceMood,
  MachinePhase,
  MemoryItem,
  PersistedProgress,
} from '../types/machine';

interface UseMemoryMachineCallbacks {
  onSparks: (color: string) => void;
  onShatterBurst: (colorKey: CapsuleColorKey) => void;
  onGoldenBurst: () => void;
  onScreenShake: (heavy?: boolean) => void;
}

function getColorForMemory(memory: MemoryItem | null): CapsuleColorKey {
  if (!memory) return 'coral';
  if (memory.capsuleColor && memory.capsuleColor !== 'gold') {
    return memory.capsuleColor;
  }
  let hash = 0;
  for (let i = 0; i < memory.id.length; i += 1) {
    hash = (hash * 31 + memory.id.charCodeAt(i)) | 0;
  }
  return NORMAL_CAPSULE_COLORS[Math.abs(hash) % NORMAL_CAPSULE_COLORS.length];
}

/**
 * Máquina de estados finitos explícita para The Memory Machine.
 * - Garantiza que nunca se solapen dos interacciones simultáneas.
 * - Mantiene aleatoriedad sin repetición persistida en localStorage.
 * - Reserva la última cápsula dorada hasta que todos los recuerdos normales
 *   hayan sido descubiertos.
 */
export function useMemoryMachine({
  onSparks,
  onShatterBurst,
  onGoldenBurst,
  onScreenShake,
}: UseMemoryMachineCallbacks) {
  const memoryMap = useMemo(() => {
    const map = new Map<string, MemoryItem>();
    MEMORIES.forEach((m) => map.set(m.id, m));
    return map;
  }, []);

  const initialProgress = useMemo(() => loadProgress(MEMORIES), []);
  const [progress, setProgress] = useState<PersistedProgress>(initialProgress);

  // Recupera el estado seguro en caso de recarga accidental
  const [phase, setPhase] = useState<MachinePhase>(() => {
    if (initialProgress.isFinished) return 'FINISHED';
    // Si se recargó a mitad de la animación dorada, vuelve a reposo con la cápsula dorada lista
    if (initialProgress.activeStage === 'FINAL') return 'IDLE';
    if (initialProgress.activeStage === 'REVEALING' && initialProgress.activeMemoryId) {
      return 'REVEALING_MEMORY';
    }
    if (initialProgress.activeStage === 'BREAKING' && initialProgress.activeMemoryId) {
      return 'READY_TO_BREAK';
    }
    return 'IDLE';
  });

  const [isMachineShaking, setIsMachineShaking] = useState(false);
  const [ejectingCapsule, setEjectingCapsule] = useState(false);
  const [crackLevel, setCrackLevel] = useState<0 | 1 | 2>(0);
  const [hitImpactTick, setHitImpactTick] = useState(0);
  const [paperUnfolded, setPaperUnfolded] = useState(() => initialProgress.isFinished);

  const timersRef = useRef<number[]>([]);
  const phaseRef = useRef<MachinePhase>(phase);
  phaseRef.current = phase;

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(
    () => () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    },
    [],
  );

  // Sincroniza automáticamente cualquier cambio de progreso en localStorage
  const commitProgress = useCallback((updater: (prev: PersistedProgress) => PersistedProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  const activeMemory = progress.activeMemoryId
    ? memoryMap.get(progress.activeMemoryId) ?? null
    : null;

  const activeCapsuleColor: CapsuleColorKey =
    phase === 'FINAL_DISPENSING' || phase === 'FINAL_OPENING' || phase === 'FINISHED'
      ? 'gold'
      : getColorForMemory(activeMemory);

  // Contador: recuerdos normales restantes + 1 cápsula dorada (si no se ha terminado)
  const remainingNormalCount = progress.remainingQueue.length;
  const remainingTotal = progress.isFinished
    ? 0
    : remainingNormalCount + (phase === 'FINAL_DISPENSING' || phase === 'FINAL_OPENING' ? 0 : 1);

  const isFinalOnly = !progress.isFinished && remainingNormalCount === 0 && !progress.activeMemoryId;
  const initialTotal = MEMORIES.length + 1;

  const leverEnabled = phase === 'IDLE' || phase === 'PULLING_LEVER';

  // Expresión viva de la cara según la fase
  const faceMood: FaceMood = useMemo(() => {
    if (phase === 'FINAL_DISPENSING' || phase === 'FINAL_OPENING' || phase === 'FINISHED') {
      return 'golden';
    }
    if (phase === 'DISPENSING') return 'excited';
    if (phase === 'PULLING_LEVER') return 'pulling';
    if (phase === 'REVEALING_MEMORY') return 'happy';
    return 'idle';
  }, [phase]);

  // --- TRANSICIONES DE PALANCA ---
  const handlePullStart = useCallback(() => {
    if (phaseRef.current !== 'IDLE') return;
    setPhase('PULLING_LEVER');
  }, []);

  const handlePullCancel = useCallback(() => {
    if (phaseRef.current !== 'PULLING_LEVER') return;
    setPhase('IDLE');
  }, []);

  const handleLeverTrigger = useCallback(() => {
    if (phaseRef.current !== 'PULLING_LEVER' && phaseRef.current !== 'IDLE') return;

    // Caso especial: ya no quedan recuerdos normales -> ¡ÚLTIMA CÁPSULA DORADA!
    if (progress.remainingQueue.length === 0) {
      setPhase('FINAL_DISPENSING');
      setIsMachineShaking(true);
      setEjectingCapsule(false);
      setPaperUnfolded(false);
      soundEngine.playMachineActivate(true);
      soundEngine.playCapsuleRumble();

      commitProgress((prev) => ({
        ...prev,
        activeMemoryId: null,
        activeStage: 'FINAL',
      }));

      // Pequeña anticipación brillante antes de expulsar la cápsula dorada lentamente
      scheduleTimer(() => {
        setIsMachineShaking(false);
        setEjectingCapsule(true);
        onGoldenBurst();
      }, 720);
      return;
    }

    // Caso normal: toma el siguiente recuerdo de la cola aleatoria (sin repetición)
    const [nextId, ...restQueue] = progress.remainingQueue;
    setPhase('DISPENSING');
    setCrackLevel(0);
    setHitImpactTick(0);
    setIsMachineShaking(true);
    setEjectingCapsule(false);

    commitProgress((prev) => ({
      ...prev,
      remainingQueue: restQueue,
      activeMemoryId: nextId,
      activeStage: 'BREAKING',
    }));

    soundEngine.playMachineActivate(false);
    soundEngine.playCapsuleRumble();

    // La máquina se sacude 620ms y luego expulsa la cápsula físicamente por el dispensador
    scheduleTimer(() => {
      setIsMachineShaking(false);
      setEjectingCapsule(true);
    }, 620);
  }, [commitProgress, onGoldenBurst, progress.remainingQueue, scheduleTimer]);

  // --- FIN DE EXPULSIÓN FÍSICA ---
  const handleEjectComplete = useCallback(() => {
    if (phaseRef.current === 'DISPENSING') {
      setPhase('READY_TO_BREAK');
      return;
    }

    if (phaseRef.current === 'FINAL_DISPENSING') {
      // Sin martillo: la cápsula dorada se abre automáticamente y sale el papelito
      setPhase('FINAL_OPENING');
      onGoldenBurst();

      scheduleTimer(() => {
        soundEngine.playPaperUnfold();
        setPaperUnfolded(true);
        setPhase('FINISHED');
        commitProgress((prev) => ({
          ...prev,
          activeMemoryId: null,
          activeStage: 'NONE',
          isFinished: true,
        }));
      }, 920);
    }
  }, [commitProgress, onGoldenBurst, scheduleTimer]);

  // --- IMPACTO DEL MARTILLO ---
  const handleHammerHit = useCallback(
    (power: 'normal' | 'strong') => {
      if (phaseRef.current !== 'READY_TO_BREAK') return;

      const palette = CAPSULE_PALETTES[activeCapsuleColor];
      setHitImpactTick((t) => t + 1);

      const shouldShatter = power === 'strong' || crackLevel >= 1;

      if (!shouldShatter) {
        // Primer golpe: agrieta la cápsula con chispas y sacudida corta
        setCrackLevel(1);
        soundEngine.playHammerImpact(true);
        onSparks(palette.topLight);
        onScreenShake(false);
        return;
      }

      // Golpe decisivo: ¡estalla en fragmentos de plástico y revela el recuerdo!
      setCrackLevel(2);
      setPhase('SHATTERING');
      soundEngine.playPlasticShatter();
      onShatterBurst(activeCapsuleColor);
      onScreenShake(true);

      commitProgress((prev) => ({
        ...prev,
        activeStage: 'REVEALING',
      }));

      scheduleTimer(() => {
        soundEngine.playMemoryReveal();
        setPhase('REVEALING_MEMORY');
      }, 460);
    },
    [
      activeCapsuleColor,
      commitProgress,
      crackLevel,
      onScreenShake,
      onShatterBurst,
      onSparks,
      scheduleTimer,
    ],
  );

  // --- CERRAR RECUERDO Y VOLVER AL CICLO ---
  const handleCloseMemory = useCallback(() => {
    if (phaseRef.current !== 'REVEALING_MEMORY') return;

    const revealedId = progress.activeMemoryId;
    commitProgress((prev) => ({
      ...prev,
      revealedIds:
        revealedId && !prev.revealedIds.includes(revealedId)
          ? [...prev.revealedIds, revealedId]
          : prev.revealedIds,
      activeMemoryId: null,
      activeStage: 'NONE',
    }));

    setEjectingCapsule(false);
    setCrackLevel(0);
    setPhase('IDLE');
  }, [commitProgress, progress.activeMemoryId]);

  return {
    phase,
    faceMood,
    isMachineShaking,
    ejectingCapsule,
    leverEnabled,
    remainingTotal,
    initialTotal,
    isFinalOnly,
    activeMemory,
    activeCapsuleColor,
    crackLevel,
    hitImpactTick,
    paperUnfolded,
    handlePullStart,
    handlePullCancel,
    handleLeverTrigger,
    handleEjectComplete,
    handleHammerHit,
    handleCloseMemory,
  };
}
