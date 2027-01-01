-- Copia y restauración. Todo se revierte: el resultado sale en el mensaje del error final.
do $$
declare
  ana uuid := gen_random_uuid();
  tablero uuid;
  copia bigint;
  antes jsonb;
  despues jsonb;
  fallos text := '';
begin
  insert into auth.users (id, email) values (ana, 'ana@prueba.test');
  insert into public.categories (user_id, name, pos_x, pos_y) values (ana, 'Trabajo', 10, 20) returning id into tablero;
  insert into public.klips (user_id, category_id, title, url, image_url)
  values (ana, tablero, 'Uno', 'https://ejemplo.test/1', ''),
         (ana, tablero, 'Dos', 'https://ejemplo.test/2', null);

  perform private.backup_all();
  select id into copia from private.backups where user_id = ana;
  select jsonb_agg(to_jsonb(k) order by k.id) into antes from public.klips k where user_id = ana;

  delete from public.categories where user_id = ana;
  perform private.restore_backup(copia);
  select jsonb_agg(to_jsonb(k) order by k.id) into despues from public.klips k where user_id = ana;
  if antes is distinct from despues then fallos := fallos || 'la restauración no es idéntica; '; end if;

  perform private.restore_backup(copia);
  if (select count(*) from public.klips where user_id = ana) <> 2 then fallos := fallos || 'restaurar dos veces duplica; '; end if;

  delete from public.categories where user_id = ana;
  insert into public.categories (user_id, name) values (ana, 'Trabajo');
  perform private.restore_backup(copia);
  if not exists (select 1 from public.categories where user_id = ana and name = 'Trabajo (copia)') then
    fallos := fallos || 'no convive con un tablero del mismo nombre; ';
  end if;

  for i in 1..10 loop perform private.backup_all(); end loop;
  if (select count(*) from private.backups where user_id = ana) <> 8 then fallos := fallos || 'no conserva 8; '; end if;

  if has_schema_privilege('authenticated', 'private', 'usage') or has_schema_privilege('anon', 'private', 'usage') then
    fallos := fallos || 'la API alcanza las copias; ';
  end if;

  delete from auth.users where id = ana;
  if exists (select 1 from private.backups where user_id = ana) then fallos := fallos || 'las copias sobreviven a la cuenta; '; end if;

  raise exception 'RESULTADO: %', case when fallos = '' then 'OK' else 'FALLOS: ' || fallos end;
end;
$$;
