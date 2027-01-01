import { fallbackStyle } from '../utils/visuals';
import { domainOf } from '../utils/urls';

function Piece({ tab, color, onBroken }) {
  if (tab.imageUrl) {
    return <img loading="lazy" src={tab.imageUrl} alt="" draggable={false} referrerPolicy="no-referrer" onError={() => onBroken(tab.id)} />;
  }
  return (
    <span className="respaldo" style={fallbackStyle(tab.url, color)}>
      <i>{domainOf(tab.url)[0].toUpperCase()}</i>
    </span>
  );
}

export default function Cover({ tabs, color, onBroken }) {
  const pieces = [...tabs.filter(tab => tab.imageUrl), ...tabs.filter(tab => !tab.imageUrl)].slice(0, 3);
  return (
    <span className="collage" data-piezas={pieces.length}>
      {pieces.length
        ? pieces.map(tab => <Piece key={tab.id} tab={tab} color={color} onBroken={onBroken} />)
        : <span className="vacio">Arrastra pestañas aquí</span>}
    </span>
  );
}
