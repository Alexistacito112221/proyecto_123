import { useState } from 'react';
import type { MemoryItem, MemoryType } from '../types/machine';

interface MemoryRevealModalProps {
  memory: MemoryItem;
  onClose: () => void;
}

const TYPE_LABELS: Record<MemoryType, string> = {
  photo: 'Fotografía',
  video: 'Video',
  conversation: 'Conversación',
  anecdote: 'Anécdota',
  funny: 'Momento gracioso',
  romantic: 'Mensaje para ti',
};

export function MemoryRevealModal({ memory, onClose }: MemoryRevealModalProps) {
  const [videoError, setVideoError] = useState(false);
  const [zoomedImage, setZoomedImage] = useState(false);

  return (
    <div className="memory-backdrop" role="dialog" aria-modal="true" aria-label={memory.title}>
      <article className={`memory-card memory-card--${memory.type}`}>
        <header className="memory-card__header">
          <span className="memory-card__pill">{TYPE_LABELS[memory.type]}</span>
          {memory.date && <span className="memory-card__date">{memory.date}</span>}
        </header>

        <h2 className="memory-card__title">{memory.title}</h2>

        <div className="memory-card__content">
          {memory.type === 'photo' && (
            <figure className="memory-polaroid">
              <div
                className="memory-polaroid__frame"
                onClick={() => memory.imageUrl && setZoomedImage(true)}
              >
                {memory.imageUrl && (
                  <img
                    src={memory.imageUrl}
                    alt={memory.title}
                    className="memory-polaroid__img"
                    loading="eager"
                  />
                )}
              </div>
              {memory.caption && (
                <figcaption className="memory-polaroid__caption">{memory.caption}</figcaption>
              )}
            </figure>
          )}

          {memory.type === 'video' && (
            <div className="memory-video-wrap">
              {memory.videoUrl && !videoError ? (
                <video
                  className="memory-video"
                  src={
                    memory.posterUrl || memory.videoUrl.includes('#')
                      ? memory.videoUrl
                      : `${memory.videoUrl}#t=0.001`
                  }
                  poster={memory.posterUrl}
                  controls
                  playsInline
                  preload="metadata"
                  onError={() => setVideoError(true)}
                />
              ) : (
                <div className="memory-video-fallback">
                  <p>Agrega tu video en <code>public/memories/</code> y enlázalo en <code>memories.ts</code>.</p>
                </div>
              )}
              {memory.caption && <p className="memory-body-text">{memory.caption}</p>}
            </div>
          )}

          {memory.type === 'conversation' && (
            <div className="memory-chat-wrap">
              <div className="memory-chat-list">
                {(memory.messages ?? []).map((msg, i) => (
                  <div
                    key={`${msg.author}-${i}`}
                    className={`chat-bubble chat-bubble--${msg.sender}`}
                  >
                    <span className="chat-bubble__author">{msg.author}</span>
                    <p className="chat-bubble__text">{msg.text}</p>
                    {msg.time && <span className="chat-bubble__time">{msg.time}</span>}
                  </div>
                ))}
              </div>
              {memory.caption && <p className="memory-caption-note">{memory.caption}</p>}
            </div>
          )}

          {memory.type === 'anecdote' && (
            <div className="memory-anecdote-box">
              <p className="memory-body-text">{memory.body}</p>
            </div>
          )}

          {memory.type === 'funny' && (
            <div className="memory-funny-box">
              <p className="memory-body-text">{memory.body}</p>
              {memory.punchline && (
                <div className="memory-funny-punchline">{memory.punchline}</div>
              )}
            </div>
          )}

          {memory.type === 'romantic' && (
            <div className="memory-romantic-box">
              <div className="memory-romantic-heart" aria-hidden="true">
                ♡
              </div>
              <p className="memory-romantic-text">{memory.body}</p>
              {memory.signature && (
                <p className="memory-romantic-signature">{memory.signature}</p>
              )}
            </div>
          )}
        </div>

        <footer className="memory-card__footer">
          <button type="button" className="memory-return-btn" onClick={onClose}>
            Volver a la máquina
          </button>
        </footer>
      </article>

      {zoomedImage && memory.imageUrl && (
        <div
          className="memory-zoom-lightbox"
          onClick={() => setZoomedImage(false)}
          role="button"
          tabIndex={0}
          aria-label="Cerrar imagen ampliada"
          onKeyDown={(e) => {
            if (e.key === 'Escape' || e.key === 'Enter') setZoomedImage(false);
          }}
        >
          <img
            src={memory.imageUrl}
            alt={memory.title}
            className="memory-zoom-lightbox__img"
          />
        </div>
      )}
    </div>
  );
}
