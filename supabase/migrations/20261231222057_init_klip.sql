create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  position integer not null default 0,
  pos_x integer,
  pos_y integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, user_id)
);

create unique index categories_user_name_key on public.categories (user_id, name) where deleted_at is null;
create index categories_user_idx on public.categories (user_id);

create table public.klips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id uuid not null,
  title text not null check (char_length(btrim(title)) between 1 and 300),
  url text not null check (url ~* '^https?://' and char_length(url) <= 2048),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (category_id, user_id) references public.categories (id, user_id) on delete cascade
);

create index klips_category_idx on public.klips (category_id, user_id);
create index klips_user_idx on public.klips (user_id);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();
create trigger klips_updated_at before update on public.klips
  for each row execute function public.set_updated_at();

-- El registro es abierto: el tope por usuario protege la cuota del plan gratuito.
create function public.enforce_row_limit() returns trigger
language plpgsql set search_path = '' as $$
declare
  total integer;
begin
  execute format('select count(*) from public.%I where user_id = $1', tg_table_name)
    into total using new.user_id;
  if total >= tg_argv[0]::integer then
    raise exception 'Límite de % filas alcanzado en %', tg_argv[0], tg_table_name
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger categories_limit before insert on public.categories
  for each row execute function public.enforce_row_limit('100');
create trigger klips_limit before insert on public.klips
  for each row execute function public.enforce_row_limit('5000');

alter table public.categories enable row level security;
alter table public.klips enable row level security;

create policy categories_owner on public.categories for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy klips_owner on public.klips for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.categories, public.klips from anon, authenticated;
grant select, insert, update, delete on public.categories, public.klips to authenticated;
