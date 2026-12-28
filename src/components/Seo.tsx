import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { applySeo, hasPlaceholders, trainerSeo, STATIC_SEO, DIRECTION_SEO } from '../lib/seo';
import {
  applyJsonLd,
  breadcrumbGraph,
  campNode,
  eventNode,
  faqGraph,
  trainerNode,
  type Crumb,
} from '../lib/structuredData';
import { useTrainers } from '../store/trainersStore';
import { useTrainings } from '../store/trainingsStore';
import { useEvents } from '../store/eventsStore';
import { useNews } from '../store/newsStore';
import { useCamps } from '../store/campsStore';
import { useDirections } from '../store/directionsStore';
import { useSettings } from '../store/settingsStore';
import { DIRECTION_FAQ, LOYALTY_FAQ, CORPORATE_FAQ } from '../data/site';
import { realValue } from '../lib/placeholder';

/** Разделы без публичного контента — их не нужно показывать в поиске */
function isNoindex(pathname: string) {
  return pathname.startsWith('/cabinet') || pathname === '/login' || pathname === '/register';
}

/** Карточка удалена, а адрес остался в карте сайта: показывать нечего */
const DETAIL_ROUTE = /^\/(trainers|schedule|events|news|camps)\/[^/]+$/;

/**
 * Хлебные крошки разделов: путь к странице в выдаче вместо «главная › …».
 * Ключ — маршрут без завершающего слэша.
 */
const SECTION_CRUMBS: Record<string, Crumb[]> = {
  '/directions': [{ label: 'Направления' }],
  '/schedule': [{ label: 'Направления' }],
  '/trainers': [{ label: 'Команда' }],
  '/events': [{ label: 'Мероприятия' }],
  '/camps': [{ label: 'Сборы' }],
  '/routes': [{ label: 'Маршруты' }],
  '/news': [{ label: 'Новости' }],
  '/results': [{ label: 'Результаты' }],
  '/zones': [{ label: 'Площадки' }],
  '/corporate': [{ label: 'Корпоративный спорт' }],
  '/loyalty': [{ label: 'Программа лояльности' }],
  '/certificate': [{ label: 'Подарочный сертификат' }],
  '/about': [{ label: 'О школе' }],
  '/partners': [{ label: 'Партнёры' }],
  '/vacancies': [{ label: 'Вакансии' }],
  '/privacy': [{ label: 'Политика конфиденциальности' }],
};

/**
 * Подставляет заголовок и описание под текущий маршрут.
 * Один компонент на всё приложение: страницы не нужно править по одной.
 */
