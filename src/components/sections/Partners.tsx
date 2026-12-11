import { Link } from 'react-router-dom';
import { Handshake } from 'lucide-react';
import { PARTNERS } from '../../data/partners';

/**
 * Партнёры — бегущая строка.
 *
 * Дублируем список дважды: анимация marquee смещает ленту ровно на 50%,
 * поэтому стык не заметен и разрывов при зацикливании нет.
 */
export default function Partners() {
  const items = [...PARTNERS, ...PARTNERS];

  return (
    <section className="border-y border-line bg-mist py-16 lg:py-20">
      <div className="container-x mb-8">
        <div className="flex items-center gap-3">
          <Handshake className="h-4 w-4 text-brand" />
          <span className="eyebrow">Сотрудничество</span>
        </div>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="display max-w-2xl text-4xl text-ink sm:text-5xl">
            Партнёры школы
          </h2>
          <Link
            to="/partners"
            className="text-sm font-semibold uppercase tracking-wide text-ink underline decoration-brand decoration-2 underline-offset-4"
          >
            Стать партнёром
          </Link>
        </div>
      </div>

      {/* Лента декоративная: абсолютное позиционирование внутри обрезки,
          чтобы трек не расширял документ и не давал горизонтального скролла */}
      <div className="relative h-16 overflow-hidden" aria-hidden="true">
        <div className="absolute left-0 top-0 flex w-max animate-marquee gap-4">
          {items.map((partner, i) => (
            <div
              key={`${partner.name}-${i}`}
              className="flex h-16 w-64 shrink-0 items-center justify-center rounded-xl border border-line bg-paper px-6 text-center text-sm font-semibold uppercase tracking-wide text-graphite"
            >
              {partner.name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
