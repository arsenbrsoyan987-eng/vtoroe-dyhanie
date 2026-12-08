export interface Direction {
  id: string;
  name: string;
  nameShort: string;
  description: string;
  fullDescription: string;
  icon: string;
  imageUrl: string;
  suitableFor: string[];
  requiredEquipment: string[];
  level: string;
}

export type TrainingFormat = 'group' | 'individual';

export interface Training {
  id: string;
  name: string;
  directionId: string;
  directionName: string;
  date: string;
  time: string;
  location: string;
  trainer: string;
  trainerId: string;
  duration: string;
  level: string;
  spotsAvailable: number;
  description: string;
  equipment: string[];
  image: string;
  /** 'group' | 'individual' */
  format: TrainingFormat;
  priceGroup: string;
  priceIndividual: string;
}

/** Регистрация на тренировку */
export interface Registration {
  id: string;
  userId: string;
  trainingId: string;
  status: 'confirmed' | 'waitlist' | 'cancelled';
  attended: boolean;
  /** Для индивидуальной тренировки — выбранный тренер */
  selectedTrainerId: string;
  /** Для индивидуальной тренировки — выбранное направление */
  selectedDirectionId: string;
  registeredAt: string;
}

export interface Trainer {
  id: string;
  name: string;
  photo: string;
  specialization: string;
  experience: string;
  biography: string;
  directions: string[];
  certifications: string[];
  phone: string;
  email: string;
}

export interface Event {
  id: string;
  name: string;
  category: EventCategory;
  date: string;
  time: string;
  location: string;
  description: string;
  fullDescription: string;
  images: string[];
  registrationOpen: boolean;
  registrationDeadline: string;
  price: string;
  requirements: string[];
}

export type EventCategory =
  | 'training'
  | 'competition'
  | 'hike'
  | 'camp'
  | 'public';

export interface Route {
  id: string;
  name: string;
  type: RouteType;
  image: string;
  distance: string;
  elevation: string;
  duration: string;
  difficulty: RouteDifficulty;
  description: string;
  startPoint: string;
  mapUrl?: string;
  gpxUrl?: string;
}

export type RouteType = 'running' | 'trail' | 'cycling' | 'hiking';
export type RouteDifficulty = 'easy' | 'medium' | 'hard' | 'extreme';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  date: string;
  category: string;
  image: string;
  /** id автора: тренер может править только свои новости */
  authorId?: string;
  authorName?: string;
}

/** Тренировочный сбор: публикует только владелец школы */
export interface Camp {
  id: string;
  name: string;
  location: string;
  /** Дата начала, YYYY-MM-DD */
  startDate: string;
  /** Дата окончания; пусто — однодневный сбор */
  endDate?: string;
  description: string;
  fullDescription: string;
  price: string;
  program: string[];
  includes: string[];
  image: string;
  images: string[];
  registrationOpen: boolean;
  contact: string;
  published: boolean;
}

/** Фото с прошедшей тренировки */
export interface TrainingPhoto {
  id: string;
  trainingId: string;
  url: string;
  caption: string;
  authorId?: string;
  authorName: string;
  createdAt: string;
}

export interface SportResult {
  id: string;
  athleteName: string;
  event: string;
  date: string;
  discipline: string;
  result: string;
  place: string;
  protocolUrl?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  photo: string;
  text: string;
  achievement: string;
  direction: string;
}

/** Позиция прайса: тариф, абонемент или план подготовки */
export interface PricingItem {
  id: string;
  /** Ключ блока: group | personal | pair | plan — порядок задаёт sort_order */
  category: string;
  /** Заголовок блока, берётся из первой позиции блока */
  categoryTitle: string;
  /** Вводный текст блока; пустая строка — блок без пояснения */
  categoryLead: string;
  title: string;
  /** Длительность или примечание к формату: «90 минут» */
  duration: string;
  /** Цена как текст: «1 800 ₽» — администратор пишет как хочет */
  price: string;
  /** Короткая подпись у цены: «45 дней», «за месяц» */
  note: string;
  points: string[];
  /** Лента над карточкой: «Выгодно» */
  badge: string;
  /** Карточка выделена тёмным фоном */
  highlight: boolean;
  sortOrder: number;
}
