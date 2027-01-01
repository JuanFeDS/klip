import { useState } from 'react';
import Modal from './Modal';
import FormActions from './FormActions';
import { useSubmit } from './useSubmit';
import { PALETTES, fallbackStyle } from '../../utils/visuals';

export default function NameModal({ board, boards, onSave, onClose }) {
  const [name, setName] = useState(board?.name ?? '');
  const [color, setColor] = useState(board?.color ?? null);
  const clean = name.trim();
  const unchanged = clean === board?.name && color === (board?.color ?? null);
  const { saving, message, submit } = useSubmit(() => onSave(clean, color), onClose);
  const taken = boards.some(other => other.id !== board?.id && other.name === clean);

  return (
    <Modal
      title={board ? 'Editar tablero' : 'Nuevo tablero'}
      subtitle={board ? undefined : 'Un tablero junta pestañas sobre un mismo tema.'}
      onClose={onClose}
    >
      <form onSubmit={event => submit(event)}>
        <input
          className="grande"
          aria-label="Nombre del tablero"
          placeholder="Viajes, Recetas, Por leer…"
          value={name}
          maxLength={60}
          onChange={event => setName(event.target.value)}
          data-foco
        />
        <fieldset className="colores">
          <legend>Color de las portadas sin imagen</legend>
          {[{ key: null, name: 'Automático' }, ...PALETTES].map(palette => (
            <label key={palette.name} title={palette.name}>
              <input type="radio" name="color" aria-label={palette.name} checked={color === palette.key} onChange={() => setColor(palette.key)} />
              {palette.key
                ? <span style={fallbackStyle(palette.name, palette.key)} />
                : <span className="automatico">Auto</span>}
            </label>
          ))}
        </fieldset>
        <p className="aviso" role="status">{taken ? 'Ya tienes un tablero con ese nombre.' : message}</p>
        <FormActions
          label={board ? 'Guardar' : 'Crear tablero'}
          saving={saving}
          disabled={!clean || taken || unchanged}
          onCancel={onClose}
        />
      </form>
    </Modal>
  );
}
