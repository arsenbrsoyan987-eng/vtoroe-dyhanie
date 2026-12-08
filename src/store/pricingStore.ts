/**
 * Прайс тренировок: реактивное хранилище поверх Supabase.
 *
 * Если таблица pricing_items ещё не создана (миграцию не применили),
 * store отдаёт seed из src/data/pricing.ts — блок цен не исчезнет.
 */
import { useSyncExternalStore } from 'react';
import { supabase } from '../lib/supabase';
import { pricingSeed } from '../data/pricing';
import type { PricingItem } from '../types';

interface PricingRow {
  id: string;
  category: string;
  category_title: string;
  category_lead: string;
  title: string;
  duration: string;
  price: string;
  note: string;
  points: string[];
  badge: string;
  highlight: boolean;
  sort_order: number;
}

const COLUMNS =
  'id,category,category_title,category_lead,title,duration,price,note,points,badge,highlight,sort_order';

function fromRow(row: PricingRow): PricingItem {
  return {
    id: row.id,
    category: row.category,
    categoryTitle: row.category_title,
    categoryLead: row.category_lead,
    title: row.title,
    duration: row.duration,
    price: row.price,
    note: row.note,
    points: row.points ?? [],
    badge: row.badge,
    highlight: row.highlight,
    sortOrder: row.sort_order,
  };
}

const listeners = new Set<() => void>();
/**
 * Один и тот же массив для всех вызовов.
 *
 * useSyncExternalStore сравнивает снапшоты по ссылке: если возвращать
 * `[...pricingSeed]`, каждая проверка даёт «новые данные», React уходит
 * в бесконечный ре-рендер и падает с ошибкой «Maximum update depth exceeded».
 */
const SEED: PricingItem[] = pricingSeed;
let cache: PricingItem[] | null = null;
let started = false;
let channel: ReturnType<typeof supabase.channel> | null = null;
/**
 * true, когда показать пришлось значения из сборки: таблицы в базе нет или
 * запрос не прошёл. Админке это важно — без таблицы правки не сохранятся,
 * и об этом нужно сказать прямо, а не показывать «успешно сохранено».
 */
let usingSeed = false;

function emit() {
  listeners.forEach((l) => l());
}

export function pricingUsesSeed(): boolean {
  return usingSeed;
}

export async function reloadPricing(): Promise<PricingItem[]> {
  const { data, error } = await supabase
    .from('pricing_items')
    .select(COLUMNS)
    .order('sort_order', { ascending: true });

  if (error) {
    /** Таблицы ещё нет — показываем прайс из сборки, чтобы блок не исчез */
    usingSeed = true;
    cache = SEED;
    emit();
    return cache;
  }
  /**
   * Пустая таблица — это не «нет данных», а «администратор всё удалил»:
   * отдаём пустой список, иначе удалённые цены продолжали бы висеть на сайте.
   * Заполнить прайс заново можно кнопкой «Заполнить примером» в админке.
   */
  usingSeed = false;
  cache = (data as PricingRow[] | undefined)?.map(fromRow) ?? [];
  emit();
  return cache;
}

function ensureStarted() {
  if (started) return;
  started = true;

  void reloadPricing().catch(() => {
    /* нет сети — seed останется */
  });

  channel = supabase
    .channel('pricing-live')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'pricing_items' },
      () => { void reloadPricing().catch(() => {}) }
    )
    .subscribe();
}

function subscribe(listener: () => void) {
  ensureStarted();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getPricing(): PricingItem[] {
  ensureStarted();
  return cache ?? SEED;
}

export const pricingStore = {
  get: getPricing,
  reload: reloadPricing,
  create: async (input: Partial<PricingItem>): Promise<PricingItem> => {
    const now = new Date().toISOString();
    const id = 'price-' + Date.now();
    const row: Record<string, unknown> = {
      id,
      category: input.category ?? '',
      category_title: input.categoryTitle ?? '',
      category_lead: input.categoryLead ?? '',
      title: input.title ?? '',
      duration: input.duration ?? '',
      price: input.price ?? '',
      note: input.note ?? '',
      points: input.points ?? [],
      badge: input.badge ?? '',
      highlight: input.highlight ?? false,
      sort_order: 0,
      created_at: now,
      updated_at: now,
    };
    const { data: existing } = await supabase
      .from('pricing_items')
      .select('id', { count: 'exact' });
    row.sort_order = input.sortOrder ?? (existing?.length ?? 0) + 1;

    const { error } = await supabase.from('pricing_items').insert(row);
    if (error) throw error;
    await reloadPricing();
    return { ...row, ...input } as PricingItem;
  },
  update: async (id: string, patch: Partial<PricingItem>): Promise<void> => {
    /** camelCase из формы → имена колонок в базе */
    const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.category !== undefined) row.category = patch.category;
    if (patch.categoryTitle !== undefined) row.category_title = patch.categoryTitle;
    if (patch.categoryLead !== undefined) row.category_lead = patch.categoryLead;
    if (patch.title !== undefined) row.title = patch.title;
    if (patch.duration !== undefined) row.duration = patch.duration;
    if (patch.price !== undefined) row.price = patch.price;
    if (patch.note !== undefined) row.note = patch.note;
    if (patch.points !== undefined) row.points = patch.points;
    if (patch.badge !== undefined) row.badge = patch.badge;
    if (patch.highlight !== undefined) row.highlight = patch.highlight;
    if (patch.sortOrder !== undefined) row.sort_order = patch.sortOrder;

    const { error } = await supabase.from('pricing_items').update(row).eq('id', id);
    if (error) throw error;
    await reloadPricing();
  },
  remove: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from('pricing_items')
      .delete()
      .eq('id', id);
    if (error) throw error;
    await reloadPricing();
  },
  reset: () => {
    if (channel) supabase.removeChannel(channel);
    channel = null;
    started = false;
    cache = null;
    emit();
  },
};

export function usePricing(): PricingItem[] {
  return useSyncExternalStore(subscribe, getPricing, getPricing);
}
