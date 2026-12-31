import Modal from './Modal';
import FormActions from './FormActions';
import { useSubmit } from './useSubmit';
import { count } from '../../utils/visuals';

export default function ConfirmDeleteModal({ board, total, onDelete, onClose }) {
  const { saving, message, submit } = useSubmit(onDelete, onClose);
  const detail = total
    ? `${count(total, 'pestaña irá', 'pestañas irán')} a la papelera. Puedes restaurar${total === 1 ? 'la' : 'las'} cuando quieras.`
    : 'El tablero está vacío.';

  return (
    <Modal title={`¿Eliminar "${board.name}"?`} subtitle={detail} onClose={onClose}>
      <form onSubmit={submit}>
        <p className="aviso" role="status">{message}</p>
        <FormActions label="Eliminar tablero" saving={saving} danger onCancel={onClose} />
      </form>
    </Modal>
  );
}
