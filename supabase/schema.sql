-- ============================================================
--  «Второе дыхание» — схема базы данных для Supabase
--  Выполните в Supabase → SQL Editor → New query → Run
--  Файл идемпотентен: его можно запускать повторно.
-- ============================================================

-- ---------- Профили ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  name text not null default '',
  phone text not null default '',
  role text not null default 'athlete' check (role in ('athlete', 'trainer', 'admin')),
  trainer_id text,
  photo text,
  must_change_password boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Догоняем колонки для проектов, созданных по прежней версии файла
alter table public.profiles add column if not exists email text not null default '';
alter table public.profiles add column if not exists must_change_password boolean not null default false;
alter table public.profiles add column if not exists updated_at timestamptz not null default now();
-- Мягкое удаление: аккаунт исчезает из списков, но вход блокируется осознанно
alter table public.profiles add column if not exists deleted_at timestamptz;

create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_created_idx on public.profiles (created_at desc);

-- ---------- Приглашения ----------
-- Администратор заранее сообщает email и роль: при регистрации триггер
-- выдаёт их автоматически. Так тренер получает доступ без серверного ключа.
create table if not exists public.invitations (
  email text primary key,
  name text not null default '',
  role text not null default 'athlete' check (role in ('athlete', 'trainer')),
  trainer_id text,
  created_at timestamptz not null default now()
);

-- ---------- Тренировки ----------
create table if not exists public.trainings (
  id text primary key,
  name text not null,
  direction_id text not null default 'running',
  direction_name text not null default '',
  date date not null,
  time text not null,
  location text not null default '',
  trainer_id text not null default '',
  trainer_name text not null default 'Не назначен',
  duration text not null default '60 мин',
  level text not null default 'Все уровни',
  capacity int not null default 12 check (capacity >= 0),
  description text not null default '',
  equipment text[] not null default '{}',
  image text not null default '',
  format text not null default 'group' check (format in ('group', 'individual')),
  price_group text not null default '',
  price_individual text not null default '',
  created_at timestamptz not null default now()
);

-- Формат и цены для баз, созданных по прежней версии файла
alter table public.trainings add column if not exists format text not null default 'group' check (format in ('group', 'individual'));
alter table public.trainings add column if not exists price_group text not null default '';
alter table public.trainings add column if not exists price_individual text not null default '';

create index if not exists trainings_date_idx on public.trainings (date, time);

-- ---------- Кэмпы ----------
-- Тренировочные сборы публикует только владелец школы: отдельная таблица,
-- а не мероприятия, потому что у сборов своя программа, стоимость и срок.
create table if not exists public.camps (
  id text primary key,
  name text not null,
  location text not null default '',
  start_date date not null,
  end_date date,
  description text not null default '',
  full_description text not null default '',
  price text not null default '',
  program text[] not null default '{}',
  includes text[] not null default '{}',
  image text not null default '',
  images text[] not null default '{}',
  registration_open boolean not null default true,
  contact text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists camps_start_idx on public.camps (start_date desc);

-- ---------- Фотографии тренировок ----------
-- Отчёт с прошедшего занятия: тренер загружает снимки прямо с телефона,
-- они сразу появляются в галерее на странице тренировки.
create table if not exists public.training_photos (
  id uuid primary key default gen_random_uuid(),
  training_id text not null,
  url text not null,
  caption text not null default '',
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists training_photos_training_idx
  on public.training_photos (training_id, created_at desc);

-- ---------- Новости ----------
-- Новости пишут администратор и тренеры. Автор сохраняется, чтобы тренер
-- мог править и удалять только свои публикации.
create table if not exists public.news (
  id text primary key,
  title text not null,
  summary text not null default '',
  content text not null default '',
  date date not null default current_date,
  category text not null default 'Школа',
  image text not null default '',
  author_id uuid references public.profiles (id) on delete set null,
  author_name text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists news_date_idx on public.news (date desc);

-- ---------- Записи на тренировки ----------
-- training_id без внешнего ключа: расписание публикуется файлом, и запись
-- не должна падать, если тренировка ещё не попала в таблицу trainings.
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  training_id text not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'waitlist', 'cancelled')),
  attended boolean not null default false,
  -- Индивидуальная тренировка: спортсмен сам выбирает тренера и направление
  selected_trainer_id text not null default '',
  selected_direction_id text not null default '',
  created_at timestamptz not null default now()
);

