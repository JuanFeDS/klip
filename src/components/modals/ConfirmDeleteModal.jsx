import Modal from './Modal';
import FormActions from './FormActions';
import { useSubmit } from './useSubmit';

export default function ConfirmDeleteModal({ title, detail, label, onDelete, onClose }) {
  const { saving, message, submit } = useSubmit(onDelete, onClose);

  return (
    <Modal title={title} subtitle={detail} onClose={onClose}>
      <form onSubmit={submit}>
        <p className="aviso" role="status">{message}</p>
        <FormActions label={label} saving={saving} danger onCancel={onClose} />
      </form>
    </Modal>
  );
}
