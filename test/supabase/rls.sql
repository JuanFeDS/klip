-- Aislamiento entre dos usuarios. Todo se revierte: el resultado sale en el mensaje del error final.
do $$
declare
  ana uuid := gen_random_uuid();
  beto uuid := gen_random_uuid();
  categoria_ana uuid;
  visibles integer;
  afectadas integer;
  fallos text := '';
begin
  insert into auth.users (id, email) values (ana, 'ana@prueba.test'), (beto, 'beto@prueba.test');

  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', ana, 'role', 'authenticated')::text, true);
  insert into public.categories (name) values ('Trabajo') returning id into categoria_ana;
  insert into public.klips (category_id, title, url) values (categoria_ana, 'Ejemplo', 'https://ejemplo.test');

  begin
    insert into public.klips (category_id, title, url) values (categoria_ana, 'XSS', 'javascript:alert(1)');
    fallos := fallos || 'aceptó una URL javascript:; ';
  exception when check_violation then null;
  end;

  perform set_config('request.jwt.claims', json_build_object('sub', beto, 'role', 'authenticated')::text, true);
  select count(*) into visibles from public.klips;
  if visibles <> 0 then fallos := fallos || 'B ve pestañas de A; '; end if;
  select count(*) into visibles from public.categories;
  if visibles <> 0 then fallos := fallos || 'B ve categorías de A; '; end if;

  update public.klips set title = 'pisado';
  get diagnostics afectadas = row_count;
  if afectadas <> 0 then fallos := fallos || 'B modifica filas de A; '; end if;
  delete from public.categories;
  get diagnostics afectadas = row_count;
  if afectadas <> 0 then fallos := fallos || 'B borra filas de A; '; end if;

  begin
    insert into public.klips (category_id, title, url) values (categoria_ana, 'Intruso', 'https://ejemplo.test');
    fallos := fallos || 'B escribe en una categoría de A; ';
  exception when foreign_key_violation then null;
  end;

  begin
    insert into public.categories (user_id, name) values (ana, 'Suplantada');
    fallos := fallos || 'B inserta a nombre de A; ';
  exception when insufficient_privilege then null;
  end;

  set local role anon;
  begin
    perform 1 from public.klips;
    fallos := fallos || 'anon puede leer; ';
  exception when insufficient_privilege then null;
  end;

  raise exception 'RESULTADO: %', case when fallos = '' then 'OK' else 'FALLOS: ' || fallos end;
end;
$$;
