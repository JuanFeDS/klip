import { supabase } from '../lib/supabase';

const PAGE_SIZE = 1000;
const BATCH_SIZE = 500;

function unwrap({ data, error }) {
  if (error) throw error;
  return data;
}

const toCategory = row => ({
  id: row.id,
  name: row.name,
  color: row.color,
  position: row.position,
  x: row.pos_x,
  y: row.pos_y,
  deletedAt: row.deleted_at,
});

const toTab = row => ({
  id: row.id,
  categoryId: row.category_id,
  title: row.title,
  url: row.url,
  imageUrl: row.image_url,
  createdAt: row.created_at,
  deletedAt: row.deleted_at,
});

const tabRow = tab => ({
  category_id: tab.categoryId,
  title: tab.title,
  url: tab.url,
  ...(tab.createdAt && { created_at: tab.createdAt }),
});

// PostgREST corta en 1000 filas por respuesta.
async function selectAll(table) {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const page = unwrap(await supabase
      .from(table)
      .select('*')
      .order('created_at')
      .order('id')
      .range(from, from + PAGE_SIZE - 1));
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

export async function fetchAll() {
  const [categories, tabs] = await Promise.all([selectAll('categories'), selectAll('klips')]);
  return {
    categories: categories.map(toCategory).sort((left, right) => left.position - right.position),
    tabs: tabs.map(toTab),
  };
}

export async function insertCategory({ name, color, position, x, y }) {
  return toCategory(unwrap(await supabase
    .from('categories')
    .insert({ name, color, position, pos_x: x, pos_y: y })
    .select()
    .single()));
}

export async function updateCategory(id, changes) {
  unwrap(await supabase.from('categories').update(changes).eq('id', id));
}

export async function insertTabs(tabs) {
  const inserted = [];
  for (let start = 0; start < tabs.length; start += BATCH_SIZE) {
    const rows = tabs.slice(start, start + BATCH_SIZE).map(tabRow);
    inserted.push(...unwrap(await supabase.from('klips').insert(rows).select()));
  }
  return inserted.map(toTab);
}

export async function updateTab(id, changes) {
  unwrap(await supabase.from('klips').update(changes).eq('id', id));
}

export async function setTabsDeleted(categoryId, deletedAt) {
  unwrap(await supabase
    .from('klips')
    .update({ deleted_at: deletedAt })
    .eq('category_id', categoryId)
    .is('deleted_at', null));
}

/** Imagen de la página ('' si no tiene) o null si ahora no se pudo saber. */
export async function fetchPreview(url) {
  const { data, error } = await supabase.functions.invoke('preview', { body: { url } });
  return !error && typeof data?.image === 'string' ? data.image : null;
}
