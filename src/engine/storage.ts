import type { MemoryItem, PersistedProgress } from '../types/machine';

const STORAGE_KEY = 'the-memory-machine::progress-v3';
const SCHEMA_VERSION = 3;

/** Barajado Fisher-Yates sin sesgo */
export function shuffleIds(ids: string[]): string[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createFreshProgress(memories: MemoryItem[]): PersistedProgress {
  return {
    version: SCHEMA_VERSION,
    remainingQueue: shuffleIds(memories.map((m) => m.id)),
    revealedIds: [],
    activeMemoryId: null,
    activeStage: 'NONE',
    isFinished: false,
  };
}

/**
 * Carga el progreso guardado y lo sincroniza de forma segura con el catálogo actual
 * (si el usuario agrega nuevos recuerdos luego, se incorporan sin repetir los ya vistos).
 */
export function loadProgress(memories: MemoryItem[]): PersistedProgress {
  const validIds = new Set(memories.map((m) => m.id));

  // Permite reiniciar con ?reset=1 en la URL durante pruebas
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reset') === '1') {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignorar si storage está bloqueado
      }
      params.delete('reset');
      const cleanUrl =
        window.location.pathname +
        (params.toString() ? `?${params.toString()}` : '') +
        window.location.hash;
      try {
        window.history.replaceState({}, '', cleanUrl);
      } catch {
        // Ignorar en entornos file:// donde replaceState puede estar restringido
      }
      return createFreshProgress(memories);
    }
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createFreshProgress(memories);
      saveProgress(fresh);
      return fresh;
    }

    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    if (!parsed || parsed.version !== SCHEMA_VERSION) {
      const fresh = createFreshProgress(memories);
      saveProgress(fresh);
      return fresh;
    }

    const revealedSet = new Set(
      (parsed.revealedIds ?? []).filter((id) => validIds.has(id)),
    );

    const activeMemoryId =
      parsed.activeMemoryId && validIds.has(parsed.activeMemoryId)
        ? parsed.activeMemoryId
        : null;

    // Conserva el orden barajado existente para IDs válidos que no han sido revelados ni están activos
    const seenInQueue = new Set<string>();
    const existingQueue = (parsed.remainingQueue ?? []).filter((id) => {
      if (!validIds.has(id) || revealedSet.has(id) || id === activeMemoryId || seenInQueue.has(id)) {
        return false;
      }
      seenInQueue.add(id);
      return true;
    });

    // Incorpora recuerdos nuevos agregados a memories.ts
    const newlyAdded = memories
      .map((m) => m.id)
      .filter((id) => !revealedSet.has(id) && id !== activeMemoryId && !seenInQueue.has(id));

    const mergedQueue =
      newlyAdded.length > 0
        ? shuffleIds([...existingQueue, ...newlyAdded])
        : existingQueue;

    const progress: PersistedProgress = {
      version: SCHEMA_VERSION,
      remainingQueue: mergedQueue,
      revealedIds: Array.from(revealedSet),
      activeMemoryId,
      activeStage: parsed.activeStage ?? 'NONE',
      isFinished: Boolean(parsed.isFinished),
    };

    saveProgress(progress);
    return progress;
  } catch {
    return createFreshProgress(memories);
  }
}

export function saveProgress(progress: PersistedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Modo privado o almacenamiento lleno: continuar sin bloquear la experiencia
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignorar
  }
}
