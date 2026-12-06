interface CapsuleCounterProps {
  remainingTotal: number;
  isFinalOnly: boolean;
}

/**
 * Contador minimalista único en pantalla.
 * Muestra las cápsulas restantes (y se ilumina en dorado al llegar a la última sorpresa).
 */
export function CapsuleCounter({ remainingTotal, isFinalOnly }: CapsuleCounterProps) {
  return (
    <div
      className={`capsule-counter ${isFinalOnly ? 'capsule-counter--golden' : ''}`}
      aria-live="polite"
    >
      <span className="capsule-counter__dot" aria-hidden="true">
        <span className="capsule-counter__dot-top" />
        <span className="capsule-counter__dot-shine" />
      </span>
      <span className="capsule-counter__value">{remainingTotal}</span>
    </div>
  );
}
