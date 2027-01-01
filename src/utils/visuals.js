/** El orden importa: el color automático elige por posición. */
export const PALETTES = [
  { key: 'atardecer', name: 'Atardecer', stops: ['#f7b267', '#e4572e', '#7a2048', '#1d1330'] },
  { key: 'laguna', name: 'Laguna', stops: ['#9fd8cb', '#2d8f85', '#14505c', '#0a2233'] },
  { key: 'durazno', name: 'Durazno', stops: ['#ffd6a5', '#d68c6a', '#7d5a6f', '#2b2d42'] },
  { key: 'bosque', name: 'Bosque', stops: ['#c9e4a5', '#5f9e54', '#23603f', '#0d2a22'] },
  { key: 'orquidea', name: 'Orquídea', stops: ['#f4c6d7', '#c0628f', '#5a2f73', '#1f1540'] },
  { key: 'oceano', name: 'Océano', stops: ['#bfe0ff', '#5b8fd6', '#2c4a94', '#131f47'] },
  { key: 'miel', name: 'Miel', stops: ['#ffe29a', '#c99a2e', '#6d5320', '#241d10'] },
];

export const isPalette = key => PALETTES.some(palette => palette.key === key);

export function hash(text) {
  let value = 2166136261;
  for (const letter of text) value = Math.imul(value ^ letter.codePointAt(0), 16777619);
  return value >>> 0;
}

/** Portada degradada, estable para cada pestaña, cuando la página no tiene imagen. */
export function fallbackStyle(seed, color) {
  const value = hash(seed);
  const palette = PALETTES.find(item => item.key === color) ?? PALETTES[value % PALETTES.length];
  const [a, b, c, d] = palette.stops;
  const x = 15 + (value % 70);
  const y = 8 + ((value >>> 7) % 30);
  const turn = (value >>> 12) % 2 ? 1 : -1;
  return {
    '--luz': `radial-gradient(circle at ${x}% ${y}%, ${a} 0, ${a}cc 9%, transparent 34%)`,
    '--alto': `radial-gradient(130% 62% at ${50 + turn * 45}% 112%, ${d} 0 52%, transparent 88%)`,
    '--medio': `radial-gradient(120% 70% at ${50 - turn * 40}% 96%, ${c} 0 45%, transparent 90%)`,
    '--bajo': `radial-gradient(140% 80% at ${50 + turn * 20}% 60%, ${b} 0 30%, transparent 85%)`,
    '--base': `linear-gradient(${160 + turn * 20}deg, ${a}, ${b} 55%, ${c})`,
  };
}

export const fallbackRatio = seed => [1.12, 1.32, 0.95][hash(seed) % 3];

export const plain = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const count = (total, one, many) => `${total} ${total === 1 ? one : many}`;
