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
      'Группы до 10 человек. Старт курса — 13 января 2027 года. На пробной тренировке тренер оценит ваш уровень, а вы решите, подходит ли формат.',
    title: 'Пробная тренировка',
    duration: '90 минут',
    price: '2 400 ₽',
    note: 'старт 13 января 2027',
    points: [
      'Для тех, кто впервые встаёт на лыжи',
      'Старт курса — 13 января 2027',
      'Курс рассчитан на 2 недели',
      '8 тренировок в курсе',
    ],
    badge: '',
    highlight: false,
    sortOrder: 1,
  },
  {
    id: 'group-course',
    category: 'group',
    categoryTitle: 'Групповые тренировки',
    categoryLead: '',
    title: 'Курс 2 недели',
    duration: '8 тренировок',
    price: '16 500 ₽',
    note: 'абонемент',
    points: [
      'Старт — 13 января 2027',
      '8 тренировок за 2 недели',
      'Группа до 10 человек',
    ],
    badge: 'Старт 13 января',
    highlight: true,
    sortOrder: 2,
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
    points: [
      'Группа до 10 человек',
      'Для тех, кто уже скользит',
      'Оплата в день занятия',
    ],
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
    price: '7 000 ₽',
    note: '1 400 ₽ за тренировку',
    points: [
      'Действует 30 дней',
      'Группа до 10 человек',
      'Для тех, кто уже скользит',
    ],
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
    points: [
      'Действует 45 дней',
      'Группа до 10 человек',
      'Для тех, кто уже скользит',
    ],
    badge: 'Выгодно',
    highlight: false,
    sortOrder: 5,
  },

  // ---------- Персональное сопровождение ----------
  {
    id: 'personal-90',
    category: 'personal',
    categoryTitle: 'Персональное сопровождение',
    categoryLead:
      'Один на один с тренером: программу составляем под ваши задачи, уровень и физические возможности, нагрузку регулируем по ходу занятия.',
    title: 'Индивидуальная тренировочная сессия',
    duration: '90 минут',
    price: '6 000 ₽',
    note: '',
    points: ['Удобное для вас время', 'Программа под вашу цель', 'Выбор локации'],
    badge: '',
    highlight: false,
    sortOrder: 6,
  },
  {
    id: 'personal-plan',
    category: 'personal',
    categoryTitle: 'Персональное сопровождение',
    categoryLead: '',
    title: 'Разработка и ведение плана',
    duration: 'план на неделю и более',
    price: '12 000 ₽',
    note: 'включая сессию',
    points: [
      'План тренировок на неделю и более',
      'Ведение и корректировка плана',
      'Одна индивидуальная тренировочная сессия',
    ],
    badge: '',
    highlight: false,
    sortOrder: 7,
  },
];