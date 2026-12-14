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
   'Группы до 10 человек. Старт курса — 13 января 2027 года. На пробной тренировке тренер оценит ваш уровень, а вы решите, подходит ли формат.',
   'Пробная тренировка', '90 минут', '2 400 ₽', 'старт 13 января 2027',
   array['Для тех, кто впервые встаёт на лыжи', 'Старт курса — 13 января 2027',
         'Курс рассчитан на 2 недели', '8 тренировок в курсе'],
   '', false, 1),

  ('group-course', 'group', 'Групповые тренировки', '',
   'Курс 2 недели', '8 тренировок', '16 500 ₽', 'абонемент',
   array['Старт — 13 января 2027', '8 тренировок за 2 недели', 'Группа до 10 человек'],
   'Старт 13 января', true, 2),

  ('group-single', 'group', 'Групповые тренировки', '',
   'Разовая тренировка', '90 минут', '1 700 ₽', 'разовое посещение',
   array['Группа до 10 человек', 'Для тех, кто уже скользит', 'Оплата в день занятия'],
   '', false, 3),

  ('group-pack5', 'group', 'Групповые тренировки', '',
   'Абонемент на 5 тренировок', '90 минут', '7 000 ₽', '1 400 ₽ за тренировку',
   array['Действует 30 дней', 'Группа до 10 человек', 'Для тех, кто уже скользит'],
   '', false, 4),

  ('group-pack10', 'group', 'Групповые тренировки', '',
   'Абонемент на 10 тренировок', '90 минут', '12 000 ₽', '1 200 ₽ за тренировку',
   array['Действует 45 дней', 'Группа до 10 человек', 'Для тех, кто уже скользит'],
   'Выгодно', false, 5),

  ('personal-90', 'personal', 'Персональное сопровождение',
   'Один на один с тренером: программу составляем под ваши задачи, уровень и физические возможности, нагрузку регулируем по ходу занятия.',
   'Индивидуальная тренировочная сессия', '90 минут', '6 000 ₽', '',
   array['Удобное для вас время', 'Программа под вашу цель', 'Выбор локации'], '', false, 6),

  ('personal-plan', 'personal', 'Персональное сопровождение', '',
   'Разработка и ведение плана', 'план на неделю и более', '12 000 ₽', 'включая сессию',
   array['План тренировок на неделю и более', 'Ведение и корректировка плана',
         'Одна индивидуальная тренировочная сессия'],
   '', false, 7)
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

-- «Тренировка в группе до 4 человек» ушла из линейки: пробная и разовая
-- закрывают тот же формат, а число мест изменилось с 4 на 10
delete from public.pricing_items where id = 'group-mini';

notify pgrst, 'reload schema';
