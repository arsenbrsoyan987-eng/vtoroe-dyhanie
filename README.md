# Второе дыхание — сайт спортивного школы

Одностраничное приложение школы: публичные разделы (направления, расписание,
тренеры, мероприятия, маршруты, новости, результаты) и заявки с формы записи.
Личных кабинетов на сайте нет: заявка сохраняется в Supabase и дублируется
письмом на почту школы.

## Стек

React 19, TypeScript, Vite 8, Tailwind 4, React Router 7.
Данные школы хранятся в Supabase: расписание, новости, кэмпы, направления,
страницы и разделы, заявки. Доступ ограничен политиками RLS: гость может
только оставить заявку, чтение и правка контента — под сервисным ключом
администратора. Схема и все политики — в `supabase/schema.sql`.

## Схема базы

Файл идемпотентен: его можно выполнять повторно. Применяется вручную —
Supabase → SQL Editor → New query → Run (CLI в проекте не авторизован):

```bash
cat supabase/schema.sql | pbcopy   # затем вставьте в SQL Editor и нажмите Run
```

Что создаётся: `profiles`, `invitations`, `trainings`, `registrations`,
`notifications`, `results`, `news`, `camps`, `training_photos`, `directions`,
`routes`, `site_settings`, функции
`is_admin()`, `is_trainer()`, `is_trainer_of()`, `my_trainer_id()`, `teaches()`,
триггеры `handle_new_user()` и `protect_profile_fields()`, realtime-подписки и
публичный бакет Storage `training-photos`.

Если нужно применить только маршруты (не трогая остальную схему) — есть
отдельный идемпотентный файл `supabase/routes.sql`.

Права по разделам:

| Раздел | Кто пишет |
| --- | --- |
| Кэмпы | только администратор |
| Фото тренировок | администратор и тренер этой тренировки |
| Тренировки | администратор и тренер (только свои) |
| Новости | администратор и тренеры (тренер правит свои) |

После применения схемы данные из сборки переносятся в базу:

```bash
node --env-file=.env.local scripts/seed-supabase.cjs
```