alter table public.registrations add column if not exists selected_trainer_id text not null default '';
alter table public.registrations add column if not exists selected_direction_id text not null default '';

create index if not exists registrations_training_idx on public.registrations (training_id);
create index if not exists registrations_user_idx on public.registrations (user_id);

-- Одна активная запись на тренировку: повторная вставка не создаёт дубль
create unique index if not exists registrations_unique_active
  on public.registrations (user_id, training_id)
  where status <> 'cancelled';

-- ---------- Уведомления ----------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  message text not null default '',
  type text not null default 'info' check (type in ('info', 'warning', 'success', 'event')),
  read boolean not null default false,
  link text,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

-- ---------- Личные результаты ----------
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  training_id text,
  date date not null,
  distance text,
  time text,
  notes text,
  rating int check (rating between 1 and 5),
  created_at timestamptz not null default now()
);

create index if not exists results_user_idx on public.results (user_id, date desc);

-- ---------- Тренеры ----------
-- Карточки тренеров правятся из админки и сразу видны всем посетителям.
create table if not exists public.trainers (
  id text primary key,
  name text not null,
  photo text not null default '',
  specialization text not null default '',
  experience text not null default '',
  biography text not null default '',
  directions text[] not null default '{}',
  certifications text[] not null default '{}',
  phone text not null default '',
  email text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists trainers_created_idx on public.trainers (created_at);

-- ---------- Мероприятия ----------
create table if not exists public.events (
  id text primary key,
  name text not null,
  category text not null default 'competition'
    check (category in ('training', 'competition', 'hike', 'camp', 'public')),
  date date not null,
  time text not null default '',
  location text not null default '',
  description text not null default '',
  full_description text not null default '',
  images text[] not null default '{}',
  registration_open boolean not null default true,
  registration_deadline date,
  price text not null default '',
  requirements text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists events_date_idx on public.events (date desc);

-- ---------- Отзывы ----------
create table if not exists public.testimonials (
  id text primary key,
  name text not null,
  photo text not null default '',
  text text not null default '',
  achievement text not null default '',
  direction text not null default '',
  created_at timestamptz not null default now()
);

-- ---------- Публичные спортивные результаты ----------
-- Отдельно от public.results: там личные заметки спортсмена, здесь —
-- протокольные результаты школы, которые показываются на странице «Результаты».
create table if not exists public.sport_results (
  id text primary key,
  athlete_name text not null,
  event text not null default '',
  date date not null,
  discipline text not null default '',
  result text not null default '',
  place text not null default '',
  protocol_url text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists sport_results_date_idx on public.sport_results (date desc);

-- ---------- Направления ----------
-- Раньше лежали файлом src/data/directions.ts: любое изменение текста
-- требовало коммита и пересборки. Теперь редактируются из админки.
create table if not exists public.directions (
  id text primary key,
  name text not null,
  name_short text not null default '',
  description text not null default '',
  full_description text not null default '',
  icon text not null default '',
  image_url text not null default '',
  suitable_for text[] not null default '{}',
  required_equipment text[] not null default '{}',
  level text not null default 'Все уровни',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists directions_sort_idx on public.directions (sort_order);

-- ---------- Маршруты ----------
create table if not exists public.routes (
  id text primary key,
  name text not null,
  type text not null default 'running',
  image text not null default '',
  distance text not null default '',
  elevation text not null default '',
  duration text not null default '',
  difficulty text not null default 'easy',
  description text not null default '',
  start_point text not null default '',
  map_url text not null default '',
  gpx_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists routes_sort_idx on public.routes (sort_order);

-- Читают все, правит только администратор.
drop policy if exists "routes: читают все" on public.routes;
create policy "routes: читают все" on public.routes
  for select using (true);

drop policy if exists "routes: админ создаёт" on public.routes;
create policy "routes: админ создаёт" on public.routes
  for insert with check (public.is_admin());

drop policy if exists "routes: админ правит" on public.routes;
create policy "routes: админ правит" on public.routes
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Страницы сайта ----------
-- Произвольные страницы, которые администратор создаёт сам: «О школе»,
-- «Как записаться», «Партнёрам». slug задаёт адрес /<slug>.
create table if not exists public.pages (
  id text primary key,
  slug text not null unique,
  title text not null default '',
  hero_image text not null default '',
  content text not null default '',
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists pages_sort_idx on public.pages (sort_order);

-- Посетители видят только опубликованные страницы, администратор — все,
-- иначе черновики исчезали бы из админки сразу после сохранения.
drop policy if exists "pages: читают все" on public.pages;
create policy "pages: читают все" on public.pages
  for select using (published = true or public.is_admin());

drop policy if exists "pages: админ создаёт" on public.pages;
create policy "pages: админ создаёт" on public.pages
  for insert with check (public.is_admin());

drop policy if exists "pages: админ правит" on public.pages;
create policy "pages: админ правит" on public.pages
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Разделы сайта ----------
-- Произвольные разделы с карточками: «Мероприятия клуба», «Правила посещения» и т.п.
-- Раздел появляется в меню, на главной и на отдельной странице /section/<slug>.
create table if not exists public.sections (
  id text primary key,
  slug text not null unique,
  title text not null default '',
  subtitle text not null default '',
  icon text not null default '',
  description text not null default '',
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.sections add column if not exists description text not null default '';

create index if not exists sections_sort_idx on public.sections (sort_order);

-- ---------- Карточки раздела ----------
create table if not exists public.section_cards (
  id text primary key,
  section_id text not null references public.sections(id) on delete cascade,
  title text not null default '',
  description text not null default '',
  image text not null default '',
  link text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists section_cards_section_idx on public.section_cards (section_id);
create index if not exists section_cards_sort_idx on public.section_cards (sort_order);

alter table public.sections enable row level security;
alter table public.section_cards enable row level security;

drop policy if exists "sections: читают все" on public.sections;
create policy "sections: читают все" on public.sections
  for select using (published = true or public.is_admin());

drop policy if exists "sections: админ создаёт" on public.sections;
create policy "sections: админ создаёт" on public.sections
  for insert with check (public.is_admin());

drop policy if exists "sections: админ правит" on public.sections;
create policy "sections: админ правит" on public.sections
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "section_cards: читают все" on public.section_cards;
create policy "section_cards: читают все" on public.section_cards
  for select using (true);

drop policy if exists "section_cards: админ создаёт" on public.section_cards;
create policy "section_cards: админ создаёт" on public.section_cards
  for insert with check (public.is_admin());

drop policy if exists "section_cards: админ правит" on public.section_cards;
create policy "section_cards: админ правит" on public.section_cards
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Прайс тренировок ----------
-- Колонка называется category, а не group: GROUP — зарезервированное слово
-- PostgreSQL, такую колонку пришлось бы всюду писать в кавычках.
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

drop policy if exists "pricing_items: читают все" on public.pricing_items;
create policy "pricing_items: читают все" on public.pricing_items
  for select using (true);

drop policy if exists "pricing_items: админ создаёт" on public.pricing_items;
create policy "pricing_items: админ создаёт" on public.pricing_items
  for insert with check (public.is_admin());

drop policy if exists "pricing_items: админ правит" on public.pricing_items;
create policy "pricing_items: админ правит" on public.pricing_items
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Настройки сайта ----------
-- Одна строка на ключ: тексты Hero/About/CTA, заголовок и описание для
-- поисковиков, контакты. Хранилище «ключ → значение» проще, чем широкий
-- профиль с десятком колонок, которые почти никогда не меняются вместе.
create table if not exists public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

-- ============================================================
--  Проверка роли без рекурсии в политиках
-- ============================================================
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $admin$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$admin$;

create or replace function public.is_trainer_of(training text)
returns boolean
language sql
security definer
set search_path = public
stable
as $fn$
  select exists (
    select 1
    from public.trainings t
    join public.profiles p on p.trainer_id = t.trainer_id
    where t.id = training and p.id = auth.uid()
  );
$fn$;

-- Роль тренера без обращения к profiles из политик напрямую
create or replace function public.is_trainer()
returns boolean
language sql
security definer
set search_path = public
stable
as $fn$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('trainer', 'admin')
  );
$fn$;

-- trainer_id моего профиля: по нему тренер закрепляет тренировку за собой
create or replace function public.my_trainer_id()
returns text
language sql
security definer
set search_path = public
stable
as $fn$
  select p.trainer_id from public.profiles p where p.id = auth.uid();
$fn$;

-- Тренер видит профиль спортсмена, если тот записан на его тренировку
-- либо выбрал этого тренера для индивидуального занятия
create or replace function public.teaches(profile uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $teaches$
  select exists (
    select 1
    from public.registrations r
    join public.trainings t on t.id = r.training_id
    join public.profiles me on me.id = auth.uid()
    where r.user_id = profile
      and me.trainer_id is not null
      and me.trainer_id <> ''
      and (t.trainer_id = me.trainer_id or r.selected_trainer_id = me.trainer_id)
  );
$teaches$;

-- Ведёт ли текущий тренер эту конкретную запись: по тренеру тренировки
-- или по выбору спортсмена на индивидуальном занятии
create or replace function public.coaches(reg uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $coaches$
  select exists (
    select 1
    from public.registrations r
    join public.trainings t on t.id = r.training_id
    join public.profiles me on me.id = auth.uid()
    where r.id = reg
      and me.trainer_id is not null
      and me.trainer_id <> ''
      and (t.trainer_id = me.trainer_id or r.selected_trainer_id = me.trainer_id)
  );
$coaches$;

-- ============================================================
--  Профиль создаётся автоматически при регистрации.
--  Роль всегда 'athlete': администратора назначает только владелец.
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $func$
declare
  invite public.invitations;
begin
  select * into invite
    from public.invitations
   where lower(email) = lower(coalesce(new.email, ''))
   limit 1;

  insert into public.profiles (id, email, name, phone, role, trainer_id)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), invite.name, ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(invite.role, 'athlete'),
    invite.trainer_id
  )
  on conflict (id) do update set email = excluded.email;

  if invite.email is not null then
    delete from public.invitations where email = invite.email;
  end if;

  return new;
end;
$func$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Роль, привязку к тренеру и email может менять только администратор.
-- Без этого триггера любой пользователь поднял бы себе права одним UPDATE.
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $protect$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.trainer_id := old.trainer_id;
    new.email := old.email;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$protect$;

drop trigger if exists protect_profile_fields on public.profiles;
create trigger protect_profile_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- ============================================================
--  Row Level Security
-- ============================================================
alter table public.profiles enable row level security;
alter table public.trainings enable row level security;
alter table public.registrations enable row level security;
alter table public.notifications enable row level security;
alter table public.results enable row level security;
alter table public.camps enable row level security;
alter table public.training_photos enable row level security;
alter table public.news enable row level security;
alter table public.trainers enable row level security;
alter table public.events enable row level security;
alter table public.testimonials enable row level security;
alter table public.sport_results enable row level security;
alter table public.directions enable row level security;
alter table public.routes enable row level security;
alter table public.pages enable row level security;
alter table public.site_settings enable row level security;
alter table public.leads enable row level security;

-- ---------- profiles ----------
-- Удалённый аккаунт не читается даже самим владельцем: при входе профиль
-- не найдётся, и приложение разлогинит его с сообщением «аккаунт удалён».
drop policy if exists "profiles: читать свой" on public.profiles;
create policy "profiles: читать свой" on public.profiles
  for select using (
    public.is_admin()
    or (deleted_at is null and (id = auth.uid() or public.teaches(id)))
  );

drop policy if exists "profiles: создать свой" on public.profiles;
create policy "profiles: создать свой" on public.profiles
  for insert with check (id = auth.uid() and role = 'athlete');

drop policy if exists "profiles: править свой" on public.profiles;
create policy "profiles: править свой" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "profiles: админ правит всех" on public.profiles;
create policy "profiles: админ правит всех" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "profiles: админ удаляет" on public.profiles;
create policy "profiles: админ удаляет" on public.profiles
  for delete using (public.is_admin());

-- ---------- trainings ----------
drop policy if exists "trainings: читают все" on public.trainings;
create policy "trainings: читают все" on public.trainings
  for select using (true);

drop policy if exists "trainings: админ создаёт" on public.trainings;
create policy "trainings: админ создаёт" on public.trainings
  for insert with check (public.is_admin());

-- Тренер ведёт расписание сам, но только по своим занятиям:
-- закрепить тренировку за чужим trainer_id нельзя.
drop policy if exists "trainings: тренер создаёт свои" on public.trainings;
create policy "trainings: тренер создаёт свои" on public.trainings
  for insert with check (
    public.is_admin()
    or (public.is_trainer() and trainer_id = public.my_trainer_id())
  );

drop policy if exists "trainings: админ и тренер правят" on public.trainings;
create policy "trainings: админ и тренер правят" on public.trainings
  for update using (public.is_admin() or public.is_trainer_of(id))
  -- Тренер не может «перевесить» занятие на чужой trainer_id
  with check (
    public.is_admin()
    or (public.is_trainer_of(id) and trainer_id = public.my_trainer_id())
  );

drop policy if exists "trainings: админ удаляет" on public.trainings;
create policy "trainings: админ удаляет" on public.trainings
  for delete using (public.is_admin() or public.is_trainer_of(id));

-- ---------- camps ----------
-- Читают все (публичный раздел), создаёт и меняет только владелец школы.
drop policy if exists "camps: читают все" on public.camps;
create policy "camps: читают все" on public.camps
  for select using (true);

drop policy if exists "camps: админ создаёт" on public.camps;
create policy "camps: админ создаёт" on public.camps
  for insert with check (public.is_admin());

drop policy if exists "camps: админ правит" on public.camps;
create policy "camps: админ правит" on public.camps
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "camps: админ удаляет" on public.camps;
create policy "camps: админ удаляет" on public.camps
  for delete using (public.is_admin());

-- ---------- training_photos ----------
drop policy if exists "photos: читают все" on public.training_photos;
create policy "photos: читают все" on public.training_photos
  for select using (true);

-- Загрузить фото может администратор или тренер этой тренировки
drop policy if exists "photos: админ и тренер загружают" on public.training_photos;
create policy "photos: админ и тренер загружают" on public.training_photos
  for insert with check (
    public.is_admin()
    or (public.is_trainer_of(training_id) and author_id = auth.uid())
  );

drop policy if exists "photos: правка подписи" on public.training_photos;
create policy "photos: правка подписи" on public.training_photos
  for update using (
    public.is_admin() or (author_id = auth.uid() and public.is_trainer_of(training_id))
  );

drop policy if exists "photos: удаляет автор и админ" on public.training_photos;
create policy "photos: удаляет автор и админ" on public.training_photos
  for delete using (
    public.is_admin()
    or author_id = auth.uid()
    or public.is_trainer_of(training_id)
  );

-- ---------- news ----------
drop policy if exists "news: читают все" on public.news;
create policy "news: читают все" on public.news
  for select using (true);

-- Тренер публикует новости от своего имени, автор подставляется сам
drop policy if exists "news: админ и тренер создают" on public.news;
create policy "news: админ и тренер создают" on public.news
  for insert with check (
    public.is_admin() or (public.is_trainer() and author_id = auth.uid())
  );

drop policy if exists "news: автор и админ правят" on public.news;
create policy "news: автор и админ правят" on public.news
  for update using (public.is_admin() or author_id = auth.uid());

drop policy if exists "news: автор и админ удаляют" on public.news;
create policy "news: автор и админ удаляют" on public.news
  for delete using (public.is_admin() or author_id = auth.uid());

-- ---------- registrations ----------
-- Тренер видит запись, если ведёт тренировку или спортсмен выбрал его сам
drop policy if exists "registrations: свои, тренеру и админу" on public.registrations;
create policy "registrations: свои, тренеру и админу" on public.registrations
  for select using (
    user_id = auth.uid()
    or public.is_admin()
    or public.coaches(id)
  );

drop policy if exists "registrations: записывает себя" on public.registrations;
create policy "registrations: записывает себя" on public.registrations
  for insert with check (user_id = auth.uid());

drop policy if exists "registrations: отмена и отметка" on public.registrations;
create policy "registrations: отмена и отметка" on public.registrations
  for update using (
    user_id = auth.uid() or public.is_admin() or public.coaches(id)
  );

drop policy if exists "registrations: админ удаляет" on public.registrations;
create policy "registrations: админ удаляет" on public.registrations
  for delete using (public.is_admin() or public.coaches(id));

-- ---------- notifications ----------
drop policy if exists "notifications: свои" on public.notifications;
create policy "notifications: свои" on public.notifications
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "notifications: админ рассылает" on public.notifications;
create policy "notifications: админ рассылает" on public.notifications
  for insert with check (public.is_admin());

-- Спортсмен может написать администратору (заявка на абонемент),
-- но не другому спортсмену
drop policy if exists "notifications: письмо администратору" on public.notifications;
create policy "notifications: письмо администратору" on public.notifications
  for insert with check (
    auth.uid() is not null
    and exists (
      select 1 from public.profiles p
      where p.id = user_id and p.role = 'admin'
    )
  );

drop policy if exists "notifications: отметить прочитанным" on public.notifications;
create policy "notifications: отметить прочитанным" on public.notifications
  for update using (user_id = auth.uid() or public.is_admin());

drop policy if exists "notifications: админ удаляет" on public.notifications;
create policy "notifications: админ удаляет" on public.notifications
  for delete using (public.is_admin());

-- ---------- results ----------
drop policy if exists "results: свои" on public.results;
create policy "results: свои" on public.results
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "results: добавляет свои" on public.results;
create policy "results: добавляет свои" on public.results
  for insert with check (user_id = auth.uid());

drop policy if exists "results: правит свои" on public.results;
create policy "results: правит свои" on public.results
  for update using (user_id = auth.uid() or public.is_admin());

drop policy if exists "results: удаляет свои" on public.results;
create policy "results: удаляет свои" on public.results
  for delete using (user_id = auth.uid() or public.is_admin());

-- ---------- invitations ----------
-- Политика создаётся здесь, а не рядом с таблицей: она ссылается на
-- public.is_admin(), которая определяется ниже по файлу.
alter table public.invitations enable row level security;

drop policy if exists "invitations: только админ" on public.invitations;
create policy "invitations: только админ" on public.invitations
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- trainers ----------
-- Читают все посетители, правит только владелец школы.
drop policy if exists "trainers: читают все" on public.trainers;
create policy "trainers: читают все" on public.trainers
  for select using (true);

drop policy if exists "trainers: админ создаёт" on public.trainers;
create policy "trainers: админ создаёт" on public.trainers
  for insert with check (public.is_admin());

drop policy if exists "trainers: админ правит" on public.trainers;
create policy "trainers: админ правит" on public.trainers
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "trainers: админ удаляет" on public.trainers;
create policy "trainers: админ удаляет" on public.trainers
  for delete using (public.is_admin());

-- ---------- events ----------
-- Читают все, правит только владелец.
drop policy if exists "events: читают все" on public.events;
create policy "events: читают все" on public.events
  for select using (true);

drop policy if exists "events: админ создаёт" on public.events;
create policy "events: админ создаёт" on public.events
  for insert with check (public.is_admin());

drop policy if exists "events: админ правит" on public.events;
create policy "events: админ правит" on public.events
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "events: админ удаляет" on public.events;
create policy "events: админ удаляет" on public.events
  for delete using (public.is_admin());

-- ---------- testimonials ----------
-- Читают все, правит только владелец.
drop policy if exists "testimonials: читают все" on public.testimonials;
create policy "testimonials: читают все" on public.testimonials
  for select using (true);

drop policy if exists "testimonials: админ создаёт" on public.testimonials;
create policy "testimonials: админ создаёт" on public.testimonials
  for insert with check (public.is_admin());

drop policy if exists "testimonials: админ правит" on public.testimonials;
create policy "testimonials: админ правит" on public.testimonials
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "testimonials: админ удаляет" on public.testimonials;
create policy "testimonials: админ удаляет" on public.testimonials
  for delete using (public.is_admin());

-- ---------- sport_results ----------
-- Публичные результаты: читают все, правит только владелец.
drop policy if exists "sport_results: читают все" on public.sport_results;
create policy "sport_results: читают все" on public.sport_results
  for select using (true);

drop policy if exists "sport_results: админ создаёт" on public.sport_results;
create policy "sport_results: админ создаёт" on public.sport_results
  for insert with check (public.is_admin());

drop policy if exists "sport_results: админ правит" on public.sport_results;
create policy "sport_results: админ правит" on public.sport_results
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "sport_results: админ удаляет" on public.sport_results;
create policy "sport_results: админ удаляет" on public.sport_results
  for delete using (public.is_admin());

-- ---------- directions ----------
-- Читают все, правит только администратор.
drop policy if exists "directions: читают все" on public.directions;
create policy "directions: читают все" on public.directions
  for select using (true);

drop policy if exists "directions: админ создаёт" on public.directions;
create policy "directions: админ создаёт" on public.directions
  for insert with check (public.is_admin());

drop policy if exists "directions: админ правит" on public.directions;
create policy "directions: админ правит" on public.directions
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "directions: админ удаляет" on public.directions;
create policy "directions: админ удаляет" on public.directions
  for delete using (public.is_admin());

-- ---------- site_settings ----------
-- Читают все, правит только администратор.
drop policy if exists "site_settings: читают все" on public.site_settings;
create policy "site_settings: читают все" on public.site_settings
  for select using (true);

drop policy if exists "site_settings: админ правит" on public.site_settings;
create policy "site_settings: админ правит" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Быстрые заявки (leads) ----------
-- Запись на тренировку без регистрации: посетитель оставляет имя и телефон,
-- тренер перезванивает. Заявку может создать аноним, но читать список должен
-- только администратор — это персональные данные.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  training_id text not null default '',
  source text not null default '',
  message text not null default '',
  status text not null default 'new' check (status in ('new', 'worked', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_training_idx on public.leads (training_id);

alter table public.leads enable row level security;

drop policy if exists "leads: читает только админ" on public.leads;
create policy "leads: читает только админ" on public.leads
  for select using (public.is_admin());

drop policy if exists "leads: заявку оставляет любой" on public.leads;
create policy "leads: заявку оставляет любой" on public.leads
  for insert with check (
    length(trim(phone)) >= 10 and length(trim(phone)) <= 20 and length(trim(name)) <= 120
  );

drop policy if exists "leads: админ правит статус" on public.leads;
create policy "leads: админ правит статус" on public.leads
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "leads: админ удаляет" on public.leads;
create policy "leads: админ удаляет" on public.leads
  for delete using (public.is_admin());

-- ============================================================
--  Realtime: список пользователей и записи обновляются без перезагрузки
-- ============================================================
do $do$
declare
  t text;
begin
  foreach t in array array['profiles', 'registrations', 'notifications', 'results', 'trainings', 'camps', 'training_photos', 'news', 'trainers', 'events', 'testimonials', 'sport_results', 'directions', 'site_settings', 'routes', 'pages', 'sections', 'section_cards', 'pricing_items', 'leads']
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception
      when duplicate_object then null;
      when undefined_object then null;
    end;
  end loop;
end;
$do$;

-- ============================================================
--  Storage: фотографии тренировок
--  Публичный бакет (снимки и так показываются на сайте), а загружать
--  и удалять файлы может только администратор или тренер этой тренировки.
--  Путь файла: <training_id>/<uuid>.jpg — по первой папке проверяем права.
--
--  Всё в DO с перехватом ошибки: таблица storage.objects принадлежит
--  supabase_storage_admin, и если у роли из SQL Editor нет на неё прав,
--  падать должна только эта часть, а не вся схема.
--  DDL внутри plpgsql выполняется через EXECUTE — иначе синтаксическая ошибка.
-- ============================================================
do $storage$
begin
  begin
    insert into storage.buckets (id, name, public)
    values ('training-photos', 'training-photos', true)
    on conflict (id) do update set public = true;
  exception
    when others then
      raise notice 'storage: бакет не создан (%)', sqlerrm;
  end;

  begin
    execute $pol$drop policy if exists "storage: фото тренировок читают все" on storage.objects$pol$;
    execute $pol$create policy "storage: фото тренировок читают все" on storage.objects
      for select using (bucket_id = 'training-photos')$pol$;

    execute $pol$drop policy if exists "storage: фото тренировок загружают" on storage.objects$pol$;
    execute $pol$create policy "storage: фото тренировок загружают" on storage.objects
      for insert with check (
        bucket_id = 'training-photos'
        and auth.uid() is not null
        and (public.is_admin() or public.is_trainer_of((storage.foldername(name))[1]))
      )$pol$;

    execute $pol$drop policy if exists "storage: фото тренировок удаляют" on storage.objects$pol$;
    execute $pol$create policy "storage: фото тренировок удаляют" on storage.objects
      for delete using (
        bucket_id = 'training-photos'
        and auth.uid() is not null
        and (public.is_admin() or public.is_trainer_of((storage.foldername(name))[1]))
      )$pol$;
  exception
    when others then
      raise notice 'storage: политики не созданы (%)', sqlerrm;
  end;
end;
$storage$;

-- ============================================================
--  ВАЖНО: после первой регистрации назначьте владельцу роль admin.
--  Замените email на свой и выполните:
-- ============================================================
-- update public.profiles
--    set role = 'admin', name = 'Брсоян Арсен Арменович'
--  where email = 'arsenbrsoyan@yandex.ru';