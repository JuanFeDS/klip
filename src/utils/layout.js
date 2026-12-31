// Geometría de los tableros. Funciones puras: ninguna posición se sale del alto disponible.
export const MARGIN = 6;
export const LABEL = 42;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** Cuadrícula: sin panel las portadas llenan el espacio; con panel se ajustan a su franja. */
export function gridLayout(count, { width, height, panelOpen, narrow }) {
  const gap = narrow ? 10 : 16;
  if (!panelOpen && !narrow) {
    const usable = width - MARGIN * 2;
    const filled = Array.from({ length: count }, (_, index) => {
      const rows = index + 1;
      const columns = Math.ceil(count / rows);
      const cellWidth = (usable - gap * (columns - 1)) / columns;
      const cellHeight = (height - gap * (rows - 1)) / rows;
      const itemWidth = Math.min(cellWidth, (cellHeight - LABEL) * 1.7, 520);
      const itemHeight = Math.min(cellHeight, itemWidth + LABEL);
      return { rows, columns, gap, width: itemWidth, height: itemHeight, area: itemWidth * (itemHeight - LABEL) };
    }).filter(option => option.width >= 180 && option.height >= 150)
      .sort((left, right) => right.area - left.area);
    if (filled.length) return { ...filled[0], zone: width };
  }
  const limit = panelOpen && !narrow ? width * 0.44 : width;
  const minimum = narrow ? 142 : 180;
  const maxRows = Math.max(1, Math.floor((height + gap) / minimum));
  const options = Array.from({ length: maxRows }, (_, index) => {
    const rows = index + 1;
    const cell = (height + gap) / rows;
    let itemWidth = Math.min(380, (cell - gap - LABEL) * 1.5);
    if (narrow && !panelOpen) itemWidth = Math.min(itemWidth, (limit - MARGIN * 2 - gap) / 2);
    const columns = Math.ceil(count / rows);
    return {
      rows, columns, gap, width: itemWidth, height: itemWidth / 1.5 + LABEL,
      total: columns * (itemWidth + gap) - gap + MARGIN * 2,
    };
  });
  const chosen = options.filter(option => option.total <= limit)
    .sort((left, right) => right.width - left.width)[0] ?? options.at(-1);
  let zone = Math.min(limit, chosen.total);
  // Si se desborda, el recorte deja asomar parte del siguiente tablero.
  if (chosen.total > limit && !narrow && panelOpen) {
    const step = chosen.width + gap;
    zone = Math.max(1.2, Math.floor(limit / step - 0.2) + 0.2) * step;
  }
  return { ...chosen, zone };
}

export const gridBox = (index, grid) => ({
  x: MARGIN + Math.floor(index / grid.rows) * (grid.width + grid.gap),
  y: MARGIN + (index % grid.rows) * (grid.height + grid.gap),
  width: grid.width,
  height: grid.height,
});

const SPLITS = { 1: [[0.62]], 2: [[0.6, 0.4], [0.43, 0.57], [0.54, 0.46], [0.39, 0.61]], 3: [[0.4, 0.28, 0.32], [0.29, 0.42, 0.29], [0.31, 0.29, 0.4]] };

/** Tablero libre: reparto inicial con alturas variadas; `y` y `h` son fracciones del alto. */
export function scatter(count, { width, height, narrow }) {
  const gap = narrow ? 12 : 20;
  const minimum = narrow ? 160 : 230;
  const most = clamp(Math.floor(height / 200), 1, 3);
  let perColumn = Math.min(2, most);
  while (perColumn < most && Math.ceil(count / perColumn) * (minimum + gap) > width) perColumn += 1;
  const columns = Math.ceil(count / perColumn);
  const itemWidth = clamp((width - MARGIN * 2 - gap * (columns - 1)) / columns, minimum, 400);
  return Array.from({ length: count }, (_, index) => {
    const column = Math.floor(index / perColumn);
    const inColumn = Math.min(perColumn, count - column * perColumn);
    const split = SPLITS[inColumn][column % SPLITS[inColumn].length];
    const usable = height - gap * (inColumn - 1);
    const above = split.slice(0, index % perColumn).reduce((total, share) => total + Math.floor(usable * share) + gap, 0);
    return { x: MARGIN + column * (itemWidth + gap), y: above / height, h: Math.floor(usable * split[index % perColumn]) / height, width: itemWidth };
  });
}

export function freeBox({ x, y, h, width }, height) {
  const itemHeight = Math.min(height, clamp(h * height, 130, 620));
  return { x, y: MARGIN + clamp(y * height, 0, height - itemHeight), width, height: itemHeight };
}
