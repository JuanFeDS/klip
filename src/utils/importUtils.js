import { isHttpUrl, titleFromUrl } from './urls';
import { isPalette } from './visuals';

const SAMPLE_TABS = {
  1: 'https://www.openai.com',
  2: 'https://www.youtube.com',
  3: 'https://www.producthunt.com',
};

const FALLBACK_CATEGORY = 'Sin categoría';

function cleanName(name) {
  return String(name ?? '').trim().slice(0, 60) || FALLBACK_CATEGORY;
}

function cleanTab(tab, category) {
  if (!tab || !isHttpUrl(tab.url)) return null;
  const createdAt = new Date(tab.createdAt ?? Date.now());
  return {
    category: cleanName(category),
    url: tab.url,
    title: String(tab.title ?? '').trim().slice(0, 300) || titleFromUrl(tab.url),
    createdAt: (Number.isNaN(createdAt.getTime()) ? new Date() : createdAt).toISOString(),
  };
}

function toPlan(categoryNames, entries, positions, colors) {
  const tabs = entries.map(([tab, category]) => cleanTab(tab, category)).filter(Boolean);
  const names = new Set([...categoryNames.map(cleanName), ...tabs.map(tab => tab.category)]);
  return {
    categories: [...names].map(name => ({
      name,
      position: positions?.[name] ?? null,
      ...(isPalette(colors?.[name]) && { color: colors[name] }),
    })),
    tabs,
    skipped: entries.length - tabs.length,
  };
}

/**
 * Lee lo que la versión anterior dejó en localStorage, sin los datos de ejemplo.
 * Devuelve null si no hay ninguna pestaña propia que rescatar.
 */
export function planFromStorage(storage) {
  const read = (key, fallback) => {
    try {
      return JSON.parse(storage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const own = read('klip-tabs', []).filter(tab => SAMPLE_TABS[tab?.id] !== tab?.url);
  if (!own.length) return null;
  return toPlan(
    read('klip-categories', []),
    own.map(tab => [tab, tab.category]),
    read('klip-column-positions', {}),
  );
}

/** Interpreta un JSON exportado por Klip. Lanza un Error si no tiene ese formato. */
export function planFromJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  if (!data?.categories || typeof data.categories !== 'object') {
    throw new Error('El archivo no es una exportación de Klip.');
  }
  const entries = Object.entries(data.categories).flatMap(
    ([category, tabs]) => (Array.isArray(tabs) ? tabs.map(tab => [tab, category]) : []),
  );
  return toPlan(Object.keys(data.categories), entries, data.positions, data.colors);
}

/** Descarta lo que ya existe (misma categoría y URL) para que importar dos veces no duplique. */
export function newTabsOnly(planTabs, categories, tabs) {
  const nameById = new Map(categories.map(category => [category.id, category.name]));
  const keyOf = (category, url) => `${category}\n${url}`;
  const seen = new Set(tabs.map(tab => keyOf(nameById.get(tab.categoryId), tab.url)));
  return planTabs.filter(tab => {
    const key = keyOf(tab.category, tab.url);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
