import { memo } from 'react';
import Icon from './Icon';
import { domainOf, isHttpUrl } from '../utils/urls';
import { fallbackRatio, fallbackStyle } from '../utils/visuals';

export function Sheet({ tab, color, onBroken }) {
  if (tab.imageUrl) {
    return (
      <div className="lamina">
        <img loading="lazy" src={tab.imageUrl} alt="" draggable={false} referrerPolicy="no-referrer" onError={() => onBroken?.(tab.id)} />
      </div>
    );
  }
  return (
    <div className="lamina respaldo" style={{ ...fallbackStyle(tab.url, color), aspectRatio: 1 / fallbackRatio(tab.url) }}>
      <strong>{tab.title}</strong>
    </div>
  );
}

/** El ícono se pide al propio sitio; si no lo tiene, no se muestra nada. */
function Favicon({ url }) {
  if (!isHttpUrl(url)) return null;
  return (
    <img
      key={url}
      className="favicon"
      src={`https://${new URL(url).host}/favicon.ico`}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={event => { event.currentTarget.hidden = true; }}
    />
  );
}

function Pin({ tab, caption, color, boards, lifted, actions }) {
  const domain = domainOf(tab.url);
  return (
    <article className={`pin${lifted ? ' fuera' : ''}`} data-pin={tab.id}>
      <div className="marco">
        <a href={tab.url} target="_blank" rel="noopener noreferrer" draggable={false} title={tab.title}>
          <Sheet tab={tab} color={color} onBroken={actions.broken} />
        </a>
        <div className="gestos">
          <select
            className="mover"
            title="Mover a otro tablero"
            aria-label={`Tablero de ${tab.title}`}
            value={tab.categoryId}
            onChange={event => actions.move(tab.id, event.target.value)}
          >
            {boards.map(board => <option key={board.id} value={board.id}>{board.name}</option>)}
          </select>
          <button className="redonda editar" title="Editar" aria-label="Editar" onClick={() => actions.edit(tab)}>
            <Icon name="edit" />
          </button>
          <button className="redonda borrar" title="Eliminar" aria-label="Eliminar" onClick={() => actions.remove(tab)}>
            <Icon name="trash" />
          </button>
          <a className="visitar" href={tab.url} target="_blank" rel="noopener noreferrer" draggable={false}>
            <Icon name="visit" /><span>{domain}</span>
          </a>
          <button className="copiar" title="Copiar enlace" aria-label="Copiar enlace" onClick={() => actions.copy(tab.url)}>
            <Icon name="link" />
          </button>
        </div>
      </div>
      <div className="pie">
        {tab.imageUrl && <b>{tab.title}</b>}
        <span>
          <Favicon url={tab.url} />
          {caption ? `${domain} · ${caption}` : domain}
        </span>
      </div>
    </article>
  );
}

export default memo(Pin);
