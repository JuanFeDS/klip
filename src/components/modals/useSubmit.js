import { useState } from 'react';

/** Envío de un formulario: si el guardado falla, el diálogo sigue abierto para no perder lo escrito. */
export function useSubmit(action, onClose) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async (event, problem) => {
    event.preventDefault();
    if (problem) {
      setMessage(problem);
      return;
    }
    setSaving(true);
    const saved = await action();
    setSaving(false);
    if (saved) onClose();
    else setMessage('No se pudo guardar. Revisa la conexión y vuelve a intentarlo.');
  };

  return { saving, message, submit };
}
