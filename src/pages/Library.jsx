import { useState, useRef, useMemo, useEffect } from 'react';
import Toolbar from '../components/Toolbar';
import Boards from '../components/Boards';
import Panel from '../components/Panel';
import { Sheet } from '../components/Pin';
import TabModal from '../components/modals/TabModal';
import PasteUrlsModal from '../components/modals/PasteUrlsModal';
import TrashModal from '../components/modals/TrashModal';
import NameModal from '../components/modals/NameModal';
import ConfirmDeleteModal from '../components/modals/ConfirmDeleteModal';
import { useBoardLayout } from '../hooks/useBoardLayout';
import { useSize } from '../hooks/useSize';
import { usePreviews } from '../hooks/usePreviews';
import { planFromJson, planFromStorage } from '../utils/importUtils';
import { exportToCSV, exportToJSON } from '../utils/exportUtils';
import { plain } from '../utils/visuals';
import { count } from '../utils/visuals';

const trashNotice = total => (total
  ? `${count(total, 'pestaña irá', 'pestañas irán')} a la papelera. Puedes restaurar${total === 1 ? 'la' : 'las'} cuando quieras.`
  : 'El tablero está vacío.');

export default function Library({ library, user, onSignOut, onTheme }) {
  const { categories, tabs } = library;
  const [view, setView] = useState(() => (localStorage.getItem('klip-view') === 'free' ? 'free' : 'grid'));
  const [openId, setOpenId] = useState(null);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const body = useRef(null);
  const fileInput = useRef(null);
  const size = useSize(body);

  const migratedKey = `klip-migrated-${user.id}`;
  const [localPlan, setLocalPlan] = useState(() => (
    localStorage.getItem(migratedKey) ? null : planFromStorage(localStorage)
  ));

  usePreviews(tabs, library.fetchPreview);

  useEffect(() => {
    const timer = notice && setTimeout(() => setNotice(''), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  const newest = useMemo(
    () => [...tabs].sort((left, right) => String(right.createdAt).localeCompare(String(left.createdAt))),
    [tabs],
  );
  const search = plain(query.trim());
  const found = search ? newest.filter(tab => plain(`${tab.title} ${tab.url}`).includes(search)) : null;
  const open = categories.find(category => category.id === openId);
  const panelOpen = Boolean(open || found);
  const tabsOf = id => newest.filter(tab => tab.categoryId === id);
  const colorOf = id => categories.find(category => category.id === id)?.color;

  const layout = useBoardLayout({
    categories,
    view,
    size,
    panelOpen,
    onReorder: library.reorderCategories,
    onPlace: library.placeCategories,
    onDropTab: (id, categoryId) => {
      if (tabs.find(tab => tab.id === id)?.categoryId !== categoryId) library.moveTab(id, categoryId);
    },
  });

  // Acciones estables: así las tarjetas no se repintan en cada movimiento del puntero.
  const latest = useRef(library);
  latest.current = library;
  const actions = useMemo(() => ({
    move: (id, categoryId) => latest.current.moveTab(id, categoryId),
    edit: tab => setModal({ type: 'tab', initial: tab }),
    remove: tab => setModal({ type: 'delete-tab', tab }),
    broken: id => latest.current.hidePreview(id),
    openAll: urls => {
      // Sin "noopener" window.open devuelve la pestaña y se puede saber si el navegador la bloqueó.
      const blocked = urls.filter(url => {
        const opened = window.open(url, '_blank');
        if (opened) opened.opener = null;
        return !opened;
      }).length;
      if (blocked) setNotice(`El navegador bloqueó ${count(blocked, 'pestaña', 'pestañas')}. Permite las ventanas emergentes de este sitio y vuelve a intentarlo.`);
    },
    copy: url => navigator.clipboard.writeText(url)
      .then(() => setNotice('Enlace copiado'), () => setNotice('El navegador no dejó copiar el enlace')),
  }), []);

  const addCategory = () => setModal({ type: 'name' });

  const paste = categoryId => {
    if (categories.length) setModal({ type: 'paste', categoryId });
    else addCategory();
  };

  const newTab = () => {
    if (!categories.length) return addCategory();
    return setModal({ type: 'tab', initial: { title: '', url: '', categoryId: open?.id ?? categories[0].id } });
  };

  const runImport = async plan => {
    const saved = await library.importPlan(plan);
    if (saved) {
      const skipped = plan.skipped ? ` Se descartaron ${plan.skipped} con direcciones no válidas.` : '';
      setNotice(`Importación terminada.${skipped}`);
    }
    return saved;
  };

  const importFile = async event => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    try {
      await runImport(planFromJson(await file.text()));
    } catch (failure) {
      setNotice(failure.message);
    }
  };

  const migrate = async () => {
    if (await runImport(localPlan)) {
      localStorage.setItem(migratedKey, new Date().toISOString());
      setLocalPlan(null);
    }
  };

  const arrange = () => library.placeCategories(categories.map(({ id }) => ({ id, x: null, y: null })));

  const exportAs = kind => {
    const names = categories.map(category => category.name);
    const named = tabs.map(tab => ({ ...tab, category: categories.find(item => item.id === tab.categoryId)?.name }));
    if (kind === 'csv') exportToCSV(named, names);
    else exportToJSON(named, names, undefined, Object.fromEntries(categories.filter(item => item.color).map(item => [item.name, item.color])));
  };

  const changeView = next => {
    localStorage.setItem('klip-view', next);
    setView(next);
    setOpenId(next === 'free' ? null : openId);
  };

  const close = () => {
    if (query) setQuery('');
    else setOpenId(null);
  };

  const carried = layout.drag?.type === 'pin' && tabs.find(tab => tab.id === layout.drag.id);
  const target = categories.find(category => category.id === layout.drag?.over);

  return (
    <div className="app">
      <Toolbar
        view={view}
        onView={changeView}
        query={query}
        onQuery={setQuery}
        onArrange={arrange}
        onTheme={onTheme}
        email={user.email}
        createMenu={[{
          items: [
            ['Pegar URLs', () => paste(open?.id)],
            ['Nueva pestaña', newTab],
            ['Nuevo tablero', addCategory],
          ],
        }]}
        accountMenu={[
          {
            title: 'Tus datos',
            items: [
              ['Importar archivo', () => fileInput.current.click()],
              ['Exportar JSON', () => exportAs('json')],
              ['Exportar CSV', () => exportAs('csv')],
              [`Papelera (${library.trash.length})`, () => setModal({ type: 'trash' })],
            ],
          },
          { items: [['Cerrar sesión', onSignOut]] },
        ]}
      />
      <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={importFile} />

      <main
        ref={body}
        className={`cuerpo ${view === 'free' ? 'libre' : 'rejilla'}${panelOpen ? ' abierto' : ''}${size.width ? ' listo' : ''}`}
        style={{ '--ancho-tableros': `${layout.zoneWidth}px` }}
      >
        {categories.length === 0 ? (
          <div className="centro tableros">
            <p>Aún no tienes tableros.</p>
            <button className="accion fuerte" onClick={addCategory}>Crear el primero</button>
          </div>
        ) : size.width > 0 && (
          <Boards
            boards={layout.boards}
            boxes={layout.boxes}
            tabsOf={tabsOf}
            openId={open?.id}
            matching={found && new Set(found.map(tab => tab.categoryId))}
            drag={layout.drag}
            front={layout.front}
            zoneRef={layout.zoneRef}
            canvasWidth={layout.canvasWidth}
            onOpen={id => { setQuery(''); setOpenId(id); }}
            onAdd={paste}
            onBroken={library.hidePreview}
          />
        )}
        {panelOpen && (
          <Panel
            title={found ? `«${query.trim()}»` : open.name}
            board={found ? null : open}
            entries={(found ?? tabsOf(open.id)).map(tab => ({
              tab,
              caption: found ? categories.find(item => item.id === tab.categoryId)?.name : undefined,
              color: colorOf(tab.categoryId),
            }))}
            boards={categories}
            narrow={layout.narrow}
            lifted={carried?.id}
            actions={actions}
            onClose={close}
            onPaste={() => paste(open.id)}
            onRename={() => setModal({ type: 'name', board: open })}
            onDelete={() => setModal({ type: 'delete', board: open })}
          />
        )}
      </main>

      {carried && (
        <div className="fantasma" style={{ transform: `translate(${layout.drag.px - 40}px, ${layout.drag.py - 40}px)` }}>
          <Sheet tab={carried} color={colorOf(carried.categoryId)} />
          <p>{target?.name}</p>
        </div>
      )}

      <div className="avisos">
        {library.error && (
          <div role="alert">
            <span>{library.error}</span>
            <button onClick={library.dismissError}>Cerrar</button>
          </div>
        )}
        {notice && (
          <div role="status">
            <span>{notice}</span>
            <button onClick={() => setNotice('')}>Cerrar</button>
          </div>
        )}
        {localPlan && (
          <div>
            <span>Pestañas de este navegador sin subir a tu cuenta: {localPlan.tabs.length}.</span>
            <button onClick={migrate}>Importar</button>
            <button onClick={() => setLocalPlan(null)}>Ahora no</button>
          </div>
        )}
      </div>

      {modal?.type === 'tab' && (
        <TabModal
          initial={modal.initial}
          categories={categories}
          tabs={tabs}
          onClose={() => setModal(null)}
          onSave={form => (form.id ? library.updateTab(form.id, form) : library.addTabs([form]))}
        />
      )}
      {modal?.type === 'name' && (
        <NameModal
          board={modal.board}
          boards={categories}
          onSave={(name, color) => (modal.board ? library.editCategory(modal.board.id, name, color) : library.addCategory(name, color))}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'delete' && (
        <ConfirmDeleteModal
          title={`¿Eliminar "${modal.board.name}"?`}
          detail={trashNotice(tabsOf(modal.board.id).length)}
          label="Eliminar tablero"
          onDelete={() => library.deleteCategory(modal.board.id)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'delete-tab' && (
        <ConfirmDeleteModal
          title="¿Eliminar esta pestaña?"
          detail={`"${modal.tab.title}" irá a la papelera. Puedes restaurarla cuando quieras.`}
          label="Eliminar"
          onDelete={() => library.deleteTab(modal.tab.id)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'paste' && (
        <PasteUrlsModal categories={categories} tabs={tabs} initialCategoryId={modal.categoryId} onSave={library.addTabs} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'trash' && (
        <TrashModal tabs={library.trash} onRestore={library.restoreTab} onClose={() => setModal(null)} />
      )}
    </div>
  );
}
