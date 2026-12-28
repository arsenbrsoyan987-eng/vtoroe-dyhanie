/**
 * Метки рекламных кампаний в заявке.
 *
 * Директ приводит посетителя на страницу с `?utm_source=yandex&utm_campaign=ski`.
 * Без переноса этих параметров в заявку в отчётах видно только клики, но не
 * заявки: нельзя понять, какая кампания приносит записи, а какая жжёт бюджет.
 *
 * Метки запоминаем в sessionStorage: посетитель часто уходит с посадочной
 * страницы на другую и отправляет форму уже там — к этому моменту в адресе
 * UTM-параметров уже нет.
 */

const STORAGE_KEY = 'vd:attribution';

/** Параметры, которые имеет смысл сохранять: остальное — шум аналитики */
const TRACKED = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid', 'gclid'];

export interface Attribution {
  /** Значения меток как пришли: для отчётов и выгрузок */
  params: Record<string, string>;
  /** Компактная строка для поля source: «yandex / cpc / ski» */
  label: string;
  /** Когда посетитель впервые пришёл с метками (ISO) */
  firstSeen: string;
}

function parse(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const found: Record<string, string> = {};
  for (const key of TRACKED) {
    const value = params.get(key)?.trim();
    if (value) found[key] = value.slice(0, 120);
  }
  return found;
}

/**
 * Возвращает метки текущей сессии.
 *
 * Вызывается при каждом переходе: если в адресе есть новые UTM, они
 * перезаписывают сохранённые (последний клик важнее первого — так считает
 * и сам Директ в отчётах по конверсиям).
 */
export function readAttribution(): Attribution | null {
  if (typeof window === 'undefined') return null;

  const fromUrl = parse(window.location.search);
  if (Object.keys(fromUrl).length > 0) {
    const previous = load();
    const next: Attribution = {
      params: fromUrl,
      label: [fromUrl.utm_source, fromUrl.utm_medium, fromUrl.utm_campaign]
        .filter(Boolean)
        .join(' / '),
      firstSeen: previous?.firstSeen ?? new Date().toISOString(),
    };
    save(next);
    return next;
  }

  return load();
}

function load(): Attribution | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Attribution;
    return parsed?.params ? parsed : null;
  } catch {
    return null;
  }
}

function save(value: Attribution): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Приватный режим или переполненное хранилище: метки просто не переживут
    // переход между страницами — заявка всё равно уйдёт, просто без UTM.
  }
}

/**
 * Поле `source` для заявки: базовая метка страницы плюс рекламные параметры.
 *
 * Пример: `direction-ski · yandex / cpc / ski`.
 * Если рекламных меток нет, возвращает исходную строку без изменений.
 */
export function sourceWithAttribution(base: string): string {
  const attribution = readAttribution();
  if (!attribution?.label) return base;
  return `${base} · ${attribution.label}`.slice(0, 200);
}
