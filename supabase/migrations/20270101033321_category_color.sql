-- null: color automático (según la URL de cada pestaña).
alter table public.categories add column color text
  check (color in ('atardecer', 'laguna', 'durazno', 'bosque', 'orquidea', 'oceano', 'miel'));
