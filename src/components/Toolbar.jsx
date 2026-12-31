import { useState } from 'react';
import Icon from './Icon';

export default function Toolbar({ view, onView, query, onQuery, onArrange, onPaste, onTheme, menu, email }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="barra">
      <span className="nombre">Klip</span>
      <div className="vistas" role="group" aria-label="Vista">
        <button aria-pressed={view === 'grid'} onClick={() => onView('grid')}>Cuadrícula</button>
        <button aria-pressed={view === 'free'} onClick={() => onView('free')}>Libre</button>
      </div>
      <label className="buscador">
        <Icon name="search" />
        <input
          type="search"
          value={query}
          onChange={event => onQuery(event.target.value)}
          placeholder="Busca en tus pestañas"
          aria-label="Buscar por título o dominio"
          autoComplete="off"
        />
      </label>
      {view === 'free' && (
        <button className="redondo largo" title="Volver a acomodar los tableros" aria-label="Volver a acomodar los tableros" onClick={onArrange}>
          <Icon name="arrange" />
        </button>
      )}
      <button className="accion fuerte empuje" onClick={onPaste}>Pegar<span className="largo"> URLs</span></button>
      <button className="redondo" title="Cambiar entre claro y oscuro" aria-label="Cambiar entre claro y oscuro" onClick={onTheme}>
        <Icon name="theme" />
      </button>
      <div
        className="menu"
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
        onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}
      >
        <button className="redondo" aria-label="Más opciones" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name="more" />
        </button>
        {open && (
          <div>
            {menu.map(([label, action]) => (
              <button key={label} onClick={() => { setOpen(false); action(); }}>{label}</button>
            ))}
            <p>{email}</p>
          </div>
        )}
      </div>
    </div>
  );
}