## Локальная разработка

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build
npm run lint     # oxlint
```

Для работы с реальной базой создайте `.env.local`:

```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...   # только для scripts/seed-supabase.cjs
```

## Деплой

Сайт живёт на GitHub Pages под доменом **https://vtoroe-dyhanie.ru**.
Пуш в `main` запускает `.github/workflows/deploy.yml`: сборка, пререндер
публичных страниц, запись `CNAME` и публикация.

Важно: сайт отдаётся из корня домена, поэтому `base` в `vite.config.ts` и
`basename` роутера должны оставаться `/`. Пути к статике в `src/data/*.ts`
начинаются с `/images/...`.

### Пререндер

GitHub Pages не умеет SPA-rewrite: глубокий адрес (`/trainers/trainer-1`)
отдаётся с кодом 404, и поисковики считают такую страницу несуществующей.
`scripts/prerender.cjs` после сборки открывает каждый адрес из `sitemap.xml`
в headless Chrome и сохраняет готовый HTML в `dist/<путь>/index.html` — статус
становится 200, а заголовок, описание и текст уже есть в разметке.

```bash
npm run build && npm run prerender
```

Локально нужен установленный Chrome (или `CHROME_PATH`), в CI его ставит
`browser-actions/setup-chrome`.

## SEO

- `src/lib/seo.ts` — заголовки и описания всех разделов; `applySeo` переписывает
  `title`, `description`, Open Graph, canonical и `robots` при смене маршрута.
- `src/components/Seo.tsx` — один компонент на приложение, подключён в `App.tsx`.
  Карточки тренеров, тренировок, событий и новостей собирают мета из данных.
  Удалённые карточки и несуществующие разделы получают `noindex`.
- `public/robots.txt` — открывает публичные разделы.
- `public/sitemap.xml` — публичные адреса; из него же берёт список пререндер.
- Микроразметка `EducationalOrganization` — в `index.html`.
- `src/lib/structuredData.ts` — разметка внутренних страниц: `BreadcrumbList`
  на всех разделах, `FAQPage` на направлениях, лояльности и корпоративе,
  `Person` на карточках тренеров, `Event` на сборах и мероприятиях.
  Значения-заглушки вида `[Имя тренера]` в разметку не попадают.
- `public/favicon.ico` собирается из `favicon-32.png` скриптом
  `scripts/make-favicon.cjs` перед сборкой.

**При добавлении страницы** обновите `STATIC_SEO`, `sitemap.xml` — и она
попадёт в пререндер автоматически.

## Аналитика

Счётчик Яндекс.Метрики (id 115246079, webvisor + карта кликов) подключён
в `index.html`. События отправляет `src/lib/analytics.ts` — вызовы идут через
`window.ym` и не блокируют интерфейс, если счётчик ещё не загрузился.

Цели, которые нужно завести в Метрике (Настройки → Цели → JavaScript-событие):

| Цель | Где срабатывает |
| --- | --- |
| `lead` | успешная отправка любой формы заявки (параметр `source` — откуда) |
| `phone_click` | клик по номеру телефона в шапке, футере, карточке тренера |
| `email_click` | клик по адресу почты |

Без целей реклама не видит, какая кампания приносит заявки: в отчётах будет
только трафик.

### Метки рекламных кампаний

`src/lib/attribution.ts` читает `utm_source`, `utm_medium`, `utm_campaign`,
`utm_content`, `utm_term`, `yclid`, `gclid` и сохраняет их в `sessionStorage`:
посетитель уходит с посадочной страницы и отправляет форму на другой, где
параметров в адресе уже нет.

Значение попадает в `public.leads.source` в виде
`direction-ski · yandex / cpc / ski`, а в письме школе рекламная часть
выносится в отдельную строку «Кампания».

В Директе в «Метке» ссылки указывать:

```
?utm_source=yandex&utm_medium=cpc&utm_campaign=ski&utm_content=main
```

## Заявки с сайта

Формы записи (шапка, карточка тренировки, сертификат, лояльность, корпоративная
программа, сборы) отправляют заявку в таблицу `public.leads` и дублируют её
письмом на почту школы (`email` в `src/data/club.json`).

Письма отправляет `src/lib/notifyLead.ts` через один из двух бесплатных
сервисов, без собственного сервера:

1. **Web3Forms** — 250 писем в месяц. Нужен ключ: `web3forms.com` → почта
   школы → ключ в `VITE_WEB3FORMS_KEY` (локально в `.env.local`, на проде —
   секрет репозитория `VITE_WEB3FORMS_KEY`).
2. **FormSubmit** — резервный канал без ключа. Первая заявка присылает на
   почту школы письмо «подтвердите адрес» — после подтверждения все заявки
   приходят на неё.

Если Web3Forms не настроен или недоступен, заявка всё равно уходит через
FormSubmit: письмо не должно теряться из-за конфигурации.

## Проверки после деплоя

```bash
npm run check:dns        # A-записи домена и CNAME для www
npm run check:live       # корень, 404.html, SPA-роуты, ассеты, manifest, sw.js
npm run check:seo        # title/description/canonical/h1 на всех маршрутах
npm run check:mobile     # переполнение и тап-зоны на 375 и 390 px + скриншоты
npm run check:hydration  # React монтируется поверх пререндера без ошибок
```

Скрипты `check:seo`, `check:mobile`, `check:hydration` работают по локальной
сборке: сначала `npm run build`, затем `npm run preview -- --port 5199`.

Если локальный DNS ещё помнит старый адрес, `check:live` можно прогнать в обход
кэша: `SITE_IP=185.199.108.153 npm run check:live`.

## Структура

```
src/components/   layout, секции главной, UI-примитивы
src/pages/        публичные страницы
src/data/         демо-контент и published.json (снимок данных для пререндера)
src/store/        сторы Supabase с realtime: тренировки, новости, кэмпы, заявки
src/lib/          SEO, письма о заявках, сжатие и загрузка фото в Storage
supabase/         schema.sql — таблицы, политики RLS, Storage
public/images/    заглушки-иллюстрации (SVG) — заменяются на реальные фото
```