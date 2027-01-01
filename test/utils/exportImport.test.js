import { describe, it, expect } from 'vitest';
import { buildExport } from '../../src/utils/exportUtils';
import { planFromJson, newTabsOnly } from '../../src/utils/importUtils';

describe('exportar e importar', () => {
  const tabs = [{
    category: 'Leer', title: 'Con "comillas" y, coma', url: 'https://a.com/x?y=1',
    createdAt: '2026-01-02T03:04:05.000Z',
  }];
  const positions = { Leer: { x: 10, y: 20 }, Vacía: { x: 330, y: 0 } };
  const plan = planFromJson(JSON.stringify(buildExport(tabs, ['Leer', 'Vacía'], positions)));

  it('conserva pestañas, categorías vacías y posiciones', () => {
    expect(plan.tabs).toEqual(tabs);
    expect(plan.categories).toEqual([
      { name: 'Leer', position: { x: 10, y: 20 } },
      { name: 'Vacía', position: { x: 330, y: 0 } },
    ]);
    expect(plan.skipped).toBe(0);
  });

  it('conserva el color de cada tablero y descarta los desconocidos', () => {
    const colored = planFromJson(JSON.stringify(buildExport(tabs, ['Leer', 'Vacía'], {}, { Leer: 'bosque', Vacía: 'fucsia' })));
    expect(colored.categories.map(category => category.color)).toEqual(['bosque', undefined]);
  });

  it('importar sobre lo ya importado no duplica', () => {
    const stored = [{ categoryId: '1', url: tabs[0].url }];
    expect(newTabsOnly(plan.tabs, [{ id: '1', name: 'Leer' }], stored)).toEqual([]);
  });
});
