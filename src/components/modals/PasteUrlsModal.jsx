import { useState } from 'react';
import Modal from './Modal';
import FormActions from './FormActions';
import BoardPicker from '../BoardPicker';
import { useSubmit } from './useSubmit';
import { parseUrlList, titleFromUrl } from '../../utils/urls';
import { count } from '../../utils/visuals';

export default function PasteUrlsModal({ categories, tabs, initialCategoryId, onSave, onClose }) {
  const [text, setText] = useState('');
  const [categoryId, setCategoryId] = useState(initialCategoryId ?? categories[0].id);
  const { urls, rejected } = parseUrlList(text);
  const { saving, message, submit } = useSubmit(
    () => onSave(urls.map(url => ({ url, title: titleFromUrl(url), categoryId }))),
    onClose,
  );

  return (
    <Modal title="Pegar URLs" subtitle="Una dirección por línea." onClose={onClose}>
      <form onSubmit={event => submit(event)}>
        <textarea
          aria-label="Direcciones"
          value={text}
          onChange={event => setText(event.target.value)}
          spellCheck={false}
          placeholder="https://…"
          data-foco
        />
        <BoardPicker boards={categories} tabs={tabs} value={categoryId} onChange={setCategoryId} />
        <p className="aviso" role="status">
          {message || (rejected.length > 0 && `No se guardarán: ${rejected.join(', ')}`)}
        </p>
        <FormActions
          label={urls.length ? `Guardar ${count(urls.length, 'pestaña', 'pestañas')}` : 'Guardar'}
          saving={saving}
          disabled={!urls.length}
          onCancel={onClose}
        />
      </form>
    </Modal>
  );
}
