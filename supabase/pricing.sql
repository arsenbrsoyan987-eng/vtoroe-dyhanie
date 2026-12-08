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
-- Таблица создаётся пустой, а вбивать девять позиций руками — только время
-- терять. Значения совпадают с src/data/pricing.ts: сайт показывает их и до
-- миграции, так что после неё цены не меняются. on conflict do nothing —
-- повторный запуск файла не затирает правки администратора.
insert into public.pricing_items
  (id, category, category_title, category_lead, title, duration, price, note, points, badge, highlight, sort_order)
values
  ('group-trial', 'group', 'Групповые тренировки',
   'Командный дух и поддержка — атмосфера групповых занятий. Можно найти друзей и партнёров по тренировкам.',
   'Пробная тренировка', '90 минут', '900 ₽', '',
   array['Действует в день записи', 'Подбор группы по уровню'], '', false, 1),

  ('group-single', 'group', 'Групповые тренировки', '',
   'Разовая тренировка', '90 минут', '1 800 ₽', '',
   array['Действует в день записи', 'Группы по уровню'], '', false, 2),

  ('group-pack5', 'group', 'Групповые тренировки', '',
   'Абонемент на 5 тренировок', '90 минут', '8 000 ₽', '45 дней',
   array['45 дней — срок действия', 'Группы по уровню'], '', false, 3),

  ('group-pack10', 'group', 'Групповые тренировки', '',
   'Абонемент на 10 тренировок', '90 минут', '14 000 ₽', '2 месяца',
   array['2 месяца — срок действия', 'Группы по уровню'], 'Выгодно', true, 4),

  ('personal-90', 'personal', 'Индивидуальные тренировки',
   'Составим программу под ваши задачи, уровень и физические возможности — вся тренировка проходит один на один с тренером.',
   'Разовая тренировка', '90 минут', '5 000 ₽', '',
   array['Удобное для вас время', 'Выбор локации'], '', false, 5),

  ('personal-60', 'personal', 'Индивидуальные тренировки', '',
   'Разовая тренировка', '60 минут', '4 500 ₽', '',
   array['Удобное для вас время', 'Выбор локации'], '', false, 6),

  ('pair-60', 'pair', 'Тренировки в паре',
   'Совместные тренировки сближают: близкий человек станет опорой и поддержит там, где упражнение даётся с трудом.',
   'Два человека', '60 минут', '6 500 ₽', '',
   array['Удобное для вас время', 'Выбор локации'], '', false, 7),

  ('pair-90', 'pair', 'Тренировки в паре', '',
   'Два человека', '90 минут', '7 500 ₽', '',
   array['Удобное для вас время', 'Выбор локации'], '', false, 8),

  ('plan-month', 'plan', 'Индивидуальный тренировочный план',
   'Персональная программа подготовки с учётом уровня, графика и спортивных целей — от поддержания формы до подготовки к марафонам и соревнованиям.',
   'Ежемесячный план тренировок', 'стоимость за 1 месяц работы', '12 000 ₽', 'за месяц',
   array['План с учётом уровня подготовки и целей', 'Корректировка тренировок по ходу подготовки'], '', false, 9)
on conflict (id) do nothing;

notify pgrst, 'reload schema';