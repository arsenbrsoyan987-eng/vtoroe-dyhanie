/**
 * Разметка schema.org для страниц витрины.
 *
 * В index.html разметка организации одна — она работает только на главной.
 * Остальные страницы отдаём поисковикам со своей разметкой: хлебные крошки
 * (путь к странице в сниппете), FAQ (вопросы прямо в выдаче), Person (тренеры),
 * Event (сборы и мероприятия школы).
 *
 * Блок всегда один на страницу: applySeo вызывается на смену маршрута, поэтому
 * старую разметку удаляем перед записью новой — иначе крошки и FAQ предыдущей
 * страницы остались бы в HTML.
 */

import type { Camp, Event, Trainer } from '../types';
import { CLUB } from '../data/club';
import { isPlaceholder, realValue } from './placeholder';

const SITE_URL = 'https://vtoroe-dyhanie.ru';
const ATTR = 'data-seo-ld';

export interface Crumb {
  label: string;
  path?: string;
}

export interface FaqEntry {
  q: string;
  a: string;
}

/** Ссылка на страницу с завершающим слэшем — как её отдаёт GitHub Pages */
function pageUrl(path: string): string {
  if (path === '/' || path.endsWith('/')) return `${SITE_URL}${path}`;
  return `${SITE_URL}${path}/`;
}

function absoluteUrl(value: string): string {
  if (!value) return '';
  return value.startsWith('http') ? value : `${SITE_URL}${value}`;
}

/** Номер в международном формате: schema.org не принимает «+7 916 952-25-10» */
function phoneE164(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('8') ? `+7${digits.slice(1)}` : `+${digits}`;
}

/**
 * Цена из карточки («от 65 000 ₽», «27 000 ₽») в Offer.
 * Offer.price принимает только число, поэтому вытаскиваем цифры;
 * «Бесплатно для участников» цифр не содержит — блок цены опускаем.
 */
function offerFrom(price: string): Record<string, unknown> {
  const digits = realValue(price).replace(/\D/g, '');
  if (!digits) return {};
  return { offers: { '@type': 'Offer', price: digits, priceCurrency: 'RUB' } };
}

function breadcrumbNode(crumbs: Crumb[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.label,
      ...(crumb.path ? { item: pageUrl(crumb.path) } : {}),
    })),
  };
}

function faqNode(items: FaqEntry[]): Record<string, unknown> | null {
  const mainEntity = items
    .map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    }))
    .filter((item) => !isPlaceholder(item.name) && !isPlaceholder(item.acceptedAnswer.text));
  return mainEntity.length > 0 ? { '@type': 'FAQPage', mainEntity } : null;
}

/** Тренер: имя, специализация, квалификация и карточка в выдаче по человеку */
export function trainerNode(trainer: Trainer): Record<string, unknown> | null {
  const name = realValue(trainer.name);
  if (!name) return null;

  const qualifications = trainer.certifications.map(realValue).filter(Boolean);

  return {
    '@type': 'Person',
    name,
    jobTitle: 'Тренер',
    ...(realValue(trainer.specialization)
      ? { description: realValue(trainer.specialization) }
      : {}),
    ...(qualifications.length > 0 ? { knowsAbout: qualifications } : {}),
    ...(trainer.photo ? { image: absoluteUrl(trainer.photo) } : {}),
    url: pageUrl(`/trainers/${trainer.id}`),
    ...(realValue(trainer.phone) ? { telephone: phoneE164(realValue(trainer.phone)) } : {}),
    ...(realValue(trainer.email) ? { email: realValue(trainer.email) } : {}),
    worksFor: {
      '@type': 'SportsOrganization',
      name: CLUB.fullName,
      url: SITE_URL,
    },
  };
}

/** Сбор: даты, место и цена — карточка события в поиске и в картах */
export function campNode(camp: Camp): Record<string, unknown> | null {
  const name = realValue(camp.name);
  if (!name) return null;

  const image = absoluteUrl(camp.images[0] ?? camp.image ?? '');

  return {
    '@type': 'Event',
    name,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    ...(realValue(camp.description) ? { description: realValue(camp.description) } : {}),
    startDate: camp.startDate,
    ...(camp.endDate ? { endDate: camp.endDate } : {}),
    ...(realValue(camp.location)
      ? { location: { '@type': 'Place', name: realValue(camp.location) } }
      : {}),
    ...(image ? { image } : {}),
    url: pageUrl(`/camps/${camp.id}`),
    organizer: { '@type': 'Organization', name: CLUB.fullName, url: SITE_URL },
    ...offerFrom(camp.price),
  };
}

/** Мероприятие школы: дата, время, место и стоимость */
export function eventNode(event: Event): Record<string, unknown> | null {
  const name = realValue(event.name);
  if (!name) return null;

  const images = event.images.map(absoluteUrl).filter(Boolean);

  return {
    '@type': 'Event',
    name,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    ...(realValue(event.description) ? { description: realValue(event.description) } : {}),
    startDate: event.time ? `${event.date}T${event.time}` : event.date,
    ...(realValue(event.location)
      ? { location: { '@type': 'Place', name: realValue(event.location) } }
      : {}),
    ...(images.length > 0 ? { image: images } : {}),
    url: pageUrl(`/events/${event.id}`),
    organizer: { '@type': 'Organization', name: CLUB.fullName, url: SITE_URL },
    ...offerFrom(event.price),
  };
}

/** Разметка страницы: хлебные крошки плюс то, что показывает страница */
export function applyJsonLd(nodes: unknown[]): void {
  document.head.querySelectorAll(`script[${ATTR}]`).forEach((el) => el.remove());
  const graph = nodes.filter(Boolean);
  if (graph.length === 0) return;

  const script = document.createElement('script');
  script.setAttribute(ATTR, '');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
  document.head.appendChild(script);
}

/** Узлы только с хлебными крошками: для разделов без своей разметки */
export function breadcrumbGraph(crumbs: Crumb[]): unknown[] {
  return [breadcrumbNode(crumbs)];
}

/** Узел FAQ: ответы уже видимы на странице, разметка дублирует их для сниппета */
export function faqGraph(items: FaqEntry[] | undefined): unknown[] {
  const node = items ? faqNode(items) : null;
  return node ? [node] : [];
}