-- Copia semanal de tableros y pestañas en un esquema que la API no expone.
-- Protege de borrados y errores; no de perder el proyecto.
create extension if not exists pg_cron with schema pg_catalog;

create schema private;
revoke all on schema private from public, anon, authenticated;

-- Sin claves hacia tableros ni pestañas: las copias deben sobrevivir a su borrado.
-- Sí se van con la cuenta.
create table private.backups (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  categories jsonb not null,
  klips jsonb not null
);
create index backups_user_idx on private.backups (user_id, id desc);

-- Se conservan las últimas 8 por usuario (no por antigüedad: tras una pausa larga se perderían todas).
create function private.backup_all() returns integer
language plpgsql set search_path = '' as $$
declare
  total integer;
begin
  insert into private.backups (user_id, categories, klips)
  select c.user_id,
         jsonb_agg(to_jsonb(c)),
         coalesce((select jsonb_agg(to_jsonb(k)) from public.klips k where k.user_id = c.user_id), '[]')
  from public.categories c
  group by c.user_id;
  get diagnostics total = row_count;

  delete from private.backups where id in (
    select id from (
      select id, row_number() over (partition by user_id order by id desc) as orden from private.backups
    ) numeradas
    where orden > 8
  );
  return total;
end;
$$;

-- Devuelve lo que falte de una copia; no pisa ni duplica lo que ya existe.
create function private.restore_backup(backup_id bigint) returns table (tableros integer, pestanas integer)
language plpgsql set search_path = '' as $$
declare
  copia private.backups;
begin
  select * into strict copia from private.backups where id = backup_id;

  insert into public.categories
  select (jsonb_populate_record(c, case
           when c.deleted_at is null and exists (
             select 1 from public.categories v
             where v.user_id = c.user_id and v.name = c.name and v.deleted_at is null)
           then jsonb_build_object('name', left(c.name, 52) || ' (copia)')
           else '{}'::jsonb end)).*
  from jsonb_populate_recordset(null::public.categories, copia.categories) c
  where not exists (select 1 from public.categories v where v.id = c.id);
  get diagnostics tableros = row_count;

  insert into public.klips
  select k.* from jsonb_populate_recordset(null::public.klips, copia.klips) k
  where not exists (select 1 from public.klips v where v.id = k.id);
  get diagnostics pestanas = row_count;

  return next;
end;
$$;

revoke all on all functions in schema private from public, anon, authenticated;

-- Domingos 09:00 UTC (04:00 en Bogotá).
select cron.schedule('klip-copia-semanal', '0 9 * * 0', 'select private.backup_all()');
