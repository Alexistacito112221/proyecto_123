import type {
  CapsuleColorKey,
  CapsulePalette,
  FinalSurpriseConfig,
  MemoryItem,
} from '../types/machine';

/**
 * ============================================================================
 * CONFIGURACIÓN DEL MENSAJE FINAL (ÚLTIMA CÁPSULA DORADA)
 * ============================================================================
 * Edita este objeto libremente para personalizar la sorpresa de aniversario.
 */
export const FINAL_SURPRISE: FinalSurpriseConfig = {
  date: 'Bolita Final · Nuestro Aniversario',
  title: '4 años han pasado',
  imageUrl: './memories/final-4-anos.jpg',
  body: 'No tengo palabras, más que gracias por dejarme estar a tu lado. Esta máquina de recuerdos me hizo darme cuenta de por cuántas cosas hemos pasado, y es hermoso; tal vez dentro de 10 años tal vez salga una bolita de nuestra boda. Amo ser tu novio, es que cómo no amarlo si eres mi princesa.',
  message: 'Feliz aniversario ♡',
};

/**
 * Paletas brillantes tipo juguete 3D para las cápsulas.
 */
export const CAPSULE_PALETTES: Record<CapsuleColorKey, CapsulePalette> = {
  coral: {
    topLight: '#ff967d',
    topMain: '#f25c43',
    topShadow: '#c73422',
    bottomMain: '#fff4ec',
    bottomShadow: '#f0d8c8',
    accent: '#ffffff',
    band: '#ffe3d6',
  },
  tangerine: {
    topLight: '#ffc16b',
    topMain: '#ff8a1e',
    topShadow: '#d95e00',
    bottomMain: '#fff8ef',
    bottomShadow: '#edd8c0',
    accent: '#ffffff',
    band: '#ffe4c4',
  },
  sunflower: {
    topLight: '#ffe77a',
    topMain: '#f7b924',
    topShadow: '#cf8908',
    bottomMain: '#fffdf2',
    bottomShadow: '#efe2ba',
    accent: '#ffffff',
    band: '#fff0be',
  },
  mint: {
    topLight: '#8ef0e3',
    topMain: '#47c7b7',
    topShadow: '#239487',
    bottomMain: '#f2fffd',
    bottomShadow: '#cde8e4',
    accent: '#ffffff',
    band: '#d4faf4',
  },
  lime: {
    topLight: '#d8f078',
    topMain: '#a9cc3b',
    topShadow: '#7b9c18',
    bottomMain: '#faffef',
    bottomShadow: '#dfe8c8',
    accent: '#ffffff',
    band: '#ebfab9',
  },
  berry: {
    topLight: '#e387c4',
    topMain: '#ba4b98',
    topShadow: '#872469',
    bottomMain: '#fff3fb',
    bottomShadow: '#ebd1e2',
    accent: '#ffffff',
    band: '#f7d4ec',
  },
  peach: {
    topLight: '#ffbeae',
    topMain: '#f5826e',
    topShadow: '#cc523f',
    bottomMain: '#fff7f5',
    bottomShadow: '#edd3cd',
    accent: '#ffffff',
    band: '#ffe0d9',
  },
  midnight: {
    topLight: '#6b82b8',
    topMain: '#2d3d66',
    topShadow: '#19233d',
    bottomMain: '#f4f7ff',
    bottomShadow: '#ced8eb',
    accent: '#ffffff',
    band: '#dce5f7',
  },
  gold: {
    topLight: '#fff6b8',
    topMain: '#f4be37',
    topShadow: '#b87a09',
    bottomMain: '#ffea94',
    bottomShadow: '#d49a1a',
    accent: '#ffffff',
    band: '#fff8d6',
  },
};

export const NORMAL_CAPSULE_COLORS: CapsuleColorKey[] = [
  'coral',
  'tangerine',
  'sunflower',
  'mint',
  'lime',
  'berry',
  'peach',
];

/**
 * ============================================================================
 * LISTA DE RECUERDOS REALES (CÁPSULAS NORMALES)
 * ============================================================================
 */
