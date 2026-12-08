-- ============================================================
--  Прайс тренировок
--
--  Колонка называется category, а не group: GROUP — зарезервированное
--  слово PostgreSQL, такую колонку пришлось бы всюду писать в кавычках.
--  Файл идемпотентен: можно выполнять повторно.
-- ============================================================

create table if not exists public.pricing_items (
  id text primary key,
  category text not null default '',
  category_title text not null default '',
  category_lead text not null default '',
  title text not null default '',
  duration text not null default '',
  price text not null default '',
  note text not null default '',
  points text[] not null default '{}',
  badge text not null default '',
  highlight boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists pricing_items_sort_idx on public.pricing_items (sort_order);

alter table public.pricing_items enable row level security;

-- Посетитель видит прайс без входа в кабинет, правит только администратор.
drop policy if exists "pricing_items: читают все" on public.pricing_items;
create policy "pricing_items: читают все" on public.pricing_items
  for select using (true);

drop policy if exists "pricing_items: админ создаёт" on public.pricing_items;
create policy "pricing_items: админ создаёт" on public.pricing_items
  for insert with check (public.is_admin());

drop policy if exists "pricing_items: админ правит" on public.pricing_items;
create policy "pricing_items: админ правит" on public.pricing_items
  for all using (public.is_admin()) with check (public.is_admin());

-- Правки цен прилетают на сайт без перезагрузки.
do $do$
begin
  alter publication supabase_realtime add table public.pricing_items;
exception
  when duplicate_object then null;
end;
$do$;

notify pgrst, 'reload schema';