import { useState } from 'react';
import { FINAL_SURPRISE } from '../data/memories';

interface FinalPaperNoteProps {
  unfolded: boolean;
}

/**
 * Papelito especial que emerge automáticamente de la última cápsula dorada
 * y cierra definitivamente la experiencia de aniversario.
 */
export function FinalPaperNote({ unfolded }: FinalPaperNoteProps) {
  const [zoomed, setZoomed] = useState(false);

  return (
    <div
      className={`final-note-layer ${unfolded ? 'final-note-layer--unfolded' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Sorpresa final de aniversario"
    >
      <div className="final-sunburst" aria-hidden="true" />
      <div className="final-glow-aura" aria-hidden="true" />

      <div className={`paper-slip ${unfolded ? 'paper-slip--open' : ''}`}>
        <div className="paper-slip__crease paper-slip__crease--top" aria-hidden="true" />
        <div className="paper-slip__crease paper-slip__crease--bottom" aria-hidden="true" />

        <div className="paper-slip__scroll">
          {FINAL_SURPRISE.date && (
            <span className="paper-slip__date">{FINAL_SURPRISE.date}</span>
          )}

          <h1 className="paper-slip__title">{FINAL_SURPRISE.title}</h1>

          {FINAL_SURPRISE.imageUrl && (
            <div
              className="paper-slip__photo-frame"
              onClick={() => setZoomed(true)}
            >
              <img
                src={FINAL_SURPRISE.imageUrl}
                alt={FINAL_SURPRISE.title}
                className="paper-slip__photo"
              />
            </div>
          )}

          {FINAL_SURPRISE.body && (
            <p className="paper-slip__subtitle">{FINAL_SURPRISE.body}</p>
          )}

          <p className="paper-slip__message">{FINAL_SURPRISE.message}</p>

          {FINAL_SURPRISE.signature && (
            <p className="paper-slip__signature">{FINAL_SURPRISE.signature}</p>
          )}

          <div className="paper-slip__seal" aria-hidden="true">
            ♡
          </div>
        </div>
      </div>

      {zoomed && FINAL_SURPRISE.imageUrl && (
        <div
          className="memory-zoom-lightbox"
          onClick={() => setZoomed(false)}
          role="button"
          tabIndex={0}
          aria-label="Cerrar imagen ampliada"
          onKeyDown={(e) => {
            if (e.key === 'Escape' || e.key === 'Enter') setZoomed(false);
          }}
        >
          <img
            src={FINAL_SURPRISE.imageUrl}
            alt={FINAL_SURPRISE.title}
            className="memory-zoom-lightbox__img"
          />
        </div>
      )}
    </div>
  );
}
