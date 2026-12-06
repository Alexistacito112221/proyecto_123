import { useId } from 'react';
import { CAPSULE_PALETTES } from '../data/memories';
import type { CapsuleColorKey } from '../types/machine';

interface CapsuleVisualProps {
  colorKey: CapsuleColorKey;
  size?: number;
  crackLevel?: 0 | 1 | 2;
  isGolden?: boolean;
  splitOpen?: boolean;
  className?: string;
}

/**
 * Cápsula 3D brillante fiel al estilo de juguete pastel de la referencia.
 * Soporta niveles de grieta (0, 1, 2), brillo dorado y apertura en dos mitades.
 */
export function CapsuleVisual({
  colorKey,
  size = 120,
  crackLevel = 0,
  isGolden = false,
  splitOpen = false,
  className = '',
}: CapsuleVisualProps) {
  const uid = useId().replace(/:/g, '');
  const palette = CAPSULE_PALETTES[isGolden ? 'gold' : colorKey];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      className={`capsule-svg ${isGolden ? 'capsule-svg--golden' : ''} ${className}`}
      overflow="visible"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-top`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor={palette.topLight} />
          <stop offset="56%" stopColor={palette.topMain} />
          <stop offset="100%" stopColor={palette.topShadow} />
        </radialGradient>
        <radialGradient id={`${uid}-bot`} cx="35%" cy="35%" r="76%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="52%" stopColor={palette.bottomMain} />
          <stop offset="100%" stopColor={palette.bottomShadow} />
        </radialGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbe0" stopOpacity="1" />
          <stop offset="42%" stopColor="#ffd447" stopOpacity="0.68" />
          <stop offset="75%" stopColor="#ff9e2c" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#ffc83b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-shimmer`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-ray`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#fff6b3" stopOpacity="0.95" />
          <stop offset="65%" stopColor="#ffd24c" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ffd24c" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${uid}-sphere-clip`}>
          <circle cx="70" cy="70" r="54" />
        </clipPath>
        <clipPath id={`${uid}-upper-clip`}>
          <rect x="0" y="0" width="140" height="71" />
        </clipPath>
        <clipPath id={`${uid}-lower-clip`}>
          <rect x="0" y="69" width="140" height="71" />
        </clipPath>
      </defs>

      {isGolden && (
        <>
          {/* Rayos solares giratorios detrás de la esfera dorada */}
          <g className="golden-godrays">
            {Array.from({ length: 12 }).map((_, i) => (
              <polygon
                key={i}
                points="70,70 61,-26 79,-26"
                fill={`url(#${uid}-ray)`}
                opacity="0.42"
                transform={`rotate(${i * 30} 70 70)`}
              />
            ))}
          </g>
          {/* Doble halo luminoso */}
          <circle
            cx="70"
            cy="70"
            r="78"
            fill={`url(#${uid}-glow)`}
            className="golden-halo-pulse"
          />
          {/* Núcleo de luz pura cuando se abre */}
          {splitOpen && (
            <circle
              cx="70"
              cy="70"
              r="46"
              fill="#fffdf0"
              className="golden-core-burst"
            />
          )}
        </>
      )}

      {/* Mitad inferior */}
      <g
        style={{
          transformOrigin: '70px 70px',
          transition: 'transform 0.85s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.85s ease',
          transform: splitOpen ? 'translateY(30px) rotate(12deg)' : 'translateY(0)',
          opacity: splitOpen ? 0.92 : 1,
        }}
      >
        <g clipPath={`url(#${uid}-lower-clip)`}>
          <circle cx="70" cy="70" r="54" fill={`url(#${uid}-bot)`} />
          {/* Sombra interna inferior */}
          <path
            d="M 22 80 A 52 52 0 0 0 118 80 A 58 34 0 0 1 22 80 Z"
            fill={palette.bottomShadow}
            opacity="0.45"
          />
        </g>
        {/* Borde de unión */}
        <ellipse
          cx="70"
          cy="70"
          rx="54"
          ry="8.5"
          fill={palette.band}
          stroke={palette.topShadow}
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
      </g>

      {/* Mitad superior */}
      <g
        style={{
          transformOrigin: '70px 70px',
          transition: 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.9s ease',
          transform: splitOpen ? 'translateY(-44px) rotate(-18deg)' : 'translateY(0)',
          opacity: splitOpen ? 0.95 : 1,
        }}
      >
        <g clipPath={`url(#${uid}-upper-clip)`}>
          <circle cx="70" cy="70" r="54" fill={`url(#${uid}-top)`} />

          {/* Etiqueta icónica cuadrada blanca como en la foto de referencia */}
          <g transform="translate(70 48) rotate(-8)">
            <rect
              x="-17"
              y="-14"
              width="34"
              height="27"
              rx="8"
              fill="#ffffff"
              opacity={isGolden ? '0.92' : '0.86'}
            />
            {isGolden ? (
              <path
                d="M 0 -5 C -4 -10 -12 -7 -10 0 C -8 6 0 10 0 10 C 0 10 8 6 10 0 C 12 -7 4 -10 0 -5 Z"
                fill="#f59e0b"
              />
            ) : (
              <circle
                cx="0"
                cy="-0.5"
                r="6.5"
                fill="none"
                stroke={palette.topMain}
                strokeWidth="3.2"
              />
            )}
          </g>

          {/* Reflejo especular principal de juguete 3D */}
          <ellipse
            cx="47"
            cy="37"
            rx="16"
            ry="8.5"
            transform="rotate(-28 47 37)"
            fill="#ffffff"
            opacity="0.62"
          />
          <circle cx="34" cy="52" r="4.2" fill="#ffffff" opacity="0.48" />
        </g>

        {/* Línea de encaje */}
        <path
          d="M 16.5 70 Q 70 79.5 123.5 70"
          fill="none"
          stroke={palette.topShadow}
          strokeWidth="2.4"
          strokeOpacity="0.35"
          strokeLinecap="round"
        />
      </g>

      {/* Destello metálico animado y estrellitas orbitales exclusivas de la última esfera */}
      {isGolden && !splitOpen && (
        <>
          <g clipPath={`url(#${uid}-sphere-clip)`}>
            <rect
              x="-70"
              y="-20"
              width="120"
              height="180"
              fill={`url(#${uid}-shimmer)`}
              className="golden-sheen-sweep"
            />
          </g>
          <g className="golden-orbit-sparkles" fill="#fffdf2">
            <path d="M 14 34 L 17 26 L 20 34 L 28 37 L 20 40 L 17 48 L 14 40 L 6 37 Z" />
            <path d="M 122 44 L 124.5 38 L 127 44 L 133 46.5 L 127 49 L 124.5 55 L 122 49 L 116 46.5 Z" />
            <path d="M 112 108 L 114 103 L 116 108 L 121 110 L 116 112 L 114 117 L 112 112 L 107 110 Z" />
          </g>
        </>
      )}

      {/* Grietas progresivas al golpear con el martillo */}
      {crackLevel >= 1 && !splitOpen && (
        <g stroke="#ffffff" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M 68 38 L 62 54 L 74 63 L 64 78 L 76 92"
            fill="none"
            stroke="#3a1f16"
            strokeOpacity="0.55"
            strokeWidth="3.2"
          />
          <path
            d="M 68 38 L 62 54 L 74 63 L 64 78 L 76 92"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.92"
            strokeWidth="1.6"
          />
          <path
            d="M 62 54 L 46 58 M 74 63 L 91 57"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.88"
            strokeWidth="1.8"
          />
        </g>
      )}

      {crackLevel >= 2 && !splitOpen && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M 46 58 L 32 69 M 91 57 L 106 66 M 64 78 L 48 94 M 76 92 L 94 98"
            fill="none"
            stroke="#3a1f16"
            strokeOpacity="0.5"
            strokeWidth="2.8"
          />
          <path
            d="M 46 58 L 32 69 M 91 57 L 106 66 M 64 78 L 48 94 M 76 92 L 94 98"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.95"
            strokeWidth="1.5"
          />
        </g>
      )}
    </svg>
  );
}
