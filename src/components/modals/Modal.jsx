import { useEffect, useRef } from 'react';
import Icon from '../Icon';

export default function Modal({ title, subtitle, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    // showModal enfoca "Cerrar"; se pasa al campo principal o al botón más seguro.
    element.querySelector('[data-foco]')?.focus();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} aria-label={title} onCancel={event => { event.preventDefault(); onClose(); }}>
      <header className="titulo">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <button type="button" className="redondo" aria-label="Cerrar" onClick={onClose}><Icon name="close" /></button>
      </header>
      {children}
    </dialog>
  );
}
