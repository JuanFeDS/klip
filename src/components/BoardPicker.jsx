import { useEffect, useRef } from 'react';
import { fallbackStyle } from '../utils/visuals';

/** Elegir tablero con fichas visibles en lugar de una lista desplegable. */
export default function BoardPicker({ boards, tabs, value, onChange }) {
  const list = useRef(null);
  // El tablero elegido debe verse al abrir, aunque haya muchos.
  useEffect(() => {
    list.current.querySelector(':checked')?.parentElement.scrollIntoView({ block: 'nearest' });
  }, []);

  return (
    <fieldset className="fichas">
      <legend>Tablero</legend>
      <div ref={list}>
        {boards.map(board => {
          const image = tabs.find(tab => tab.categoryId === board.id && tab.imageUrl)?.imageUrl;
          return (
            <label key={board.id}>
              <input type="radio" name="tablero" checked={value === board.id} onChange={() => onChange(board.id)} />
              {image
                ? <img src={image} alt="" referrerPolicy="no-referrer" />
                : <span className="respaldo" style={fallbackStyle(board.name, board.color)} />}
              {board.name}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
