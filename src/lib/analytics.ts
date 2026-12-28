/**
 * События Яндекс.Метрики.
 *
 * Счётчик подключён в index.html (id 115246079) и создаёт массив `ym` в
 * window. Типа `ym` в проекте нет, поэтому вызовы идут через собственный
 * интерфейс: так не нужно тянуть @types/yandex-metrika ради двух методов.
 *
 * Цели в Метрике заводятся вручную — список в README, раздел «Аналитика».
 * Без них реклама не понимает, какая кампания приносит заявки.
 */

const COUNTER_ID = 115246079;

interface YmCounter {
  (id: number, action: 'reachGoal', target: string, params?: Record<string, string | number>): void;
}

declare global {
  interface Window {
    ym?: YmCounter;
  }
}

/**
 * Отправляет событие, если счётчик успел загрузиться.
 *
 * Метрика грузится асинхронно: при быстрой отправке формы её ещё может не
 * быть в window. Тогда событие теряется — это допустимо, лучше, чем ждать
 * счётчика ценой задержки в интерфейсе.
 */
export function trackGoal(goal: string, params?: Record<string, string | number>): void {
  window.ym?.(COUNTER_ID, 'reachGoal', goal, params);
}

/**
 * Событие на клик по ссылке: телефон, почта, Telegram.
 *
 * Возвращает обработчик для onClick — вызов не должен мешать переходу
 * по ссылке, поэтому ошибок он не выбрасывает.
 */
export function trackLinkClick(goal: string, label: string) {
  return () => trackGoal(goal, { label });
}