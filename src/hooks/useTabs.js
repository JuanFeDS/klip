import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import * as repository from '../data/klipRepository';
import { newTabsOnly } from '../utils/importUtils';

export function useTabs() {
  const [data, setData] = useState({ categories: [], tabs: [] });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const current = useRef(data);

  const commit = useCallback(change => {
    current.current = change(current.current);
    setData(current.current);
  }, []);

  const reload = useCallback(async () => {
    try {
      const loaded = await repository.fetchAll();
      commit(() => loaded);
      setStatus('ready');
    } catch (failure) {
      setError(`No se pudieron cargar tus pestañas: ${failure.message}`);
      setStatus(previous => (previous === 'ready' ? previous : 'failed'));
    }
  }, [commit]);

  useEffect(() => { reload(); }, [reload]);

  /** Ejecuta una escritura; si falla avisa y vuelve a lo que diga la base. */
  const save = useCallback(async action => {
    setError('');
    try {
      await action();
      return true;
    } catch (failure) {
      setError(`No se guardó el cambio: ${failure.message}`);
      await reload();
      return false;
    }
  }, [reload]);

  const active = useMemo(
    () => data.categories.filter(category => !category.deletedAt).sort((left, right) => left.position - right.position),
    [data.categories],
  );
  const tabs = useMemo(() => data.tabs.filter(tab => !tab.deletedAt), [data.tabs]);
  const trash = data.tabs.filter(tab => tab.deletedAt);

  const patch = (key, id, changes) => commit(state => ({
    ...state,
    [key]: state[key].map(item => (item.id === id ? { ...item, ...changes } : item)),
  }));

  const activeNow = () => current.current.categories.filter(category => !category.deletedAt);

  const createCategory = async (name, color = null) => {
    const existing = activeNow();
    const category = await repository.insertCategory({
      name,
      color,
      position: Math.max(-1, ...existing.map(item => item.position)) + 1,
    });
    commit(state => ({ ...state, categories: [...state.categories, category] }));
    return category;
  };

  const appendTabs = async newTabs => {
    const inserted = await repository.insertTabs(newTabs);
    commit(state => ({ ...state, tabs: [...state.tabs, ...inserted] }));
  };

  const addCategory = (name, color) => save(async () => {
    const clean = name.trim();
    if (clean && !activeNow().some(category => category.name === clean)) await createCategory(clean, color);
  });

  const editCategory = (id, name, color) => save(async () => {
    patch('categories', id, { name: name.trim(), color });
    await repository.updateCategory(id, { name: name.trim(), color });
  });

  const reorderCategories = ids => save(async () => {
    const changed = ids
      .map((id, position) => ({ id, position }))
      .filter(({ id, position }) => current.current.categories.find(item => item.id === id)?.position !== position);
    changed.forEach(({ id, position }) => patch('categories', id, { position }));
    await Promise.all(changed.map(({ id, position }) => repository.updateCategory(id, { position })));
  });

  /** Posiciones del tablero libre; x e y nulos devuelven al acomodo automático. */
  const placeCategories = places => save(async () => {
    places.forEach(({ id, x, y }) => patch('categories', id, { x, y }));
    await Promise.all(places.map(({ id, x, y }) => repository.updateCategory(id, { pos_x: x, pos_y: y })));
  });

  const deleteCategory = id => save(async () => {
    const deletedAt = new Date().toISOString();
    await repository.setTabsDeleted(id, deletedAt);
    await repository.updateCategory(id, { deleted_at: deletedAt });
    await reload();
  });

  const addTabs = newTabs => save(() => appendTabs(newTabs));

  const updateTab = (id, { title, url, categoryId }) => save(async () => {
    const changedUrl = current.current.tabs.find(item => item.id === id)?.url !== url;
    await repository.updateTab(id, { title, url, category_id: categoryId, ...(changedUrl && { image_url: null }) });
    patch('tabs', id, { title, url, categoryId, ...(changedUrl && { imageUrl: null }) });
  });

  const moveTab = (id, categoryId) => save(async () => {
    patch('tabs', id, { categoryId });
    await repository.updateTab(id, { category_id: categoryId });
  });

  const deleteTab = id => save(async () => {
    const deletedAt = new Date().toISOString();
    patch('tabs', id, { deletedAt });
    await repository.updateTab(id, { deleted_at: deletedAt });
  });

  const restoreTab = id => save(async () => {
    const tab = current.current.tabs.find(item => item.id === id);
    const origin = current.current.categories.find(item => item.id === tab.categoryId);
    let { categoryId } = tab;
    if (origin.deletedAt) {
      const namesake = activeNow().find(category => category.name === origin.name);
      if (namesake) {
        categoryId = namesake.id;
      } else {
        await repository.updateCategory(origin.id, { deleted_at: null });
        patch('categories', origin.id, { deletedAt: null });
      }
    }
    await repository.updateTab(id, { deleted_at: null, category_id: categoryId });
    patch('tabs', id, { deletedAt: null, categoryId });
  });

  // Las vistas previas son un extra: si fallan no se avisa ni se recarga.
  const fetchPreview = useCallback(async ({ id, url }) => {
    try {
      const imageUrl = await repository.fetchPreview(url);
      if (imageUrl === null || current.current.tabs.find(item => item.id === id)?.url !== url) return;
      commit(state => ({ ...state, tabs: state.tabs.map(tab => (tab.id === id ? { ...tab, imageUrl } : tab)) }));
      await repository.updateTab(id, { image_url: imageUrl });
    } catch {
      // se volverá a intentar en la próxima visita
    }
  }, [commit]);

  /** Una imagen que no carga se oculta solo en pantalla: puede ser falta de red. */
  const hidePreview = useCallback(id => {
    commit(state => ({ ...state, tabs: state.tabs.map(tab => (tab.id === id ? { ...tab, imageUrl: '' } : tab)) }));
  }, [commit]);

  const importPlan = plan => save(async () => {
    const ids = new Map(activeNow().map(category => [category.name, category.id]));
    for (const { name, color } of plan.categories) {
      if (!ids.has(name)) ids.set(name, (await createCategory(name, color)).id);
    }
    const { categories, tabs: stored } = current.current;
    const pending = newTabsOnly(plan.tabs, categories, stored.filter(tab => !tab.deletedAt));
    await appendTabs(pending.map(tab => ({ ...tab, categoryId: ids.get(tab.category) })));
  });

  return {
    status,
    error,
    dismissError: () => setError(''),
    categories: active,
    tabs,
    trash,
    addCategory,
    editCategory,
    reorderCategories,
    placeCategories,
    fetchPreview,
    hidePreview,
    deleteCategory,
    addTabs,
    updateTab,
    moveTab,
    deleteTab,
    restoreTab,
    importPlan,
  };
}
