import { fallbackStyle } from '../utils/visuals';

// Portadas de ejemplo para la entrada: título, dominio, alto relativo y foto de picsum.photos.
const COLUMNS = [
  [['Callejones de la ciudad vieja', 'lonelyplanet.com', 1.35, 322], ['Pan de masa madre', 'elcomidista.com', 0.9, 835], ['La ruta de los faros', 'atlasobscura.com', 1.15], ['Discos para madrugar', 'bandcamp.com', 0.8, 39]],
  [['Cómo dormir mejor', 'sleepfoundation.org', 0.85, 798], ['Sillas que duran', 'dezeen.com', 1.4, 625], ['Vuelos en febrero', 'avianca.com', 0.95, 364], ['SQL sin miedo', 'mode.com', 1.2]],
  [['Documentales del mar', 'rtve.es', 1.2, 881], ['Calas a las que se llega a pie', 'alltrails.com', 0.85, 871], ['Huerta en el balcón', 'verdecora.es', 1.35], ['Ensayos para el domingo', 'aeon.co', 0.9, 24]],
  [['Tipografías con carácter', 'fontsinuse.com', 0.95, 526], ['Ramen de domingo', 'seriouseats.com', 1.3], ['Cielos sin contaminación', 'darksky.org', 0.85, 974], ['Correr sin afán', 'runnersworld.com', 1.15, 103]],
  [['Casas blancas frente al mar', 'airbnb.com', 1.1, 49], ['Ahorrar sin sufrir', 'nerdwallet.com', 0.8], ['Cine de los setenta', 'mubi.com', 1.4, 274], ['Nudos útiles', 'animatedknots.com', 0.9]],
  [['Mercados que visitar', 'timeout.com', 0.9, 1080], ['Leer más despacio', 'longreads.com', 1.25], ['Plantas de poca luz', 'gardenia.net', 1, 305], ['Mapas antiguos', 'davidrumsey.com', 1.2, 442]],
];

function Card({ title, domain, ratio, photo }) {
  return (
    <div className="lamina respaldo" style={{ ...fallbackStyle(`${domain}/${title}`), aspectRatio: 1 / ratio }}>
      {photo && (
        // Si la foto no carga, queda el degradado de debajo.
        <img
          src={`https://picsum.photos/id/${photo}/360/${Math.round(360 * ratio)}`}
          alt=""
          referrerPolicy="no-referrer"
          onError={event => { event.currentTarget.hidden = true; }}
        />
      )}
      <strong>{title}</strong>
      <small>{domain}</small>
    </div>
  );
}

/** Mosaico decorativo en movimiento; cada columna se repite para que el bucle no salte. */
export default function Wall() {
  return (
    <div className="muro" aria-hidden="true">
      {COLUMNS.map((cards, index) => (
        <div className="tira" key={index}>
          <div style={{ animationDuration: `${70 + (index % 3) * 18}s` }}>
            {[...cards, ...cards].map(([title, domain, ratio, photo], position) => (
              <Card key={position} title={title} domain={domain} ratio={ratio} photo={photo} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
