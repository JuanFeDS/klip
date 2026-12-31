import { useState } from 'react';
import Modal from './Modal';
import FormActions from './FormActions';
import BoardPicker from '../BoardPicker';
import { useSubmit } from './useSubmit';
import { isHttpUrl, normalizeUrl, titleFromUrl } from '../../utils/urls';

export default function TabModal({ initial, categories, tabs, onSave, onClose }) {
  const [form, setForm] = useState(initial);
  const url = normalizeUrl(form.url);
  const title = form.title.trim() || (isHttpUrl(url) ? titleFromUrl(url) : '');
  const { saving, message, submit } = useSubmit(() => onSave({ ...form, url, title }), onClose);

  const field = name => ({
    value: form[name],
    onChange: event => setForm({ ...form, [name]: event.target.value }),
  });

  return (
    <Modal title={initial.id ? 'Editar pestaña' : 'Nueva pestaña'} onClose={onClose}>
      <form
        noValidate
        onSubmit={event => submit(event, isHttpUrl(url) ? '' : 'Esa dirección no es válida. Debe ser http o https.')}
      >
        <label>
          Dirección
          <input type="url" maxLength={2048} placeholder="https://…" {...field('url')} data-foco />
        </label>
        <label>
          Título
          <input type="text" maxLength={300} placeholder="Si lo dejas vacío, sale de la dirección" {...field('title')} />
        </label>
        <BoardPicker boards={categories} tabs={tabs} value={form.categoryId} onChange={categoryId => setForm({ ...form, categoryId })} />
        <p className="aviso" role="status">{message}</p>
        <FormActions label="Guardar" saving={saving} disabled={!form.url.trim()} onCancel={onClose} />
      </form>
    </Modal>
  );
}
