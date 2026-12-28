import { CLUB } from '../data/club';

/**
 * Уведомление школы о новой заявке.
 *
 * Кабинетов на сайте больше нет, поэтому письмо — единственный канал, через
 * который заявка гарантированно доходит до тренера. Оба сервиса бесплатные
 * и не требуют своего сервера:
 *
 *  1. Web3Forms — 250 писем в месяц бесплатно, работает прямо из браузера.
 *     Нужен access key: его выдают на почту школы за минуту (web3forms.com),
 *     ключ кладём в VITE_WEB3FORMS_KEY.
 *  2. FormSubmit — без ключей вообще: первый запрос присылает на почту письмо
 *     «подтвердите адрес», после подтверждения все заявки идут на неё.
 *
 * Если ключа нет или сервис недоступен, пробуем второй вариант: заявка не
 * должна теряться из-за конфигурации.
 */

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax';

const web3formsKey = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined)?.trim() ?? '';

/** Куда приходит письмо: почта школы из club.json */
const inbox = CLUB.email;

export interface LeadEmail {
  name: string;
  phone: string;
  email?: string;
  message?: string;
  source?: string;
  trainingName?: string;
  trainingId?: string;
}

/** Человекочитаемое название источника: в письме «training» ничего не скажет */
const SOURCE_LABEL: Record<string, string> = {
  header: 'Форма в шапке сайта',
  training: 'Запись на тренировку',
  certificate: 'Подарочный сертификат',
  loyalty: 'Программа лояльности',
  corporate: 'Корпоративная программа',
  direction: 'Страница направления',
  camp: 'Учебно-тренировочный сбор',
  event: 'Мероприятие',
  vacancies: 'Вакансии',
  partners: 'Партнёрство',
  zones: 'Площадки',
};

function subject(lead: LeadEmail): string {
  const who = lead.name.trim() || 'Без имени';
  const what = lead.source ? SOURCE_LABEL[lead.source] ?? sourceLabel(lead.source) : 'Заявка с сайта';
  return `Заявка с сайта: ${what} — ${who}`;
}

/**
 * Источник заявки: базовая метка плюс рекламные параметры.
 *
 * Формы дописывают к source метки Директа («direction-ski · yandex / cpc / ski»).
 * Таблица SOURCE_LABEL знает только базовые значения, поэтому для составных
 * строк берём до «·» и метки показываем отдельно.
 */
function sourceLabel(source: string): string {
  const [base] = source.split('·');
  return SOURCE_LABEL[base.trim()] ?? base.trim();
}

/** Рекламная часть источника: пустая строка, если заявка без меток */
function attributionOf(source: string): string {
  const parts = source.split('·');
  return parts.length > 1 ? parts.slice(1).join('·').trim() : '';
}

/** Текст письма: одна и та же раскладка для обоих сервисов */
function body(lead: LeadEmail): string {
  const attribution = lead.source ? attributionOf(lead.source) : '';
  const lines = [
    'Новая заявка с сайта vtoroe-dyhanie.ru',
    '',
    `Имя: ${lead.name.trim() || '—'}`,
    `Телефон: ${lead.phone.trim() || '—'}`,
    `Email: ${lead.email?.trim() || '—'}`,
    `Источник: ${lead.source ? sourceLabel(lead.source) : '—'}`,
  ];

  // Рекламные метки — отдельной строкой: по ним видно, какая кампания
  // заплатила за заявку
  if (attribution) {
    lines.push(`Кампания: ${attribution}`);
  }

  if (lead.trainingName || lead.trainingId) {
    lines.push(`Тренировка: ${lead.trainingName ?? lead.trainingId}`);
  }

  if (lead.message?.trim()) {
    lines.push('', 'Комментарий:', lead.message.trim());
  }

  lines.push('', `Отправлено: ${new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' })} МСК`);
  return lines.join('\n');
}

/** Поля для FormSubmit: он ждёт плоский JSON без вложенности */
function formSubmitPayload(lead: LeadEmail): Record<string, string> {
  return {
    _subject: subject(lead),
    _template: 'table',
    Имя: lead.name.trim(),
    Телефон: lead.phone.trim(),
    Email: lead.email?.trim() || '',
    Источник: lead.source ? sourceLabel(lead.source) : '',
    Кампания: lead.source ? attributionOf(lead.source) : '',
    Тренировка: lead.trainingName ?? lead.trainingId ?? '',
    Комментарий: lead.message?.trim() || '',
    Сообщение: body(lead),
  };
}

async function sendViaWeb3Forms(lead: LeadEmail): Promise<boolean> {
  if (!web3formsKey) return false;

  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: web3formsKey,
      subject: subject(lead),
      from_name: 'Сайт «Второе дыхание»',
      replyto: lead.email?.trim() || undefined,
      message: body(lead),
      name: lead.name.trim(),
      phone: lead.phone.trim(),
    }),
  });

  if (!response.ok) return false;
  const result = (await response.json().catch(() => null)) as { success?: boolean } | null;
  return result?.success !== false;
}

async function sendViaFormSubmit(lead: LeadEmail): Promise<boolean> {
  const response = await fetch(`${FORMSUBMIT_ENDPOINT}/${encodeURIComponent(inbox)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(formSubmitPayload(lead)),
  });

  if (!response.ok) return false;
  const result = (await response.json().catch(() => null)) as { success?: string | boolean } | null;
  return result?.success === true || result?.success === 'true';
}

/**
 * Отправляет письмо о заявке. Возвращает true, если хотя бы один сервис
 * принял запрос: заявка уже лежит в базе, дублирование письма не критично.
 */
export async function notifyLeadByEmail(lead: LeadEmail): Promise<boolean> {
  // Пререндер и сборка без сети: писем там быть не может
  if (typeof window === 'undefined') return false;

  try {
    if (await sendViaWeb3Forms(lead)) return true;
  } catch {
    // Сервис недоступен или ключ отклонён — пробуем резервный канал
  }

  try {
    return await sendViaFormSubmit(lead);
  } catch {
    return false;
  }
}
