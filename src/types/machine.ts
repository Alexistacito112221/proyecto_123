export type MemoryType =
  | 'photo'
  | 'video'
  | 'conversation'
  | 'anecdote'
  | 'funny'
  | 'romantic';

export interface ChatMessage {
  sender: 'me' | 'you';
  author: string;
  text: string;
  time?: string;
}

export interface MemoryItem {
  id: string;
  type: MemoryType;
  title: string;
  date?: string;
  caption?: string;
  body?: string;
  /** Ruta relativa en /public/memories/... o URL completa para fotos */
  imageUrl?: string;
  /** Ruta relativa en /public/memories/... o URL completa para videos */
  videoUrl?: string;
  /** Imagen de portada opcional para videos */
  posterUrl?: string;
  /** Mensajes para recuerdos de tipo 'conversation' */
  messages?: ChatMessage[];
  /** Remate gracioso opcional para recuerdos de tipo 'funny' */
  punchline?: string;
  /** Firma o posdata opcional para recuerdos de tipo 'romantic' */
  signature?: string;
  /** Color temático opcional de la cápsula */
  capsuleColor?: CapsuleColorKey;
}

export interface FinalSurpriseConfig {
  title: string;
  message: string;
  body?: string;
  imageUrl?: string;
  date?: string;
  signature?: string;
}

export type CapsuleColorKey =
  | 'coral'
  | 'tangerine'
  | 'sunflower'
  | 'mint'
  | 'lime'
  | 'berry'
  | 'peach'
  | 'midnight'
  | 'gold';

export interface CapsulePalette {
  topLight: string;
  topMain: string;
  topShadow: string;
  bottomMain: string;
  bottomShadow: string;
  accent: string;
  band: string;
}

export type MachinePhase =
  | 'IDLE'
  | 'PULLING_LEVER'
  | 'DISPENSING'
  | 'READY_TO_BREAK'
  | 'SHATTERING'
  | 'REVEALING_MEMORY'
  | 'FINAL_DISPENSING'
  | 'FINAL_OPENING'
  | 'FINISHED';

export type FaceMood =
  | 'idle'
  | 'pulling'
  | 'excited'
  | 'happy'
  | 'golden'
  | 'sleeping';

export interface PersistedProgress {
  version: number;
  /** Orden barajado de IDs de recuerdos normales aún disponibles */
  remainingQueue: string[];
  /** IDs de recuerdos ya revelados */
  revealedIds: string[];
  /** ID del recuerdo en curso (si la página se cerró antes de terminarlo) */
  activeMemoryId: string | null;
  /** Fase recuperable en caso de recarga accidental */
  activeStage: 'NONE' | 'BREAKING' | 'REVEALING' | 'FINAL';
  /** Indica si la cápsula dorada ya fue revelada y el juego concluyó */
  isFinished: boolean;
}
