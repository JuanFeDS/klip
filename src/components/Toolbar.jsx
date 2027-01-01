import Icon from './Icon';
import Menu from './Menu';

export default function Toolbar({ view, onView, query, onQuery, onArrange, onTheme, createMenu, accountMenu, email }) {
  return (
    <div className="barra">
      <span className="nombre">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />
        Klip
      </span>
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
      <div className="empuje">
        <Menu
          label="Nuevo"
          buttonClass="accion fuerte nuevo"
          button={<><Icon name="plus" /><span>Nuevo</span></>}
          sections={createMenu}
        />
      </div>
      <button className="redondo" title="Cambiar entre claro y oscuro" aria-label="Cambiar entre claro y oscuro" onClick={onTheme}>
        <Icon name="theme" />
      </button>
      <Menu
        label="Tu cuenta"
        buttonClass="redondo inicial"
        button={email[0].toUpperCase()}
        header={email}
        sections={accountMenu}
      />
    </div>
  );
}
