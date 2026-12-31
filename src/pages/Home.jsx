import Library from './Library';
import { useTabs } from '../hooks/useTabs';

export default function Home(props) {
  const library = useTabs();

  if (library.status === 'loading') return <div className="centro"><p>Cargando tus pestañas…</p></div>;
  if (library.status === 'failed') {
    return (
      <div className="centro">
        <p role="alert">{library.error}</p>
        <button className="accion fuerte" onClick={() => window.location.reload()}>Reintentar</button>
      </div>
    );
  }
  return <Library library={library} {...props} />;
}
