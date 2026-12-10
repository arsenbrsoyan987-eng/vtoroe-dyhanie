/**
 * Прайс тренировок: то, что в кабинете правит администратор.
 *
 * Данные лежат в таблице public.pricing_items. Пока таблицы нет (миграцию
 * ещё не применили), сайт показывает значения отсюда — иначе блок цен
 * просто исчез бы с витрины.
 */
import type { PricingItem } from '../types';

export const pricingSeed: PricingItem[] = [
  // ---------- Групповые тренировки ----------
  {
    id: 'group-trial',
    category: 'group',
    categoryTitle: 'Групповые тренировки',
    categoryLead:
      'Занятия в группе не более 4 человек. Группы собираем по уровню: отдельно для тех, кто впервые встаёт на лыжи, и для тех, кто уверенно стоит на лыжах и хочет расти дальше.',
    title: 'Пробная тренировка',
    duration: '90 минут',
    price: '0 ₽',
    note: 'старт групп 25.12.2026',
    points: [
      'Для тех, кто впервые встаёт на лыжи',
      'Старт групп — 25 декабря 2026',
      'Курс рассчитан на 2 недели',
      '4 групповые тренировки в курсе',
    ],
    badge: 'Бесплатно',
    highlight: false,
    sortOrder: 1,
  },
  {
    id: 'group-single',
    category: 'group',
    categoryTitle: 'Групповые тренировки',
    categoryLead: '',
    title: 'Разовая тренировка',
    duration: '90 минут',
    price: '1 700 ₽',
    note: 'разовое посещение',
    points: ['Группы по уровню подготовки', 'Оплата в день занятия'],
    badge: '',
    highlight: false,
    sortOrder: 2,
  },
  {
    id: 'group-mini',
    category: 'group',
    categoryTitle: 'Групповые тренировки',
    categoryLead: '',
    title: 'Тренировка в группе до 4 человек',
    duration: '90 минут',
    price: '2 400 ₽',
    note: 'группа до 4 человек',
    points: ['Группа не более 4 человек', 'Группы по уровню подготовки'],
    badge: '',
    highlight: false,
    sortOrder: 3,
  },
  {
    id: 'group-pack5',
    category: 'group',
    categoryTitle: 'Групповые тренировки',
    categoryLead: '',
    title: 'Абонемент на 5 тренировок',
    duration: '90 минут',
    price: '7 500 ₽',
    note: '1 500 ₽ за тренировку',
    points: ['Группа не более 4 человек', 'Группы по уровню подготовки'],
    badge: '',
    highlight: false,
    sortOrder: 4,
  },
  {
    id: 'group-pack10',
    category: 'group',
    categoryTitle: 'Групповые тренировки',
    categoryLead: '',
    title: 'Абонемент на 10 тренировок',
    duration: '90 минут',
    price: '12 000 ₽',
    note: '1 200 ₽ за тренировку',
    points: ['Группа не более 4 человек', 'Группы по уровню подготовки'],
    badge: 'Выгодно',
    highlight: true,
    sortOrder: 5,
  },

  // ---------- Индивидуальные тренировки ----------
  {
    id: 'personal-90',
    category: 'personal',
    categoryTitle: 'Индивидуальные тренировки',
    categoryLead:
      'Вся тренировка проходит один на один с тренером: программу составляем под ваши задачи, уровень и физические возможности, нагрузку регулируем по ходу занятия.',
    title: 'Персональная тренировка',
    duration: '90 минут',
    price: '5 500 ₽',
    note: '',
    points: ['Удобное для вас время', 'Программа под вашу цель', 'Выбор локации'],
    badge: '',
    highlight: false,
    sortOrder: 6,
  },
];
