import { useState } from 'react';
import Modal from './Modal';
import FormActions from './FormActions';
import { useSubmit } from './useSubmit';

export default function NameModal({ board, boards, onSave, onClose }) {
  const [name, setName] = useState(board?.name ?? '');
  const clean = name.trim();
  const { saving, message, submit } = useSubmit(() => onSave(clean), onClose);
  const taken = boards.some(other => other.id !== board?.id && other.name === clean);

  return (
    <Modal
      title={board ? 'Renombrar tablero' : 'Nuevo tablero'}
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
        <p className="aviso" role="status">{taken ? 'Ya tienes un tablero con ese nombre.' : message}</p>
        <FormActions
          label={board ? 'Guardar' : 'Crear tablero'}
          saving={saving}
          disabled={!clean || taken || clean === board?.name}
          onCancel={onClose}
        />
      </form>
    </Modal>
  );
}
