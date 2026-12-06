import { useEffect, useMemo, useState } from 'react';
import { CAPSULE_PALETTES } from '../data/memories';
import type { CapsuleColorKey, FaceMood } from '../types/machine';

interface DomeCapsuleSpec {
  id: number;
  cx: number;
  cy: number;
  r: number;
  rot: number;
  color: CapsuleColorKey;
}

const TOP_DOME_CAPSULES: DomeCapsuleSpec[] = [
  { id: 1, cx: 145, cy: 130, r: 23, rot: -18, color: 'peach' },
  { id: 2, cx: 192, cy: 122, r: 24, rot: 12, color: 'coral' },
  { id: 3, cx: 246, cy: 125, r: 23, rot: -8, color: 'berry' },
  { id: 4, cx: 162, cy: 156, r: 23, rot: 16, color: 'tangerine' },
  { id: 5, cx: 214, cy: 158, r: 22, rot: -22, color: 'sunflower' },
  { id: 6, cx: 268, cy: 156, r: 21, rot: 18, color: 'berry' },
  { id: 7, cx: 184, cy: 96, r: 23, rot: 6, color: 'coral' },
  { id: 8, cx: 234, cy: 102, r: 22, rot: -15, color: 'peach' },
  { id: 9, cx: 148, cy: 98, r: 20, rot: -24, color: 'coral' },
];

const WINDOW_CAPSULES: DomeCapsuleSpec[] = [
  { id: 101, cx: 148, cy: 256, r: 22, rot: -14, color: 'mint' },
  { id: 102, cx: 183, cy: 266, r: 20, rot: 15, color: 'tangerine' },
  { id: 103, cx: 158, cy: 296, r: 21, rot: -18, color: 'lime' },
  { id: 104, cx: 187, cy: 306, r: 17, rot: 22, color: 'peach' },
];

interface MemoryMachineSVGProps {
  /** Progreso actual de la palanca: 0 (arriba) a 1 (totalmente bajada) */
  leverProgress: number;
  /** Expresión viva de la cara frontal */
  faceMood: FaceMood;
  /** Activa sacudida mecánica y movimiento de cápsulas internas */
  isShaking: boolean;
  /** Modo resplandor dorado especial para la última cápsula */
  isGoldenMode: boolean;
  /** Cantidad total de cápsulas restantes (incluyendo la dorada) */
  remainingTotal: number;
  /** Cantidad inicial total (para mostrar el llenado de la cúpula proporcionalmente) */
  initialTotal: number;
  /** Si la palanca está habilitada para arrastrar */
  leverEnabled: boolean;
  /** Si la palanca está siendo sujetada actualmente */
  isLeverGrabbing?: boolean;
  /** Muestra un pulso táctil sutil en el pomo de la palanca cuando está en reposo */
  showLeverCue: boolean;
  /** Referencia al área de anclaje de la palanca para superponer la zona táctil HTML */
  leverAnchorRef?: React.RefObject<SVGRectElement | null>;
  /** Referencia al punto exacto de salida del dispensador para sincronizar la física */
  chuteAnchorRef?: React.RefObject<SVGGElement | null>;
}

