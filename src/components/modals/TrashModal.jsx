import Modal from './Modal';
import { domainOf } from '../../utils/urls';
import { fallbackStyle } from '../../utils/visuals';

export default function TrashModal({ tabs, onRestore, onClose }) {
  return (
    <Modal title="Papelera" subtitle="Restaura lo que borraste." onClose={onClose}>
      {tabs.length === 0 && <p className="aviso">La papelera está vacía.</p>}
      <ul className="papelera">
        {tabs.map(tab => (
          <li key={tab.id}>
            {tab.imageUrl
              ? <img src={tab.imageUrl} alt="" referrerPolicy="no-referrer" />
              : <i className="respaldo" style={fallbackStyle(tab.url)} />}
            <span>
              <b>{tab.title}</b>
              <small>{domainOf(tab.url)}</small>
            </span>
            <button className="accion" onClick={() => onRestore(tab.id)}>Restaurar</button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
