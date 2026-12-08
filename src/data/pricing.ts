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
      'Командный дух и поддержка — атмосфера групповых занятий. Можно найти друзей и партнёров по тренировкам.',
    title: 'Пробная тренировка',
    duration: '90 минут',
    price: '900 ₽',
    note: '',
    points: ['Действует в день записи', 'Подбор группы по уровню'],
    badge: '',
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
    price: '1 800 ₽',
    note: '',
    points: ['Действует в день записи', 'Группы по уровню'],
    badge: '',
    highlight: false,
    sortOrder: 2,
  },
  {
    id: 'group-pack5',
    category: 'group',
    categoryTitle: 'Групповые тренировки',
    categoryLead: '',
    title: 'Абонемент на 5 тренировок',
    duration: '90 минут',
    price: '8 000 ₽',
    note: '45 дней',
    points: ['45 дней — срок действия', 'Группы по уровню'],
    badge: '',
    highlight: false,
    sortOrder: 3,
  },
  {
    id: 'group-pack10',
    category: 'group',
    categoryTitle: 'Групповые тренировки',
    categoryLead: '',
    title: 'Абонемент на 10 тренировок',
    duration: '90 минут',
    price: '14 000 ₽',
    note: '2 месяца',
    points: ['2 месяца — срок действия', 'Группы по уровню'],
    badge: 'Выгодно',
    highlight: true,
    sortOrder: 4,
  },

  // ---------- Индивидуальные тренировки ----------
  {
    id: 'personal-90',
    category: 'personal',
    categoryTitle: 'Индивидуальные тренировки',
    categoryLead:
      'Составим программу под ваши задачи, уровень и физические возможности — вся тренировка проходит один на один с тренером.',
    title: 'Разовая тренировка',
    duration: '90 минут',
    price: '5 000 ₽',
    note: '',
    points: ['Удобное для вас время', 'Выбор локации'],
    badge: '',
    highlight: false,
    sortOrder: 5,
  },
  {
    id: 'personal-60',
    category: 'personal',
    categoryTitle: 'Индивидуальные тренировки',
    categoryLead: '',
    title: 'Разовая тренировка',
    duration: '60 минут',
    price: '4 500 ₽',
    note: '',
    points: ['Удобное для вас время', 'Выбор локации'],
    badge: '',
    highlight: false,
    sortOrder: 6,
  },

  // ---------- Тренировки в паре ----------
  {
    id: 'pair-60',
    category: 'pair',
    categoryTitle: 'Тренировки в паре',
    categoryLead:
      'Совместные тренировки сближают: близкий человек станет опорой и поддержит там, где упражнение даётся с трудом.',
    title: 'Два человека',
    duration: '60 минут',
    price: '6 500 ₽',
    note: '',
    points: ['Удобное для вас время', 'Выбор локации'],
    badge: '',
    highlight: false,
    sortOrder: 7,
  },
  {
    id: 'pair-90',
    category: 'pair',
    categoryTitle: 'Тренировки в паре',
    categoryLead: '',
    title: 'Два человека',
    duration: '90 минут',
    price: '7 500 ₽',
    note: '',
    points: ['Удобное для вас время', 'Выбор локации'],
    badge: '',
    highlight: false,
    sortOrder: 8,
  },

  // ---------- Индивидуальный план ----------
  {
    id: 'plan-month',
    category: 'plan',
    categoryTitle: 'Индивидуальный тренировочный план',
    categoryLead:
      'Персональная программа подготовки с учётом уровня, графика и спортивных целей — от поддержания формы до подготовки к марафонам и соревнованиям.',
    title: 'Ежемесячный план тренировок',
    duration: 'стоимость за 1 месяц работы',
    price: '12 000 ₽',
    note: 'за месяц',
    points: [
      'План с учётом уровня подготовки и целей',
      'Корректировка тренировок по ходу подготовки',
    ],
    badge: '',
    highlight: false,
    sortOrder: 9,
  },
];