export function MemoryMachineSVG({
  leverProgress,
  faceMood,
  isShaking,
  isGoldenMode,
  remainingTotal,
  initialTotal,
  leverEnabled,
  isLeverGrabbing = false,
  showLeverCue,
  leverAnchorRef,
  chuteAnchorRef,
}: MemoryMachineSVGProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  // Parpadeo natural aleatorio en reposo
  useEffect(() => {
    let timeoutId = 0;
    let blinkOffId = 0;

    const scheduleBlink = () => {
      const wait = 2600 + Math.random() * 2800;
      timeoutId = window.setTimeout(() => {
        setIsBlinking(true);
        blinkOffId = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, wait);
    };

    scheduleBlink();
    return () => {
      window.clearTimeout(timeoutId);
      window.clearTimeout(blinkOffId);
    };
  }, []);

  // Número visible de cápsulas en la cúpula según el progreso real
  const visibleDomeCapsules = useMemo(() => {
    if (remainingTotal <= 0) return [];
    if (remainingTotal === 1) {
      // Última cápsula: ¡una cápsula dorada especial brillando en la cúpula!
      return [
        {
          id: 999,
          cx: 204,
          cy: 145,
          r: 26,
          rot: -6,
          color: 'gold' as CapsuleColorKey,
        },
      ];
    }
    const ratio = initialTotal > 1 ? (remainingTotal - 1) / (initialTotal - 1) : 1;
    const count = Math.max(2, Math.ceil(ratio * TOP_DOME_CAPSULES.length));
    return TOP_DOME_CAPSULES.slice(0, count);
  }, [remainingTotal, initialTotal]);

  const visibleWindowCapsules = useMemo(() => {
    if (remainingTotal <= 0) return [];
    if (remainingTotal === 1) {
      return [
        {
          id: 998,
          cx: 165,
          cy: 294,
          r: 22,
          rot: 8,
          color: 'gold' as CapsuleColorKey,
        },
      ];
    }
    const count = Math.min(WINDOW_CAPSULES.length, Math.max(1, remainingTotal - 1));
    return WINDOW_CAPSULES.slice(0, count);
  }, [remainingTotal]);

  // Cinemática de la palanca: rota hacia abajo alrededor del eje del tambor (338, 266)
  // y el tambor dentado gira en sincronía.
  const leverAngle = leverProgress * 124;
  const gearShift = leverProgress * 18;
  const eyeOffsetX = faceMood === 'pulling' ? 4.5 * leverProgress : 0;
  const eyeOffsetY = faceMood === 'pulling' ? 3 * leverProgress : 0;

  const renderInnerCapsule = (cap: DomeCapsuleSpec, idx: number) => {
    const pal = CAPSULE_PALETTES[cap.color];
    const isGold = cap.color === 'gold';
    return (
      <g key={cap.id} transform={`translate(${cap.cx} ${cap.cy})`}>
        <g className={isShaking ? `dome-cap-jiggle dome-cap-jiggle--${idx % 4}` : ''}>
          <g transform={`rotate(${cap.rot})`}>
            {isGold && (
              <circle
                cx="0"
                cy="0"
                r={cap.r + 10}
                fill="url(#goldGlowDome)"
                className="golden-halo-pulse"
              />
            )}
            <circle cx="0" cy="0" r={cap.r} fill={pal.topMain} />
            <circle
              cx={-cap.r * 0.22}
              cy={-cap.r * 0.24}
              r={cap.r * 0.72}
              fill={pal.topLight}
              opacity="0.62"
            />
            <path
              d={`M ${-cap.r * 0.85} ${cap.r * 0.28} A ${cap.r} ${cap.r} 0 0 0 ${cap.r * 0.85} ${cap.r * 0.28} A ${cap.r * 1.1} ${cap.r * 0.75} 0 0 1 ${-cap.r * 0.85} ${cap.r * 0.28} Z`}
              fill={pal.topShadow}
              opacity="0.58"
            />
            {/* Etiqueta cuadrada blanca característica de la foto */}
            <rect
              x={-cap.r * 0.44}
              y={-cap.r * 0.36}
              width={cap.r * 0.88}
              height={cap.r * 0.72}
              rx={cap.r * 0.22}
              fill="#ffffff"
              opacity="0.86"
            />
            {isGold ? (
              <path
                d="M 0 -4 C -3 -8 -9 -5 -7 0 C -5 5 0 8 0 8 C 0 8 5 5 7 0 C 9 -5 3 -8 0 -4 Z"
                fill="#f59e0b"
              />
            ) : (
              <circle
                cx="0"
                cy="0"
                r={cap.r * 0.2}
                fill="none"
                stroke={pal.topMain}
                strokeWidth="2.4"
              />
            )}
            {/* Destello glossy */}
            <ellipse
              cx={-cap.r * 0.34}
              cy={-cap.r * 0.44}
              rx={cap.r * 0.28}
              ry={cap.r * 0.14}
              transform="rotate(-25)"
              fill="#ffffff"
              opacity="0.65"
            />
          </g>
        </g>
      </g>
    );
  };

  return (
    <svg
      viewBox="42 18 404 472"
      className={`machine-svg ${isShaking ? 'machine-svg--shaking' : ''} ${
        isGoldenMode ? 'machine-svg--golden' : ''
      }`}
      role="img"
      aria-label="The Memory Machine, máquina expendedora de recuerdos"
    >
      <defs>
        {/* Sombra de estudio suave */}
        <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#9c4f14" stopOpacity="0.42" />
          <stop offset="60%" stopColor="#c76d24" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#f2a252" stopOpacity="0" />
        </radialGradient>

        {/* Cuerpo turquesa / menta brillante 3D */}
        <linearGradient id="mintBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ccf5ee" />
          <stop offset="30%" stopColor="#9de6db" />
          <stop offset="72%" stopColor="#75ccc0" />
          <stop offset="100%" stopColor="#58afa3" />
        </linearGradient>

        <linearGradient id="mintTop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e2fbf7" />
          <stop offset="100%" stopColor="#9fe6db" />
        </linearGradient>

        <linearGradient id="mintSideDark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#85d7ca" />
          <stop offset="100%" stopColor="#52a69a" />
        </linearGradient>

        {/* Panel frontal naranja vibrante */}
        <linearGradient id="orangePanel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffb338" />
          <stop offset="42%" stopColor="#ff8814" />
          <stop offset="85%" stopColor="#e86200" />
          <stop offset="100%" stopColor="#c94b00" />
        </linearGradient>

        {/* Cara crema cálida */}
        <linearGradient id="creamFace" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffdf9" />
          <stop offset="75%" stopColor="#fff4e4" />
          <stop offset="100%" stopColor="#f5e3cc" />
        </linearGradient>

        {/* Metálico plateado satinado (bandeja, llaves, botones, pomo) */}
        <linearGradient id="chromeVertical" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="28%" stopColor="#dce4eb" />
          <stop offset="68%" stopColor="#9aa6b2" />
          <stop offset="100%" stopColor="#6c7782" />
        </linearGradient>

        <linearGradient id="chromeHorizontal" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#c9d3dc" />
          <stop offset="28%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#a7b3bf" />
          <stop offset="100%" stopColor="#77828d" />
        </linearGradient>

        {/* Acrílico transparente de la cúpula */}
        <linearGradient id="glassDomeFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.46" />
          <stop offset="40%" stopColor="#fff7eb" stopOpacity="0.14" />
          <stop offset="85%" stopColor="#d7f2ee" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.4" />
        </linearGradient>

        <linearGradient id="glassRim" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#d9f2ee" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.88" />
        </linearGradient>

        {/* Interior profundo de la ventana izquierda */}
        <linearGradient id="windowInterior" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e4947" />
          <stop offset="55%" stopColor="#2c635f" />
          <stop offset="100%" stopColor="#173836" />
        </linearGradient>

        {/* Palanca naranja */}
        <linearGradient id="leverOrange" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffb74a" />
          <stop offset="48%" stopColor="#ff7d0a" />
          <stop offset="100%" stopColor="#c44700" />
        </linearGradient>

        {/* Patas blancas cilíndricas */}
        <linearGradient id="footGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#d8e0e6" />
          <stop offset="35%" stopColor="#ffffff" />
          <stop offset="78%" stopColor="#bfc9d1" />
          <stop offset="100%" stopColor="#9aa4ad" />
        </linearGradient>

        {/* Aura dorada especial */}
        <radialGradient id="goldGlowDome" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6bd" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#ffcb3b" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffcb3b" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="machineGoldAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff3a1" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#ffc947" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ffc947" stopOpacity="0" />
        </radialGradient>

        {/* Recortes interiores */}
        <clipPath id="topDomeClip">
          <path d="M 118 178 L 118 112 C 118 56 164 36 206 36 C 248 36 294 56 294 112 L 294 178 Z" />
        </clipPath>

        <clipPath id="leftWindowClip">
          <path d="M 118 220 L 200 220 C 206 220 210 224 210 230 L 204 328 C 204 334 199 338 193 338 L 118 334 C 112 334 108 329 108 323 L 108 230 C 108 224 112 220 118 220 Z" />
        </clipPath>
      </defs>

      {/* Resplandor dorado detrás de la máquina en el gran final */}
      {isGoldenMode && (
        <ellipse
          cx="208"
          cy="255"
          rx="185"
          ry="195"
          fill="url(#machineGoldAura)"
          className="golden-halo-pulse"
        />
      )}

      {/* Sombra sobre el suelo */}
      <ellipse cx="206" cy="462" rx="146" ry="28" fill="url(#floorShadow)" />

      {/* ================================================================ */}
      {/* 1. CUATRO PATAS CILÍNDRICAS BLANCAS                              */}
      {/* ================================================================ */}
      <g>
        {/* Pata trasera izquierda */}
        <rect x="116" y="424" width="32" height="24" rx="8" fill="url(#footGrad)" />
        <ellipse cx="132" cy="446" rx="16" ry="5" fill="#9da7b0" opacity="0.55" />

        {/* Pata delantera izquierda */}
        <rect x="180" y="432" width="36" height="28" rx="9" fill="url(#footGrad)" />
        <ellipse cx="198" cy="458" rx="18" ry="5.5" fill="#9da7b0" opacity="0.55" />

        {/* Pata trasera derecha */}
        <rect x="262" y="426" width="34" height="26" rx="9" fill="url(#footGrad)" />
        <ellipse cx="279" cy="450" rx="17" ry="5" fill="#9da7b0" opacity="0.55" />
      </g>

      {/* ================================================================ */}
      {/* 2. CÚPULA SUPERIOR TRANSPARENTE DE DOBLE ARCO + CÁPSULAS         */}
      {/* ================================================================ */}
      <g>
        {/* Arco trasero ligeramente desplazado (efecto doble cúpula de la foto) */}
        <path
          d="M 152 178 L 152 108 C 152 54 192 34 232 34 C 272 34 300 58 300 110 L 300 178 Z"
          fill="url(#glassDomeFill)"
          stroke="url(#glassRim)"
          strokeWidth="4.5"
        />

        {/* Fondo suave del interior de la cúpula */}
        <path
          d="M 118 178 L 118 112 C 118 56 162 36 206 36 C 250 36 294 56 294 112 L 294 178 Z"
          fill="#fff5e6"
          fillOpacity="0.22"
        />

        {/* Cápsulas coloridas en el interior de la cúpula */}
        <g clipPath="url(#topDomeClip)">
          {visibleDomeCapsules.map((cap, idx) => renderInnerCapsule(cap, idx))}
        </g>

        {/* Pared de vidrio frontal y arco divisor central característico */}
        <path
          d="M 118 178 L 118 112 C 118 56 162 36 206 36 C 250 36 294 56 294 112 L 294 178"
          fill="url(#glassDomeFill)"
          stroke="url(#glassRim)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Arco interior que separa las dos mitades de la cúpula como en la imagen */}
        <path
          d="M 186 38 C 218 46 238 78 238 118 L 238 178"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.72"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Reflejos especulares del acrílico */}
        <path
          d="M 134 112 C 134 74 156 54 182 50"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.82"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 254 58 C 274 70 282 92 282 118"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.52"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Base acrílica donde asienta la cúpula */}
        <rect
          x="110"
          y="174"
          width="196"
          height="13"
          rx="6.5"
          fill="url(#glassRim)"
          stroke="#75ccc0"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
      </g>

      {/* ================================================================ */}
      {/* 3. PALANCA LATERAL NARANJA (INTERACTIVA)                         */}
      {/* ================================================================ */}
      <g className={`lever-interactive ${leverEnabled ? 'lever-interactive--active' : ''}`}>
        {/* Rectángulo guía estático para sincronizar la zona táctil HTML sobre el celular */}
        <rect
          ref={leverAnchorRef}
          x="296"
          y="118"
          width="110"
          height="215"
          fill="transparent"
          pointerEvents="none"
        />
        {/* Tambor engranado naranja acoplado al costado derecho */}
        <g transform="translate(310 242)">
          {/* Conector trasero al cuerpo */}
          <rect x="-10" y="10" width="24" height="34" rx="8" fill="#d45500" />
          {/* Cilindro estriado principal */}
          <rect x="6" y="4" width="38" height="46" rx="14" fill="url(#leverOrange)" />
          {/* Dientes / estrías del engranaje que se mueven al girar */}
          <clipPath id="gearClip">
            <rect x="8" y="6" width="34" height="42" rx="12" />
          </clipPath>
          <g clipPath="url(#gearClip)">
            {[-12, -2, 8, 18, 28, 38, 48].map((yPos) => (
              <rect
                key={yPos}
                x="10"
                y={yPos + (gearShift % 10)}
                width="30"
                height="4"
                rx="2"
                fill="#b83f00"
                opacity="0.45"
              />
            ))}
          </g>
          {/* Tapa lateral brillante */}
          <ellipse cx="42" cy="27" rx="7" ry="19" fill="#ff9e36" />
          <ellipse cx="43" cy="27" rx="4" ry="12" fill="#ffc875" opacity="0.7" />
        </g>

        {/* Brazo articulado de la palanca con pivote en el tambor (338, 266) */}
        <g
          style={{
            transformOrigin: '338px 266px',
            transform: `scaleX(${1 - Math.sin(leverProgress * Math.PI) * 0.22}) rotate(${leverAngle * 0.92}deg)`,
          }}
        >
          {/* Base del brazo */}
          <rect x="328" y="248" width="20" height="24" rx="8" fill="#e86200" />

          {/* Vástago naranja ligeramente cónico */}
          <path
            d="M 332 254 L 334 176 C 334 172 342 172 342 176 L 344 254 Z"
            fill="url(#leverOrange)"
          />
          {/* Brillo longitudinal del vástago */}
          <path
            d="M 335.5 244 L 336.5 180"
            stroke="#ffd08a"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.8"
          />

          {/* Anillo / collarín naranja cerca de la punta (como en la foto) */}
          <rect x="328" y="176" width="20" height="8" rx="4" fill="#ff9d2e" />
          <rect x="328" y="181" width="20" height="3" rx="1.5" fill="#c94b00" opacity="0.45" />

          {/* Cuello corto hacia el pomo plateado */}
          <rect x="333.5" y="162" width="9" height="15" rx="3" fill="#ff7d0a" />

          {/* Pulso sutil táctil en reposo (sin texto, puramente visual) */}
          {showLeverCue && (
            <>
              <circle
                cx="338"
                cy="154"
                r="22"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                className="lever-cue-ring"
              />
              {/* Pequeño indicador direccional hacia abajo */}
              <path
                d="M 366 172 L 366 196 M 360 190 L 366 197 L 372 190"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.85"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lever-cue-arrow"
              />
            </>
          )}

          {/* Halo visual al mantener presionado el pomo */}
          {isLeverGrabbing && (
            <circle
              cx="338"
              cy="154"
              r="24"
              fill="#fff3c4"
              opacity="0.55"
            />
          )}

          {/* Pomo metálico plateado superior */}
          <g
            style={{
              transformOrigin: '338px 154px',
              transform: isLeverGrabbing ? 'scale(1.14)' : 'scale(1)',
              transition: 'transform 0.12s ease',
            }}
          >
            <rect
              x="328"
              y="143"
              width="20"
              height="21"
              rx="8"
              fill="url(#chromeHorizontal)"
              stroke={isLeverGrabbing ? '#ffb338' : '#8a96a3'}
              strokeWidth={isLeverGrabbing ? '2' : '1'}
            />
            <ellipse cx="335" cy="148" rx="5" ry="2.8" fill="#ffffff" opacity="0.92" />
          </g>
        </g>
      </g>

      {/* ================================================================ */}
      {/* 4. CUERPO PRINCIPAL MENTA / TURQUESA                             */}
      {/* ================================================================ */}
      <g>
        {/* Silueta principal redondeada */}
        <path
          d="M 110 184
             C 120 176 150 174 214 174
             C 278 174 304 178 314 192
             C 324 206 328 240 326 322
             C 324 396 320 422 296 432
             C 272 440 230 442 184 440
             C 132 438 102 428 94 402
             C 86 376 86 276 92 224
             C 95 200 100 191 110 184 Z"
          fill="url(#mintBody)"
        />

        {/* Highlight superior brillante del lomo turquesa */}
        <path
          d="M 118 188 C 145 182 260 182 296 190 C 282 197 148 197 118 188 Z"
          fill="url(#mintTop)"
          opacity="0.92"
        />

        {/* Sombra de volumen suave en la parte inferior izquierda */}
        <path
          d="M 96 382 C 110 422 152 434 218 434 C 206 441 136 440 106 420 C 96 412 93 398 96 382 Z"
          fill="#4a998e"
          opacity="0.35"
        />

        {/* ============================================================== */}
        {/* 5. VENTANA TRANSPARENTE IZQUIERDA + CÁPSULAS + BANDEJA         */}
        {/* ============================================================== */}
        {/* Marco exterior suave de la ventana */}
        <path
          d="M 110 212 L 204 212 C 214 212 220 218 220 228 L 213 334 C 212 343 205 349 196 349 L 110 344 C 101 343 96 336 96 327 L 98 226 C 98 218 103 212 110 212 Z"
          fill="url(#mintSideDark)"
          stroke="#c9f5ee"
          strokeWidth="2.5"
        />

        {/* Interior profundo oscuro de la ventana */}
        <path
          d="M 118 220 L 200 220 C 206 220 210 224 210 230 L 204 328 C 204 334 199 338 193 338 L 118 334 C 112 334 108 329 108 323 L 108 230 C 108 224 112 220 118 220 Z"
          fill="url(#windowInterior)"
        />

        {/* Cápsulas dentro del compartimento izquierdo */}
        <g clipPath="url(#leftWindowClip)">
          {visibleWindowCapsules.map((cap, idx) => renderInnerCapsule(cap, idx + 2))}
          {/* Reflejo diagonal del vidrio */}
          <polygon
            points="108,220 144,220 118,334 108,334"
            fill="#ffffff"
            opacity="0.16"
          />
          <polygon
            points="154,220 166,220 140,335 128,335"
            fill="#ffffff"
            opacity="0.09"
          />
        </g>

        {/* Bisagra / seguro metálico plateado izquierdo */}
        <g transform="translate(72 268)">
          <rect x="14" y="8" width="22" height="32" rx="7" fill="url(#chromeVertical)" />
          <rect x="2" y="12" width="16" height="24" rx="7" fill="url(#chromeHorizontal)" />
          <circle cx="30" cy="24" r="11" fill="url(#chromeVertical)" stroke="#7c8792" strokeWidth="1" />
          <ellipse cx="27" cy="20" rx="4" ry="2.2" fill="#ffffff" opacity="0.88" />
        </g>

        {/* Bandeja metálica horizontal sobresaliente debajo de la ventana */}
        <path
          d="M 76 340
             L 206 346
             C 214 346 218 352 218 360
             C 218 368 212 374 203 374
             L 78 366
             C 70 365 66 359 66 352
             C 66 345 70 340 76 340 Z"
          fill="url(#chromeVertical)"
          stroke="#75808b"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <line
          x1="78"
          y1="346"
          x2="205"
          y2="352"
          stroke="#ffffff"
          strokeOpacity="0.82"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* ============================================================== */}
        {/* 6. DISPENSADOR INFERIOR (CHUTE DE SALIDA DE CÁPSULAS)          */}
        {/* ============================================================== */}
        <g ref={chuteAnchorRef}>
          {/* Boca sobresaliente menta */}
          <path
            d="M 110 388 L 166 392 L 178 418 C 180 424 176 429 169 429 L 106 424 C 100 423 96 418 98 412 Z"
            fill="url(#mintSideDark)"
            stroke="#c5f2ea"
            strokeWidth="2"
          />
          {/* Cavidad oscura interior por donde sale la cápsula */}
          <path
            d="M 115 395 L 161 398 L 166 417 L 111 413 Z"
            fill="#142928"
          />
          {/* Labio inferior brillante */}
          <path
            d="M 103 417 L 172 422 C 175 422 177 425 175 428 L 104 423 C 101 423 100 417 103 417 Z"
            fill="#baf0e7"
            opacity="0.88"
          />
        </g>

        {/* ============================================================== */}
        {/* 7. PANEL FRONTAL NARANJA + CARA AMIGABLE + TECLAS PLATEADAS    */}
        {/* ============================================================== */}
        <path
          d="M 232 200
             L 296 200
             C 308 200 315 208 317 222
             L 322 394
             C 322 414 312 426 294 429
             L 242 434
             C 232 434 226 427 226 416
             L 228 320
             C 228 308 223 298 223 278
             L 223 216
             C 223 206 227 200 232 200 Z"
          fill="url(#orangePanel)"
        />
        {/* Borde luminoso izquierdo del panel naranja */}
        <path
          d="M 230 208 L 229 282"
          stroke="#ffd485"
          strokeOpacity="0.65"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Pantalla crema de la cara */}
        <rect
          x="236"
          y="214"
          width="74"
          height="104"
          rx="16"
          fill="url(#creamFace)"
          stroke="#e36d0d"
          strokeOpacity="0.22"
          strokeWidth="2"
        />

        {/* CARA KAWAII EXPRESIVA (fiel a la referencia) */}
        <g transform="translate(273 266)">
          {/* Mejillas sonrojadas (punto pequeño izq + círculo grande der) */}
          <circle
            cx="-25"
            cy="14"
            r="3.4"
            fill="#f05437"
            opacity={faceMood === 'golden' ? '0.95' : '0.88'}
          />
          <circle
            cx="24"
            cy="15"
            r={faceMood === 'excited' || faceMood === 'golden' ? '10.2' : '9'}
            fill="#f05437"
            opacity="0.92"
          />

          {/* Ceja gruesa expresiva con detalle rojo sobre ojo izquierdo (fiel a la foto) */}
          <g
            transform={`translate(${eyeOffsetX * 0.5} ${
              faceMood === 'excited' || faceMood === 'golden' ? -3 : 0
            })`}
          >
            <path
              d="M -25 -17 Q -17 -26 -8 -17"
              fill="none"
              stroke="#242930"
              strokeWidth="4.6"
              strokeLinecap="round"
            />
            <path
              d="M -23 -15 Q -17 -21 -11 -15"
              fill="none"
              stroke="#ea5236"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>

          {/* Ojos según estado emocional */}
          {faceMood === 'golden' ? (
            /* Ojos brillantes con corazoncitos para la última cápsula */
            <g>
              <path
                d="M -17 -9 C -20 -14 -27 -11 -25 -5 C -23 0 -17 4 -17 4 C -17 4 -11 0 -9 -5 C -7 -11 -14 -14 -17 -9 Z"
                fill="#f05437"
              />
              <path
                d="M 16 -9 C 13 -14 6 -11 8 -5 C 10 0 16 4 16 4 C 16 4 22 0 24 -5 C 26 -11 19 -14 16 -9 Z"
                fill="#f05437"
              />
              <circle cx="-19" cy="-8" r="1.8" fill="#ffffff" />
              <circle cx="14" cy="-8" r="1.8" fill="#ffffff" />
            </g>
          ) : faceMood === 'excited' ? (
            /* Ojos felices apretaditos (> <) al sacudirse */
            <g stroke="#1b2026" strokeWidth="3.6" strokeLinecap="round" fill="none">
              <path d="M -23 -9 L -14 -4 L -23 1" />
              <path d="M 22 -9 L 13 -4 L 22 1" />
            </g>
          ) : isBlinking || faceMood === 'sleeping' ? (
            /* Parpadeo tierno */
            <g stroke="#1b2026" strokeWidth="3.2" strokeLinecap="round" fill="none">
              <path d="M -23 -4 Q -17 -8 -11 -4" />
              <path d="M 10 -4 Q 16 -8 22 -4" />
            </g>
          ) : (
            /* Ojos tiernos en reposo / mirando hacia la palanca */
            <g transform={`translate(${eyeOffsetX} ${eyeOffsetY})`}>
              <ellipse cx="-17" cy="-4" rx="5.2" ry="7.4" fill="#1b2026" />
              <circle cx="-19" cy="-7" r="2" fill="#ffffff" />
              <ellipse cx="16" cy="-5" rx="5.2" ry="7.4" fill="#1b2026" />
              <circle cx="14" cy="-8" r="2" fill="#ffffff" />
            </g>
          )}

          {/* Tres puntitos tiernos de nariz (detalle exacto de la referencia) */}
          <g fill="#2b3036">
            <circle cx="-2.8" cy="4.5" r="1.15" />
            <circle cx="0" cy="4.5" r="1.15" />
            <circle cx="2.8" cy="4.5" r="1.15" />
          </g>

          {/* Boquita negra pequeña + sonrisa roja curva debajo */}
          {faceMood === 'excited' || faceMood === 'golden' ? (
            <path
              d="M -7 12 Q 0 21 7 12 Z"
              fill="#e84a32"
              stroke="#242930"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M -4.5 13 Q 0 18.5 4.5 13"
              fill="none"
              stroke="#1b2026"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          )}

          {/* Arco sonriente rojo característico */}
          <path
            d="M -16 20 Q 0 30 15 21"
            fill="none"
            stroke="#eb4f33"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        </g>

        {/* 4 Teclas / pestañas metálicas verticales debajo de la cara */}
        <g transform="translate(245 322)">
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${i * 15} 0)`}>
              <g className={isShaking ? `key-ripple key-ripple--${i}` : ''}>
                <rect
                  x="0"
                  y="0"
                  width="11.5"
                  height="23"
                  rx="3"
                  fill="url(#chromeVertical)"
                  stroke="#6b7580"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
                <rect x="2" y="2" width="3" height="16" rx="1.5" fill="#ffffff" opacity="0.65" />
              </g>
            </g>
          ))}
        </g>

        {/* ============================================================== */}
        {/* 8. CONSOLA MENTA INFERIOR DERECHA CON 2 BOTONES PLATEADOS      */}
        {/* ============================================================== */}
        <g transform="translate(244 378)">
          {/* Bloque inclinado menta */}
          <path
            d="M 4 0 L 66 -2 L 80 28 C 82 33 78 38 72 38 L 12 40 C 5 40 0 35 0 29 L 0 7 C 0 3 2 0 4 0 Z"
            fill="url(#mintBody)"
            stroke="#ccf7f0"
            strokeWidth="2"
          />
          {/* Sombra lateral izquierda del bloque */}
          <path
            d="M 0 8 L 14 28 L 14 40 L 4 38 C 1 36 0 33 0 29 Z"
            fill="#5ab3a6"
            opacity="0.55"
          />
          {/* Dos botones plateados inclinados */}
          <g transform="translate(18 8) skewX(12)">
            <rect
              x="0"
              y="0"
              width="17"
              height="16"
              rx="4"
              fill="url(#chromeVertical)"
              stroke="#6a747f"
              strokeWidth="1.2"
            />
            <rect x="3" y="2" width="10" height="4" rx="2" fill="#ffffff" opacity="0.75" />
          </g>
          <g transform="translate(46 7) skewX(12)">
            <rect
              x="0"
              y="0"
              width="17"
              height="16"
              rx="4"
              fill="url(#chromeVertical)"
              stroke="#6a747f"
              strokeWidth="1.2"
            />
            <rect x="3" y="2" width="10" height="4" rx="2" fill="#ffffff" opacity="0.75" />
          </g>
        </g>
      </g>
    </svg>
  );
}
