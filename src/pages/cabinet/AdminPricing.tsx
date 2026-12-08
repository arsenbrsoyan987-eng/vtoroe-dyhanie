import { useMemo, useState } from 'react';
import { pricingStore, pricingUsesSeed, usePricing } from '../../store/pricingStore';
import { pricingSeed } from '../../data/pricing';
import { useToast } from '../../context/ToastContext';
import {
  ActionButton,
  EmptyState,
  PageHeader,
  Panel,
  PanelTitle,
  fieldClass,
  labelClass,
} from '../../components/cabinet/ui';
import { X } from 'lucide-react';
import type { PricingItem } from '../../types';

/**
 * Форма позиции прайса.
 *
 * points редактируются по строке — так же, как снаряжение в направлениях:
 * администратору не нужно думать про JSON и кавычки.
 */
const EMPTY_FORM = {
  category: 'group',
  categoryTitle: '',
  categoryLead: '',
  title: '',
  duration: '',
  price: '',
  note: '',
  points: '',
  badge: '',
  highlight: false,
};

type FormState = typeof EMPTY_FORM;

/** Подсказки по блокам: ключ → подпись в select */
const CATEGORY_HINTS: Record<string, string> = {
  group: 'Групповые тренировки',
  personal: 'Индивидуальные тренировки',
  pair: 'Тренировки в паре',
  plan: 'Индивидуальный тренировочный план',
};

/** Порядок блоков на витрине — тот же, что в компоненте Pricing */
const CATEGORY_ORDER = ['group', 'personal', 'pair', 'plan'];