export const MEMORIES: MemoryItem[] = [
  {
    id: 'mem-01-mapa-estelar',
    type: 'photo',
    title: 'Dato curioso ☝️🤓',
    date: '2 de diciembre de 2022 · 21:42',
    imageUrl: './memories/mapa-estelar.jpg',
    caption:
      'Sabías que así se miraba el cielo cuando fuimos novios, también que este iba ser un regalo de aniversario hace unos años jijijiji',
    capsuleColor: 'berry',
  },
  {
    id: 'mem-02-six-flags',
    type: 'photo',
    title: 'Momento inolvidable',
    date: 'Six Flags',
    imageUrl: './memories/six-flags.jpg',
    caption:
      'Probablemente unos de los mejores días de mi vida, todo fue gracias a qué los dos estabamos chingue y chingue con el Saúl KSKDJFJDK',
    capsuleColor: 'tangerine',
  },
  {
    id: 'mem-03-molotov',
    type: 'video',
    title: 'Momento increíble',
    date: 'Concierto de Molotov',
    videoUrl: './memories/molotov.mp4',
    caption:
      '¿Cómo terminamos en un concierto de Molotov? Cierto, porque tu tía Orten trabajó mil años en Moreno\n\npd: Nunca me había sentido tan bien que la clase trabajadora nos insultara jijijijji',
    capsuleColor: 'coral',
  },
  {
    id: 'mem-04-cumple-17',
    type: 'photo',
    title: 'Momento lindo.',
    date: 'Cumpleaños 17',
    imageUrl: './memories/cumple-17.jpg',
    caption:
      'Apenas estaba cumpliendo 17, ese día nunca me había sentido tan amado. Por tu carta y el perfume que olía a madera; en ese momento, mi burguer favorita era la de Popeye, Te conozco, ándale, insúltame, métete conmigo este viejiyo de 20 años ya no se puede defender de nada 😡',
    capsuleColor: 'mint',
  },
  {
    id: 'mem-05-video-favorito',
    type: 'video',
    title: 'Momento divertido',
    date: 'Tu video favorito',
    videoUrl: './memories/video-favorito.mp4',
    caption: '¿Una máquina de memorias, y no está tu video favorito?',
    capsuleColor: 'sunflower',
  },
  {
    id: 'mem-06-graduacion',
    type: 'photo',
    title: 'Momento lindo',
    date: 'Graduación · Ceuno',
    imageUrl: './memories/graduacion-ceuno.jpg',
    caption:
      '¿Recuerdas cuando te di esas flores? ¿Que sabías que te las iba a dar? Te mirabas muuy hermosa, te aseguro que era la graduada más guapa que ha tenido el Ceuno.',
    capsuleColor: 'peach',
  },
  {
    id: 'mem-07-teotihuacan',
    type: 'photo',
    title: 'Dato curioso 🤓☝️',
    date: 'Teotihuacán',
    imageUrl: './memories/teotihuacan.jpg',
    caption:
      'En la pirámide de nuestra espalda la usaban para sacrificios, pero yo me pregunto ¿no les dolían las rodillas? Imagínate que se te olvida tu bolso Guess, qué horror',
    capsuleColor: 'lime',
  },
  {
    id: 'mem-08-playa',
    type: 'photo',
    title: 'Momento lindo',
    date: 'Atardecer juntos',
    imageUrl: './memories/atardecer-playa.jpg',
    caption:
      'Lo más probable es que no recuerdes de qué hablamos, o de qué nos reímos, o por qué fuimos, te puedo asegurar que recuerdas que ese día la pasamos bien.',
    capsuleColor: 'tangerine',
  },
  {
    id: 'mem-09-lemures',
    type: 'photo',
    title: 'Momento chistoso',
    date: 'Con los lémures',
    imageUrl: './memories/lemures.jpg',
    caption: 'ÑAMÑAMÑAM, ese lémur era increíble, ese día estuvo increíble.',
    capsuleColor: 'mint',
  },
  {
    id: 'mem-10-tiburon',
    type: 'photo',
    title: 'Momento lindo',
    date: 'En el acuario',
    imageUrl: './memories/acuario-tiburon.jpg',
    caption: 'Fue la primera vez que ambos miramos un tiburón.',
    capsuleColor: 'coral',
  },
  {
    id: 'mem-11-primera-playa',
    type: 'photo',
    title: 'Momento lindo',
    date: 'Primera vez en la playa',
    imageUrl: './memories/primera-playa.jpg',
    caption: 'Tal vez me falle la memoria, pero fue la primera vez que fuimos a la playa.',
    capsuleColor: 'sunflower',
  },
  {
    id: 'mem-12-tenebroso',
    type: 'photo',
    title: 'Dato tenebroso 😱',
    date: 'Salida de noche',
    imageUrl: './memories/dato-tenebroso.jpg',
    caption:
      'Fue la primera vez que salí tan noche y mi apá nos estaba espiando en la orilla JAJSDNAJDN.',
    capsuleColor: 'berry',
  },
  {
    id: 'mem-13-girasol',
    type: 'photo',
    title: 'Momento que tal vez no recuerdes',
    date: 'Tu girasol 🌻',
    imageUrl: './memories/girasol.jpg',
    caption: 'Qué feliz te mirabas con tu girasol...',
    capsuleColor: 'sunflower',
  },
  {
    id: 'mem-14-nube',
    type: 'video',
    title: 'MOMENTO INCREÍBLE',
    date: 'Entre las nubes ☁️',
    videoUrl: './memories/nube.mp4',
    caption: 'LITERALMENTE ESTÁBAMOS DENTRO DE UNA NUBE',
    capsuleColor: 'peach',
  },
  {
    id: 'mem-15-enamorarme',
    type: 'video',
    title: '¿Cómo no enamorarme de ti?',
    date: 'Mi persona favorita ♡',
    videoUrl: './memories/enamorarme.mp4',
    capsuleColor: 'berry',
  },
  {
    id: 'mem-16-momento-raro',
    type: 'video',
    title: 'Momento raro',
    date: 'Archivo misterioso 🤔',
    videoUrl: './memories/momento-raro.mp4',
    caption: 'Estaba buscando momentos y encontré esto, la pregunta es ¿por qué?',
    capsuleColor: 'lime',
  },
  {
    id: 'mem-17-ultimo-aniversario',
    type: 'photo',
    title: 'Momento lindo',
    date: 'Nuestro último aniversario ♡',
    imageUrl: './memories/ultimo-aniversario.jpg',
    caption: 'Esta foto fue de nuestro último aniversario.',
    capsuleColor: 'coral',
  },
];
