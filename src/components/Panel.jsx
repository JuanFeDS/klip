import { useRef } from 'react';
import Icon from './Icon';
import Pin from './Pin';
import { useSize } from '../hooks/useSize';
import { fallbackRatio, count } from '../utils/visuals';

/** Reparte las pestañas en columnas, siempre en la más corta. */
function masonry(entries, columns, width) {
  const piles = Array.from({ length: columns }, () => ({ height: 0, entries: [] }));
  for (const entry of entries) {
    const shortest = piles.reduce((best, pile) => (pile.height < best.height - 1 ? pile : best));
    const ratio = entry.tab.imageUrl ? 0.6 : fallbackRatio(entry.tab.url);
    shortest.height += (ratio * width) / columns + (entry.tab.imageUrl ? 66 : 40);
    shortest.entries.push(entry);
  }
  return piles;
}

export default function Panel({ title, board, entries, boards, narrow, lifted, actions, onClose, onPaste, onRename, onDelete }) {
  const scroller = useRef(null);
  const { width } = useSize(scroller);
  const usable = Math.max(0, width - 24);
  const columns = Math.max(2, Math.round(usable / (narrow ? 175 : 208)));
  const total = count(entries.length, board ? 'pestaña' : 'resultado', board ? 'pestañas' : 'resultados');

  return (
    <section className="panel">
      <header>
        <div>
          <h1>{title}</h1>
          <p>{board ? total : `${total} en todos los tableros`}</p>
        </div>
        {board && (
          <>
            {entries.length > 0 && (
              <button className="redondo" title="Abrir todas en pestañas nuevas" aria-label="Abrir todas en pestañas nuevas" onClick={() => actions.openAll(entries.map(entry => entry.tab.url))}><Icon name="openAll" /></button>
            )}
            <button className="redondo" title="Editar nombre y color" aria-label="Editar nombre y color" onClick={onRename}><Icon name="edit" /></button>
            <button className="redondo" title="Eliminar tablero" aria-label="Eliminar tablero" onClick={onDelete}><Icon name="trash" /></button>
            <button className="redondo" title="Pegar URLs en este tablero" aria-label="Pegar URLs en este tablero" onClick={onPaste}><Icon name="plus" /></button>
          </>
        )}
        <button className="redondo" title="Cerrar" aria-label="Cerrar" onClick={onClose}><Icon name="close" /></button>
      </header>
      <div className="pines" ref={scroller}>
        {entries.length === 0 && (
          <p className="nada">
            {board ? 'Este tablero está vacío. Arrastra pestañas aquí o pega sus URLs.' : 'Ninguna pestaña coincide. Prueba con otra palabra o con el dominio.'}
          </p>
        )}
        {entries.length > 0 && (
          <div className="mosaico">
            {masonry(entries, columns, usable).map((pile, index) => (
              <div className="columna" key={index}>
                {pile.entries.map(({ tab, caption, color }) => (
                  <Pin key={tab.id} tab={tab} caption={caption} color={color} boards={boards} lifted={lifted === tab.id} actions={actions} />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