export default function Seo() {
  const { pathname: rawPathname } = useLocation();
  // GitHub Pages дописывает слэш (/trainers/trainer-1/), поэтому сравниваем без него
  const pathname = rawPathname !== '/' && rawPathname.endsWith('/')
    ? rawPathname.slice(0, -1)
    : rawPathname;
  const trainers = useTrainers();
  const trainings = useTrainings();
  const events = useEvents();
  const news = useNews();
  const camps = useCamps();
  const directions = useDirections();
  // Значения уже применены к метатегам внутри settingsStore, но подписка здесь
  // нужна, чтобы useEffect перезапустился, когда настройки подтянутся из базы.
  const settings = useSettings();

  useEffect(() => {
    // Детальные страницы: заголовок собираем из данных карточки
    const trainerMatch = pathname.match(/^\/trainers\/([^/]+)$/);
    if (trainerMatch) {
      const trainer = trainers.find((t) => t.id === trainerMatch[1]);
      if (trainer) {
        const dirNames = trainer.directions
          .map((d) => directions.find((x) => x.id === d)?.name)
          .filter((n): n is string => Boolean(n));
        const seo = trainerSeo(trainer, dirNames);
        applySeo({
          title: seo.title,
          description: seo.description,
          path: pathname,
          image: trainer.photo,
          noindex: seo.incomplete,
        });
        applyJsonLd([
          ...breadcrumbGraph([{ label: 'Команда', path: '/trainers' }, { label: realValue(trainer.name) }]),
          trainerNode(trainer),
        ]);
        return;
      }
    }

    const directionMatch = pathname.match(/^\/directions\/([^/]+)$/);
    if (directionMatch) {
      const seo = DIRECTION_SEO[directionMatch[1]];
      const dir = directions.find((d) => d.id === directionMatch[1]);
      if (seo && dir) {
        applySeo({ ...seo, path: pathname, image: dir.imageUrl });
        applyJsonLd([
          ...breadcrumbGraph([{ label: 'Направления', path: '/directions' }, { label: dir.name }]),
          ...faqGraph(DIRECTION_FAQ[dir.id] ?? DIRECTION_FAQ.common),
        ]);
        return;
      }
    }

    const trainingMatch = pathname.match(/^\/schedule\/([^/]+)$/);
    if (trainingMatch) {
      const training = trainings.find((t) => t.id === trainingMatch[1]);
      if (training) {
        // В описание не должны попадать «[Парк, место сбора]» и «[Имя тренера]»
        const where = realValue(training.location);
        const who = realValue(training.trainer);
        applySeo({
          title: `${training.name} — ${training.directionName}`,
          description: [
            `${training.name}: ${training.date}, ${training.time}.`,
            where ? `Место: ${where}.` : '',
            who ? `Тренер: ${who}.` : '',
            `Уровень: ${training.level}. Запись на тренировку школы «Второе дыхание».`,
          ]
            .filter(Boolean)
            .join(' '),
          path: pathname,
          noindex: hasPlaceholders([training.name, training.location, training.trainer]),
        });
        applyJsonLd(
          breadcrumbGraph([
            { label: 'Направления', path: '/directions' },
            { label: training.name },
          ]),
        );
        return;
      }
    }

    const eventMatch = pathname.match(/^\/events\/([^/]+)$/);
    if (eventMatch) {
      const event = events.find((e) => e.id === eventMatch[1]);
      if (event) {
        const where = realValue(event.location);
        applySeo({
          title: event.name,
          description: `${event.name} — ${event.date}${where ? `, ${where}` : ''}. ${event.description}`,
          path: pathname,
          image: event.images[0],
          noindex: hasPlaceholders([event.name, event.location, event.fullDescription]),
        });
        applyJsonLd([
          ...breadcrumbGraph([{ label: 'Мероприятия', path: '/events' }, { label: event.name }]),
          eventNode(event),
        ]);
        return;
      }
    }

    const newsMatch = pathname.match(/^\/news\/([^/]+)$/);
    if (newsMatch) {
      const item = news.find((n) => n.id === newsMatch[1]);
      if (item) {
        applySeo({
          title: item.title,
          description: item.summary,
          path: pathname,
          image: item.image,
          noindex: hasPlaceholders([item.title, item.content]),
        });
        applyJsonLd(
          breadcrumbGraph([{ label: 'Новости', path: '/news' }, { label: item.title }]),
        );
        return;
      }
    }

    const campMatch = pathname.match(/^\/camps\/([^/]+)$/);
    if (campMatch) {
      const camp = camps.find((c) => c.id === campMatch[1]);
      if (camp && camp.published) {
        const where = camp.location ? `, ${camp.location}` : '';
        applySeo({
          title: `${camp.name} — учебно-тренировочный сбор`,
          description: `${camp.name}: ${camp.startDate}${where}. ${camp.description}`.slice(0, 300),
          path: pathname,
          image: camp.image,
        });
        applyJsonLd([
          ...breadcrumbGraph([{ label: 'Сборы', path: '/camps' }, { label: camp.name }]),
          campNode(camp),
        ]);
        return;
      }
    }

    if (isNoindex(pathname)) {
      applySeo({ path: pathname, noindex: true });
      applyJsonLd([]);
      return;
    }

    // Запись удалили, а адрес остался в sitemap.xml: страница отдаёт «не найдено».
    // Держать её в индексе нельзя — иначе сайт копит битые ссылки.
    if (DETAIL_ROUTE.test(pathname)) {
      applySeo({ title: 'Страница не найдена', path: pathname, noindex: true });
      applyJsonLd([]);
      return;
    }

    // Статические разделы: ключ уже без завершающего слэша.
    // Пустая строка в STATIC_SEO означает «взять значение из настроек сайта».
    const meta = STATIC_SEO[pathname];
    if (meta) {
      applySeo({
        title: meta.title || undefined,
        description: meta.description || undefined,
        path: pathname,
      });
      const faq =
        pathname === '/loyalty'
          ? LOYALTY_FAQ
          : pathname === '/corporate'
            ? CORPORATE_FAQ
            : undefined;
      const crumbs = SECTION_CRUMBS[pathname];
      applyJsonLd([
        ...(crumbs ? breadcrumbGraph(crumbs) : []),
        ...faqGraph(faq),
      ]);
      return;
    }

    // Неизвестный маршрут — отдаём общие метаданные главной
    applySeo({ path: '/' });
    applyJsonLd([]);
  }, [pathname, trainers, trainings, events, news, camps, directions, settings]);

  return null;
}