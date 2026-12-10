import { Link } from 'react-router-dom';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import FaqAccordion from '../ui/FaqAccordion';
import { usePricing } from '../../store/pricingStore';
import type { FaqItem } from '../../data/site';
import type { PricingItem } from '../../types';

/**
 * Условия абонемента — ответы на частые вопросы о ценах.
 *
 * Держим рядом с прайсом, а не в общем FAQ направления: человек читает их
 * в тот момент, когда выбирает абонемент, а не ищет по странице.
 */
const PRICING_FAQ: FaqItem[] = [
  {
    q: 'Как осуществляется запись на тренировки?',
    a: 'На групповые тренировки — через кнопку записи на сайте, в карточке тренировки. На индивидуальные — по телефону или в Telegram: так удобнее согласовать время и локацию с тренером.',
  },
  {
    q: 'Как пользоваться абонементом?',
    a: 'Абонемент начинает действовать с момента первой тренировки, а не с даты оплаты. Записываться нужно через сайт. Абонементом могут пользоваться все члены одной семьи. Если отменить запись менее чем за два часа до начала, занятие списывается — предупредите тренера заранее.',
  },
  {
    q: 'Как оплатить занятие?',
    a: 'Оплата — на сайте при записи. Разовое групповое посещение оплачивается сразу в форме записи. Если у вас уже есть действующий абонемент, кнопку оплаты нажимать не нужно: занятие спишется с абонемента.',
  },
  {
    q: 'Можно ли отменить запись?',
    a: 'Групповую тренировку можно отменить самостоятельно не позднее чем за два часа до начала — кнопка отмены есть в письме-подтверждении. Индивидуальную — не позднее чем за шесть часов. В другой срок занятие списывается с абонемента, а оплата разовой тренировки не возвращается.',
  },
  {
    q: 'Я совсем новичок, мне подойдёт?',
    a: 'Да. Группы собраны по уровню, и новичок попадает к своей нагрузке с первого занятия. Начните с бесплатной пробной тренировки — она рассчитана как раз на тех, кто впервые встаёт на лыжи: тренер оценит ваш уровень, а вы решите, подходит ли формат.',
  },
  {
    q: 'Чем индивидуальная тренировка отличается от групповой?',
    a: 'На индивидуальной вы сами управляете нагрузкой и работаете над тем, что важно именно вам, в своём темпе. В группе темп задаёт тренер по уровню участников, зато есть командная поддержка и стоимость занятия заметно ниже.',
  },
];

/** Сноска под прайсом: условия регулирует оферта, а не текст на странице */
const OFFER_NOTE =
  'Условия приобретения и использования абонементов, сроки действия, порядок записи и отмены тренировок регулируются Публичной офертой школы.';

/** Порядок блоков на странице: тот же, что и в админке */
const CATEGORY_ORDER = ['group', 'personal'];

/**
 * Группируем позиции по блокам.
 *
 * Порядок блоков задаётся CATEGORY_ORDER: он один для seed и для правок
 * в админке. Внутри блока порядок по sort_order, заголовок и вводный текст
 * берём из первой непустой позиции блока.
 */
function toBlocks(items: PricingItem[]) {
  const byCategory = new Map<string, PricingItem[]>();
  for (const item of items) {
    const list = byCategory.get(item.category);
    if (list) list.push(item);
    else byCategory.set(item.category, [item]);
  }

  const known = CATEGORY_ORDER.filter((c) => byCategory.has(c));
  /** Блоки с новым ключом из админки идут в конец, а не теряются */
  const extra = [...byCategory.keys()].filter((c) => !CATEGORY_ORDER.includes(c));

  return [...known, ...extra].map((category) => {
    const list = [...byCategory.get(category)!].sort((a, b) => a.sortOrder - b.sortOrder);
    return {
      category,
      title: list.find((i) => i.categoryTitle)?.categoryTitle ?? '',
      lead: list.find((i) => i.categoryLead)?.categoryLead ?? '',
      items: list,
    };
  });
}

