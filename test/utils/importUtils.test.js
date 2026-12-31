import { describe, it, expect } from 'vitest';
import { planFromStorage, planFromJson, newTabsOnly } from '../../src/utils/importUtils';

const storage = values => ({ getItem: key => (key in values ? JSON.stringify(values[key]) : null) });
const sample = { id: '2', url: 'https://www.youtube.com', title: 'YouTube', category: 'Entretenimiento' };

describe('planFromStorage', () => {
  it('no ofrece nada si solo hay datos de ejemplo', () => {
    expect(planFromStorage(storage({ 'klip-tabs': [sample] }))).toBeNull();
  });

  it('rescata categorías huérfanas y descarta direcciones no válidas', () => {
    const plan = planFromStorage(storage({
      'klip-tabs': [
        sample,
        { id: 'a', url: 'https://a.com', title: 'A', category: 'AI' },
        { id: 'b', url: 'javascript:alert(1)', title: 'B', category: 'AI' },
      ],
      'klip-categories': ['Trabajo'],
    }));
    expect(plan.categories.map(category => category.name)).toEqual(['Trabajo', 'AI']);
    expect(plan.tabs.map(tab => tab.url)).toEqual(['https://a.com']);
    expect(plan.skipped).toBe(1);
  });
});

describe('planFromJson', () => {
  it('lee una exportación, incluidas las categorías vacías', () => {
    const plan = planFromJson(JSON.stringify({ categories: { Vacía: [], Leer: [{ url: 'https://a.com' }] } }));
    expect(plan.categories.map(category => category.name)).toEqual(['Vacía', 'Leer']);
    expect(plan.tabs[0].title).toBe('a.com');
  });

  it('rechaza archivos que no son de Klip', () => {
    expect(() => planFromJson('{}')).toThrow();
    expect(() => planFromJson('x')).toThrow();
  });
});

describe('newTabsOnly', () => {
  it('importar dos veces no duplica', () => {
    const planTabs = [{ category: 'Leer', url: 'https://a.com' }, { category: 'Leer', url: 'https://a.com' }];
    const categories = [{ id: '1', name: 'Leer' }];
    expect(newTabsOnly(planTabs, categories, [])).toHaveLength(1);
    expect(newTabsOnly(planTabs, categories, [{ categoryId: '1', url: 'https://a.com' }])).toHaveLength(0);
  });
});
