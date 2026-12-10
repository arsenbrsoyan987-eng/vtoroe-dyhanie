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

-- ---------- Прайс по умолчанию ----------
-- Таблица создаётся пустой, а вбивать позиции руками — только время терять.
-- Значения совпадают с src/data/pricing.ts: сайт показывает их и до миграции,
-- так что после неё цены не меняются. on conflict do update — повторный запуск
-- файла приводит прайс к текущим ценам школы; ручные правки в админке после
-- этого стоит внести заново.
insert into public.pricing_items
  (id, category, category_title, category_lead, title, duration, price, note, points, badge, highlight, sort_order)
values
  ('group-trial', 'group', 'Групповые тренировки',
   'Занятия в группе не более 4 человек. Группы собираем по уровню: отдельно для тех, кто впервые встаёт на лыжи, и для тех, кто уверенно стоит на лыжах и хочет расти дальше.',
   'Пробная тренировка', '90 минут', '0 ₽', 'старт групп 25.12.2026',
   array['Для тех, кто впервые встаёт на лыжи', 'Старт групп — 25 декабря 2026',
         'Курс рассчитан на 2 недели', '4 групповые тренировки в курсе'],
   'Бесплатно', false, 1),

  ('group-single', 'group', 'Групповые тренировки', '',
   'Разовая тренировка', '90 минут', '1 700 ₽', 'разовое посещение',
   array['Группы по уровню подготовки', 'Оплата в день занятия'], '', false, 2),

  ('group-mini', 'group', 'Групповые тренировки', '',
   'Тренировка в группе до 4 человек', '90 минут', '2 400 ₽', 'группа до 4 человек',
   array['Группа не более 4 человек', 'Группы по уровню подготовки'], '', false, 3),

  ('group-pack5', 'group', 'Групповые тренировки', '',
   'Абонемент на 5 тренировок', '90 минут', '7 500 ₽', '1 500 ₽ за тренировку',
   array['Группа не более 4 человек', 'Группы по уровню подготовки'], '', false, 4),

  ('group-pack10', 'group', 'Групповые тренировки', '',
   'Абонемент на 10 тренировок', '90 минут', '12 000 ₽', '1 200 ₽ за тренировку',
   array['Группа не более 4 человек', 'Группы по уровню подготовки'], 'Выгодно', true, 5),

  ('personal-90', 'personal', 'Индивидуальные тренировки',
   'Вся тренировка проходит один на один с тренером: программу составляем под ваши задачи, уровень и физические возможности, нагрузку регулируем по ходу занятия.',
   'Персональная тренировка', '90 минут', '5 500 ₽', '',
   array['Удобное для вас время', 'Программа под вашу цель', 'Выбор локации'], '', false, 6)
on conflict (id) do update set
  category = excluded.category,
  category_title = excluded.category_title,
  category_lead = excluded.category_lead,
  title = excluded.title,
  duration = excluded.duration,
  price = excluded.price,
  note = excluded.note,
  points = excluded.points,
  badge = excluded.badge,
  highlight = excluded.highlight,
  sort_order = excluded.sort_order,
  updated_at = now();

-- Блоки «Тренировки в паре» и «Индивидуальный план» школа больше не продаёт
delete from public.pricing_items where category in ('pair', 'plan');

notify pgrst, 'reload schema';
