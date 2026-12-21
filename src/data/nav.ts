/**
 * Меню витрины.
 *
 * Живёт вне компонентов, потому что тот же список нужен шапке, футеру и
 * блокам на главной: раздел из базы, чьё название повторяет пункт меню,
 * не должен показываться вторым пунктом «О школе».
 */
export interface NavItem {
  path: string;
  label: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'О нас',
    items: [
      { path: '/about', label: 'О школе' },
      { path: '/trainers', label: 'Команда тренеров' },
      { path: '/news', label: 'Новости' },
      { path: '/news', label: 'Блог' },
    ],
  },
  {
    label: 'Направления',
    items: [
      { path: '/directions/ski', label: 'Лыжные гонки' },
      { path: '/directions/triathlon', label: 'Триатлон' },
      { path: '/directions/cycling', label: 'Велоспорт' },
      { path: '/directions/running', label: 'Бег' },
      { path: '/directions/trail', label: 'Трейлраннинг' },
      { path: '/directions/functional', label: 'Функциональная подготовка' },
    ],
  },
  {
    label: 'Кемпы',
    items: [{ path: '/camps', label: 'Кемпы (учебно-тренировочные сборы)' }],
  },
  {
    label: 'Походы',
    items: [{ path: '/directions/hiking', label: 'Все походы' }],
  },
  {
    label: 'Партнёрам',
    items: [
      { path: '/partners', label: 'Партнёрам школы' },
      { path: '/partners#partner-lead', label: 'Стать партнёром' },
    ],
  },
  {
    label: 'Вакансии',
    items: [{ path: '/vacancies', label: 'Открытые вакансии' }],
  },
  {
    label: 'Мероприятия',
    items: [{ path: '/events', label: 'Афиша стартов' }],
  },
];

/** Все пункты меню одним списком — для дедупликации динамических разделов */
export const NAV_LINKS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

/** Названия пунктов меню: раздел из базы с таким же названием считаем дублем */
export const NAV_LABELS = new Set(NAV_LINKS.map((l) => l.label));
