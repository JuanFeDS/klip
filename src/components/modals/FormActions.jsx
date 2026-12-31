export default function FormActions({ label, saving, disabled, danger, onCancel }) {
  return (
    <div className="botones">
      <button type="button" className="accion" onClick={onCancel} data-foco={danger ? true : undefined}>Cancelar</button>
      <button type="submit" className={`accion fuerte${danger ? ' peligro' : ''}`} disabled={saving || disabled}>
        {saving ? 'Un momento…' : label}
      </button>
    </div>
  );
}
