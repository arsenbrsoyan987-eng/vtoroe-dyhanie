import { Link } from 'react-router-dom';
import { ArrowRight, Snowflake, Users, MapPin } from 'lucide-react';
import { useDirections } from '../../store/directionsStore';
import { isSkiSeason } from '../../lib/season';

/**
 * Сезонный блок лыж на главной.
 *
 * Зимой лыжи — единственное направление, которое продаётся само: человек уже
 * ищет «лыжная тренировка». Блок стоит выше сетки направлений и ведёт прямо на
 * /directions/ski, чтобы посетителю не надо было искать нужную плитку.
 *
 * Вне сезона блок не рендерится — врать про открытый сезон летом нельзя.
 */
const POINTS = [
  { icon: Snowflake, text: 'Коньковый и классический ход — с нуля и для тех, кто уже катаётся' },
  { icon: Users, text: 'Группы до 10 человек и индивидуальные тренировки' },
  { icon: MapPin, text: 'Парки, стадионы и лыжероллерные трассы Москвы и Подмосковья' },
];

/** Лыжное направление может отсутствовать в базе — тогда блок показывать нечему */
export default function SkiSeason() {
  const directions = useDirections();
  const ski = directions.find((d) => d.id === 'ski');

  if (!isSkiSeason() || !ski) return null;

  return (
    <section className="border-y border-line bg-navy py-16 text-paper lg:py-20">
      <div className="container-x grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <span className="eyebrow mb-4 text-brand">
            <span className="h-[2px] w-8 bg-brand" />
            Лыжный сезон открыт
          </span>
          <h2 className="display max-w-xl text-4xl sm:text-5xl">
            Лыжи — сейчас самое время начать
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70">
            Идёт набор в группы сезона. Берём и тех, кто ни разу не стоял на лыжах,
            и тех, кто хочет поставить технику к первым стартам.
          </p>

          <ul className="mt-8 grid gap-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <Icon className="h-4 w-4 text-brand" />
                </span>
                <span className="text-sm leading-relaxed text-white/80">{text}</span>
              </li>
            ))}
          </ul>

          <Link
            to="/directions/ski"
            className="group mt-9 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-4 text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:bg-brand-dark"
          >
            Записаться на лыжи
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <Link
          to="/directions/ski"
          className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-ink lg:aspect-[3/4]"
        >
          <img
            src={ski.imageUrl}
            alt={ski.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <span className="eyebrow mb-3 text-brand">Направление</span>
            <h3 className="display text-2xl text-paper">{ski.name}</h3>
          </div>
        </Link>
      </div>
    </section>
  );
}