export default function Pricing() {
  const items = usePricing();
  const blocks = toBlocks(items);

  if (blocks.length === 0) return null;

  return (
    <>
      {/* ───────────── Прайс ───────────── */}
      <section id="pricing" className="scroll-mt-24 bg-paper py-16 lg:py-24">
        <div className="container-x">
          <span className="eyebrow mb-4">Стоимость</span>
          <h2 className="display max-w-3xl text-4xl text-ink sm:text-5xl">
            Инвестиция в ваш прогресс
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-graphite">
            Наши тренеры — профессиональные спортсмены и дипломированные специалисты. Они
            знают, как привести вас к результату с наименьшим сопротивлением и с наибольшим
            успехом, потому что сами прошли этот путь. Вы можете выбрать тренера и
            самостоятельно записаться к нему на групповые занятия или индивидуальную
            тренировочную сессию.
          </p>

          {blocks.map((block, i) => (
            <div key={block.category} className={i === 0 ? 'mt-10' : 'mt-16'}>
              <div className="mb-6">
                <h3 className="display text-2xl text-ink sm:text-3xl">{block.title}</h3>
                {block.lead && (
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-graphite">
                    {block.lead}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {block.items.map((item) => (
                  <article
                    key={item.id}
                    className={`flex flex-col rounded-2xl p-6 ${
                      item.highlight ? 'bg-ink text-paper ring-1 ring-ink' : 'card-lift'
                    }`}
                  >
                    {item.badge && (
                      <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.08em] text-white">
                        <Sparkles className="h-3 w-3" />
                        {item.badge}
                      </span>
                    )}

                    <h4
                      className={`text-sm font-bold uppercase tracking-[0.06em] ${
                        item.highlight ? 'text-white/85' : 'text-ink'
                      }`}
                    >
                      {item.title}
                    </h4>

                    {item.duration && (
                      <p
                        className={`mt-2 text-[0.72rem] uppercase tracking-[0.1em] ${
                          item.highlight ? 'text-white/50' : 'text-graphite'
                        }`}
                      >
                        {item.duration}
                      </p>
                    )}

                    <div className="mt-3 flex items-baseline gap-2">
                      <span
                        className={`display text-3xl ${item.highlight ? 'text-white' : 'text-ink'}`}
                      >
                        {item.price}
                      </span>
                      {item.note && (
                        <span
                          className={`text-[0.68rem] uppercase tracking-[0.1em] ${
                            item.highlight ? 'text-white/50' : 'text-graphite'
                          }`}
                        >
                          {item.note}
                        </span>
                      )}
                    </div>

                    {item.points.length > 0 && (
                      <ul className="mt-4 flex-1 space-y-2">
                        {item.points.map((p) => (
                          <li
                            key={p}
                            className={`flex gap-2 text-sm leading-relaxed ${
                              item.highlight ? 'text-white/75' : 'text-graphite'
                            }`}
                          >
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <a
                      href="#lead"
                      className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold uppercase tracking-wide transition-colors ${
                        item.highlight
                          ? 'bg-brand text-white hover:bg-brand-dark'
                          : 'bg-ink text-white hover:bg-brand'
                      }`}
                    >
                      Уточнить условия
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </article>
                ))}
              </div>
            </div>
          ))}

          <p className="mt-10 border-t border-line pt-5 text-xs leading-relaxed text-graphite">
            {OFFER_NOTE}
          </p>
        </div>
      </section>

      {/* ───────────── Вопросы про оплату и абонементы ───────────── */}
      <section className="bg-mist py-16 lg:py-24">
        <div className="container-x">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow mb-4">Оплата и абонементы</span>
              <h2 className="display max-w-xl text-4xl text-ink sm:text-5xl">
                Вопросы о стоимости
              </h2>
            </div>
            <Link
              to="/trainers"
              className="group inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink"
            >
              Выбрать тренера
              <ArrowRight className="h-4 w-4 text-brand transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <FaqAccordion items={PRICING_FAQ} />
        </div>
      </section>
    </>
  );
}