export default function AdminPricing() {
  const items = usePricing();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const sorted = useMemo(
    () => [...items].sort((a, b) => a.sortOrder - b.sortOrder),
    [items]
  );

  /** Группируем для вывода таблицы: заголовок блока берём из первой позиции */
  const blocks = useMemo(() => {
    const byCat = new Map<string, PricingItem[]>();
    for (const item of sorted) {
      const list = byCat.get(item.category);
      if (list) list.push(item);
      else byCat.set(item.category, [item]);
    }
    const known = CATEGORY_ORDER.filter((c) => byCat.has(c));
    const extra = [...byCat.keys()].filter((c) => !CATEGORY_ORDER.includes(c));
    return [...known, ...extra].map((category) => ({
      category,
      title:
        byCat.get(category)?.find((i) => i.categoryTitle)?.categoryTitle ??
        CATEGORY_HINTS[category] ??
        category,
      list: byCat.get(category) ?? [],
    }));
  }, [sorted]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setOpen(true);
  };

  const openEdit = (item: PricingItem) => {
    setForm({
      category: item.category,
      categoryTitle: item.categoryTitle,
      categoryLead: item.categoryLead,
      title: item.title,
      duration: item.duration,
      price: item.price,
      note: item.note,
      points: item.points.join('\n'),
      badge: item.badge,
      highlight: item.highlight,
    });
    setEditingId(item.id);
    setOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = async () => {
    if (!form.title.trim() || !form.price.trim()) {
      toast('Укажите название и цену', 'error');
      return;
    }
    const payload = {
      category: form.category.trim() || 'group',
      categoryTitle: form.categoryTitle.trim(),
      categoryLead: form.categoryLead.trim(),
      title: form.title.trim(),
      duration: form.duration.trim(),
      price: form.price.trim(),
      note: form.note.trim(),
      points: form.points.split('\n').map((s) => s.trim()).filter(Boolean),
      badge: form.badge.trim(),
      highlight: form.highlight,
    };
    try {
      if (editingId) {
        await pricingStore.update(editingId, payload);
        toast('Цена обновлена');
      } else {
        await pricingStore.create(payload);
        toast('Позиция добавлена');
      }
      resetForm();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Не удалось сохранить', 'error');
    }
  };

  const remove = async (id: string, title: string) => {
    if (!window.confirm(`Удалить «${title}»?`)) return;
    try {
      await pricingStore.remove(id);
      toast(`«${title}» удалена`, 'info');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Не удалось удалить', 'error');
    }
  };

  /** Сдвиг позиции внутри прайса: стрелки вверх/вниз в таблице */
  const move = async (item: PricingItem, dir: -1 | 1) => {
    const idx = sorted.findIndex((x) => x.id === item.id);
    const swap = sorted[idx + dir];
    if (!swap) return;
    try {
      await pricingStore.update(item.id, { sortOrder: swap.sortOrder });
      await pricingStore.update(swap.id, { sortOrder: item.sortOrder });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Не удалось переставить', 'error');
    }
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setOpen(false);
  };

  /**
   * Заполнение прайса примером.
   *
   * Нужен сразу после миграции: таблица создана пустая, а вбивать девять
   * позиций вручную — только время терять. Кнопка появляется, когда прайса
   * нет, и вставляет значения из src/data/pricing.ts.
   */
  const seedNow = async () => {
    try {
      for (const item of pricingSeed) {
        await pricingStore.create({
          category: item.category,
          categoryTitle: item.categoryTitle,
          categoryLead: item.categoryLead,
          title: item.title,
          duration: item.duration,
          price: item.price,
          note: item.note,
          points: item.points,
          badge: item.badge,
          highlight: item.highlight,
          sortOrder: item.sortOrder,
        });
      }
      toast('Прайс заполнен примером — поправьте цены под себя', 'info');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Не удалось заполнить прайс', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Контент сайта"
        title="Стоимость"
        subtitle="Цены на тренировки: блок «Стоимость» на странице направления «Лыжные гонки». Правки видны на сайте сразу."
        actions={
          <ActionButton onClick={() => (open ? resetForm() : openCreate())} variant={open ? 'outline' : 'primary'}>
            {open ? (
              <>
                <X className="h-3.5 w-3.5" /> Отмена
              </>
            ) : (
              '+ Добавить позицию'
            )}
          </ActionButton>
        }
      />

      {/* Пока таблицы в базе нет, форма показывает значения из сборки, и
          сохранение ничего не изменит на сайте — предупреждаем сразу. */}
      {pricingUsesSeed() && (
        <div className="mb-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3">
          <p className="text-xs leading-relaxed text-amber-800">
            Сейчас показаны цены из файла сборки: таблицы <code>pricing_items</code> в базе ещё
            нет. Чтобы правки сохранялись, выполните SQL из{' '}
            <code>supabase/pricing.sql</code> в Supabase → SQL Editor.
          </p>
        </div>
      )}

      {open && (
        <Panel className="mb-5">
          <PanelTitle hint="Цена — обычный текст: «1 800 ₽». Пункты условий — по одному на строку.">
            {editingId ? 'Редактирование позиции' : 'Новая позиция'}
          </PanelTitle>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="p-cat" className={labelClass}>
                Блок *
              </label>
              <input
                id="p-cat"
                list="pricing-categories"
                className={fieldClass}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="group"
              />
              <datalist id="pricing-categories">
                {Object.entries(CATEGORY_HINTS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="p-cat-title" className={labelClass}>
                Заголовок блока
              </label>
              <input
                id="p-cat-title"
                className={fieldClass}
                value={form.categoryTitle}
                onChange={(e) => setForm({ ...form, categoryTitle: e.target.value })}
                placeholder="Групповые тренировки"
              />
              <p className="mt-1 text-[0.68rem] text-graphite">
                Достаточно заполнить у одной позиции блока — заголовок возьмём оттуда.
              </p>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="p-cat-lead" className={labelClass}>
                Вводный текст блока
              </label>
              <textarea
                id="p-cat-lead"
                className={`${fieldClass} min-h-16 resize-none`}
                value={form.categoryLead}
                onChange={(e) => setForm({ ...form, categoryLead: e.target.value })}
                placeholder="Показывается под заголовком блока"
              />
            </div>
            <div>
              <label htmlFor="p-title" className={labelClass}>
                Название *
              </label>
              <input
                id="p-title"
                className={fieldClass}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Абонемент на 10 тренировок"
              />
            </div>
            <div>
              <label htmlFor="p-duration" className={labelClass}>
                Длительность
              </label>
              <input
                id="p-duration"
                className={fieldClass}
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="90 минут"
              />
            </div>
            <div>
              <label htmlFor="p-price" className={labelClass}>
                Цена *
              </label>
              <input
                id="p-price"
                className={fieldClass}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="14 000 ₽"
              />
            </div>
            <div>
              <label htmlFor="p-note" className={labelClass}>
                Подпись у цены
              </label>
              <input
                id="p-note"
                className={fieldClass}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="2 месяца"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="p-points" className={labelClass}>
                Пункты условий (по строке)
              </label>
              <textarea
                id="p-points"
                className={`${fieldClass} min-h-20 resize-none`}
                value={form.points}
                onChange={(e) => setForm({ ...form, points: e.target.value })}
                placeholder={'2 месяца — срок действия\nГруппы по уровню'}
              />
            </div>
            <div>
              <label htmlFor="p-badge" className={labelClass}>
                Лента (например «Выгодно»)
              </label>
              <input
                id="p-badge"
                className={fieldClass}
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                placeholder=""
              />
            </div>
            <div>
              <label htmlFor="p-highlight" className={labelClass}>
                Выделить карточку
              </label>
              <select
                id="p-highlight"
                className={fieldClass}
                value={form.highlight ? 'true' : 'false'}
                onChange={(e) => setForm({ ...form, highlight: e.target.value === 'true' })}
              >
                <option value="false">Нет</option>
                <option value="true">Да — тёмным фоном</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <ActionButton onClick={save}>{editingId ? 'Сохранить' : 'Создать'}</ActionButton>
            <ActionButton onClick={resetForm} variant="ghost">
              Отмена
            </ActionButton>
          </div>
        </Panel>
      )}

      {blocks.length === 0 ? (
        <EmptyState
          title="Прайса пока нет"
          text="Добавьте первую позицию вручную или заполните примером — потом поправьте цены под себя."
          action={
            <>
              <ActionButton onClick={seedNow}>Заполнить примером</ActionButton>
              <ActionButton onClick={openCreate} variant="outline">
                Добавить позицию
              </ActionButton>
            </>
          }
        />
      ) : (
        <div className="space-y-6">
          {blocks.map((block) => (
            <div key={block.category}>
              <h2 className="mb-2.5 text-[0.72rem] font-bold uppercase tracking-[0.12em] text-graphite">
                {block.title}
              </h2>
              <div className="space-y-2.5">
                {block.list.map((item) => (
                  <Panel key={item.id} className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-bold text-ink">{item.title}</h3>
                        <span className="display text-base text-brand">{item.price}</span>
                        {item.badge && (
                          <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.08em] text-brand">
                            {item.badge}
                          </span>
                        )}
                        {item.highlight && (
                          <span className="rounded-full bg-navy/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.08em] text-navy">
                            выделена
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-graphite">
                        {[item.duration, item.note].filter(Boolean).join(' · ')}
                        {item.points.length > 0 && (
                          <>
                            {' · '}
                            {item.points.length} усл.
                          </>
                        )}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <ActionButton onClick={() => move(item, -1)} variant="outline">
                        ↑
                      </ActionButton>
                      <ActionButton onClick={() => move(item, 1)} variant="outline">
                        ↓
                      </ActionButton>
                      <ActionButton onClick={() => openEdit(item)} variant="outline">
                        Изменить
                      </ActionButton>
                      <ActionButton onClick={() => remove(item.id, item.title)} variant="danger">
                        Удалить
                      </ActionButton>
                    </div>
                  </Panel>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
