-- null: aún sin buscar · '': la página no tiene imagen.
alter table public.klips add column image_url text
  check (image_url = '' or (image_url ~* '^https://' and char_length(image_url) <= 2048));
