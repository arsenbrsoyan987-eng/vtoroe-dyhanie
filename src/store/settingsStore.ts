import { useSyncExternalStore } from 'react';
import { supabase } from '../lib/supabase';
import { CLUB } from '../data/club';
import { FALLBACK_TITLE, FALLBACK_DESCRIPTION, setSiteIdentity } from '../lib/seo';

/**
 * Настройки сайта: ключ → значение.
 *
 * Раньше названия школы, контакты и тексты секций были зашиты в коде
 * (club.ts, index.html, компоненты Hero/About/CTA). Любое изменение
 * требовало коммита и пересборки. Теперь администратор может править
 * всё из кабинета, и изменения видны сразу.
 */

/** Из CLUB настраиваются только текстовые поля: массивы и объект владельца — нет */
const CLUB_TEXT_KEYS = Object.keys(CLUB).filter(
  (k) => typeof CLUB[k as keyof typeof CLUB] === 'string'
) as (keyof typeof CLUB)[];

const EXTRA_KEYS = [
  'siteName',
  'siteTitle',
  'siteDescription',
  'heroTitle',
  'heroSubtitle',
  'heroButton',
  'heroBackground',
  'aboutTitle',
  'aboutSubtitle',
  'aboutText1',
  'aboutText2',
  'aboutText3',
  'aboutImage',
  'ctaTitle',
  'ctaSubtitle',
  'ctaButton',
  'ctaBackground',
  'phones',
  'ogImage',
  'ownerName',
  'ownerRole',
  'ownerEmail',
  'ownerPhone',
  'galleryImages',
  'logoUrl',
  'logoAlt',
  'logoDescriptor',
  'accentColor',
  'accentBlue',
  'socialVk',
  'socialYoutube',
  'socialInstagram',
  'socialMax',
  'footerText',
  'testimonialsTitle',
  'testimonialsSubtitle',
] as const;

export type SettingKey = (typeof CLUB_TEXT_KEYS)[number] | (typeof EXTRA_KEYS)[number];

/** Все известные ключи — и те, что ещё не записаны в базу */
export const SETTING_KEYS: SettingKey[] = [...CLUB_TEXT_KEYS, ...EXTRA_KEYS];

interface SettingRow {
  key: string;
  value: string;
}

const COLUMNS = 'key,value';

/** Тексты блока «О школе» — их правит администратор, в коде это только отправная точка */
const ABOUT_TEXT_1 = [
  'Наше главное богатство — это здоровье и энергия. Тренеры нашей школы помогут приумножить их.',
  'Школа «Второе дыхание» — это школа циклических видов спорта. Мы — команда единомышленников, марафонцев и триатлонистов. Создаём условия и проводим тренировки по лыжным гонкам, триатлону, трейлраннингу, бегу и функциональной подготовке атлета.',
  'Наши тренировки проходят на всех известных и популярных локациях Москвы и Подмосковья. Мы рады видеть в своей школе как абсолютных новичков — делать вместе первые шаги и бежать первую гонку, так и атлетов со спортивным прошлым, желающих подтянуть технику и подготовиться к ответственному старту.',
].join('\n\n');
const ABOUT_TEXT_2 =
  'Ценностью школы является то, чтобы каждый ученик от тренировки получал теплоту любви, легкость в темпе и эйфорию от жизни. Миссия школы состоит в том, чтобы через системные осознанные тренировки ученик-атлет бережно, с любовью, гармонично прокачивал свое тело и разум и дарил любовь ближнему через спорт.';
/**
 * Приоритеты школы: первая строка — подпись, остальные — пункты столбиком.
 * Список, а не сплошной текст, потому что четыре равноценных пункта в абзаце
 * читаются как одна длинная оговорка.
 */
const ABOUT_TEXT_3 = [
  'Приоритеты школы:',
  'влюбить ученика в спорт',
  'формирование у ученика спортивного воспитания',
  'качественная проработка учеником своего тела без ущерба для здоровья',
  'получение удовольствия, заряда бодрости и позитива от тренировки',
].join('\n');

