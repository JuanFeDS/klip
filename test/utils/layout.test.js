import { describe, it, expect } from 'vitest';
import { gridLayout, gridBox, scatter, freeBox, MARGIN } from '../../src/utils/layout';

const sizes = [[1265, 560], [1880, 920], [1326, 560], [355, 620]];

describe('tableros sin salirse del alto', () => {
  for (const [width, height] of sizes) {
    for (const total of [1, 6, 14]) {
      it(`${width}x${height} con ${total}`, () => {
        const narrow = width < 760;
        for (const panelOpen of [false, true]) {
          const space = { width, height: panelOpen && narrow ? 116 : height, narrow, panelOpen };
          const grid = gridLayout(total, space);
          const bottoms = Array.from({ length: total }, (_, i) => gridBox(i, grid).y + grid.height);
          expect(Math.max(...bottoms)).toBeLessThanOrEqual(space.height + MARGIN * 2);
        }
        for (const spot of scatter(total, { width, height, narrow })) {
          const box = freeBox(spot, height);
          expect(box.y + box.height).toBeLessThanOrEqual(height + MARGIN);
        }
      });
    }
  }

  it('sin panel las portadas usan casi todo el ancho', () => {
    const grid = gridLayout(8, { width: 1265, height: 560, panelOpen: false, narrow: false });
    expect(grid.columns * (grid.width + grid.gap)).toBeGreaterThan(1200);
  });
});
