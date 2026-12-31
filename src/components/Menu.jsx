import { useState } from 'react';

/** Botón con un desplegable de acciones agrupadas. */
export default function Menu({ label, buttonClass, button, header, sections }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="menu"
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}
    >
      <button className={buttonClass} aria-label={label} title={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        {button}
      </button>
      {open && (
        <div>
          {header && <p>{header}</p>}
          {sections.map(({ title, items }) => (
            <section key={title ?? items[0][0]}>
              {title && <h3>{title}</h3>}
              {items.map(([text, action]) => (
                <button key={text} onClick={() => { setOpen(false); action(); }}>{text}</button>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