function getDefaultValue(key: SettingKey): string {
  if (key === 'phones') return CLUB.phones.join('\n');
  if (CLUB_TEXT_KEYS.includes(key as keyof typeof CLUB)) {
    return CLUB[key as keyof typeof CLUB] as string;
  }
  if (key === 'siteName') return CLUB.name;
  if (key === 'siteTitle') return FALLBACK_TITLE;
  if (key === 'siteDescription') return FALLBACK_DESCRIPTION;
  if (key === 'heroTitle') return 'Второе дыхание — больше, чем спорт';
  if (key === 'heroSubtitle') return 'Скользим на лыжах, вкручиваем на вели, не боимся открытой воды, поднимаемся высоко в горы и становимся сильнее вместе';
  if (key === 'heroButton') return 'Выбрать направление';
  if (key === 'heroBackground') return '/images/hero.svg';
  if (key === 'aboutTitle') return 'Движение — это жизнь';
  if (key === 'aboutSubtitle') return 'О школе';
  if (key === 'aboutText1') return ABOUT_TEXT_1;
  if (key === 'aboutText2') return ABOUT_TEXT_2;
  if (key === 'aboutText3') return ABOUT_TEXT_3;
  if (key === 'aboutImage') return '/images/about.svg';
  if (key === 'ctaTitle') return 'Как записаться на тренировку';
  if (key === 'ctaSubtitle') return 'Если вы хотите записаться на индивидуальную или групповую тренировку, вы можете выбрать тренера на сайте и записаться к нему лично либо оставить заявку у администратора.';
  if (key === 'ctaButton') return 'Выбрать тренера';
  if (key === 'ctaBackground') return '/images/cta.svg';
  if (key === 'ownerName') return CLUB.owner.name;
  if (key === 'ownerRole') return CLUB.owner.role;
  if (key === 'ownerEmail') return CLUB.owner.email;
  if (key === 'ownerPhone') return CLUB.owner.phone;
  if (key === 'ogImage') return '/og-image.jpg';
  if (key === 'logoUrl') return '/logo.jpg';
  if (key === 'logoAlt') return 'Логотип школы «Второе дыхание»';
  if (key === 'logoDescriptor') return 'Дыши движением';
  if (key === 'testimonialsTitle') return 'Голоса школы';
  if (key === 'testimonialsSubtitle') return 'Истории';
  if (key === 'footerText') return '';
  if (key === 'socialVk') return '';
  if (key === 'socialYoutube') return '';
  if (key === 'socialInstagram') return '';
  if (key === 'socialMax') return '';
  if (key === 'galleryImages') return '';
  // Дефолтные цвета оставим пустыми — они берутся из Tailwind @theme.
  return '';
}

const listeners = new Set<() => void>();
let cache: Record<string, string> | null = null;
let started = false;
let channel: ReturnType<typeof supabase.channel> | null = null;

function defaultMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const key of SETTING_KEYS) map[key] = getDefaultValue(key);
  return map;
}

function getCache(): Record<string, string> {
  if (!cache) cache = defaultMap();
  return cache;
}

function emit() {
  listeners.forEach((l) => l());
}

/**
 * Переносит название и SEO-тексты в lib/seo: метатеги строятся именно там,
 * а дублировать формулы заголовка в двух местах нельзя.
 */
function syncSeoFromSettings(values: Record<string, string>) {
  setSiteIdentity(
    values.siteName || CLUB.name,
    values.siteTitle || FALLBACK_TITLE,
    values.siteDescription || FALLBACK_DESCRIPTION,
    values.ogImage || '/og-image.jpg'
  );
}

/**
 * Читает настройки из базы. Ключ, которого в базе нет, остаётся со значением
 * из кода: иначе пустая таблица обнулила бы все тексты на сайте.
 */
export async function reloadSettings(): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from('site_settings')
    .select(COLUMNS);

  if (error) throw error;
  cache = defaultMap();
  for (const row of (data as SettingRow[])) {
    cache[row.key] = row.value;
  }
  syncSeoFromSettings(cache);
  emit();
  return cache;
}

function ensureStarted() {
  if (started) return;
  started = true;

  void reloadSettings().catch(() => {
    /* нет сети — используем значения по умолчанию */
  });

  channel = supabase
    .channel('settings-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => {
      void reloadSettings().catch(() => {});
    })
    .subscribe();
}

function subscribe(listener: () => void) {
  ensureStarted();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSettings(): Record<string, string> {
  ensureStarted();
  return getCache();
}

export const settingsStore = {
  get: getSettings,
  getOne: (key: SettingKey): string => getCache()[key] || getDefaultValue(key),
  /**
   * `key` — первичный ключ таблицы, поэтому upsert сам решает, вставлять
   * строку или обновлять: отдельный фильтр здесь не нужен и ломал бы запрос.
   */
  update: async (key: SettingKey, value: string): Promise<void> => {
    const { error } = await supabase.from('site_settings').upsert({ key, value });
    if (error) throw error;
    await reloadSettings();
  },
  reset: () => {
    if (channel) supabase.removeChannel(channel);
    channel = null;
    started = false;
    cache = null;
    emit();
  },
};

export function useSettings(): Record<string, string> {
  return useSyncExternalStore(subscribe, getSettings, getSettings);
}

export function useSetting(key: SettingKey): string {
  const settings = useSettings();
  // Пустая строка в базе равносильно «не заполнено»: берём текст из кода,
  // иначе случайный seed или удалённый админом текст обнулял целые блоки сайта.
  return settings[key] || getDefaultValue(key);
}

/**
 * Многострочное значение (телефоны) как список для `.map()`.
 *
 * Пустая строка в базе означает «списка нет» — тогда берём значение из кода,
 * иначе футер остался бы без контактов до первого сохранения в админке.
 */
export function useSettingList(key: SettingKey): string[] {
  const settings = useSettings();
  const raw = settings[key] || getDefaultValue(key);
  const items = raw.split('\n').map((s) => s.trim()).filter(Boolean);
  return items.length > 0 ? items : [];
}
