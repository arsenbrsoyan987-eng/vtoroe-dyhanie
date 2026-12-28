import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CalendarRange, Trophy } from 'lucide-react';

/**
 * Корпоративные тренировки на главной.
 *
 * Второй по деньгам канал школы: один контракт закрает десятки человек,
 * а зимой продаётся сам — лыжня и эстафета это готовый формат для компании.
 * Блок стоит сразу под лыжами и ведёт на /corporate/ с расчётом под задачу.
 */
const POINTS = [
  {
    icon: Trophy,
    title: 'Лыжня и эстафеты',
    text: 'Зимний корпоратив на лыжах: гонка для команды, разбор техники перед стартом, награждение.',
  },
  {
    icon: CalendarRange,
    title: 'Серия тренировок',
    text: 'Не одно событие, а месяц занятий: сотрудники приходят в форму, а не устают от банкета.',
  },
  {
    icon: Building2,
    title: 'Под задачу компании',
    text: 'От 10 до 200 человек, площадка в городе или за ним, программа под тайминг и бюджет.',
  },
];

export default function CorporatePromo() {
  return (
    <section className="bg-mist py-20 lg:py-28">
      <div className="container-x">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow mb-4">Корпоратив</span>
            <h2 className="display max-w-2xl text-4xl text-ink sm:text-5xl">
              Спортивный день для вашей команды
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-graphite">
              Выводим сотрудников на лыжи, площадку или трассу: тренеры берут на себя
              программу, инвентарь и безопасность.
            </p>
          </div>
          <Link
            to="/corporate"
            className="group inline-flex items-center gap-2 rounded-full border border-ink/25 px-6 py-3.5 text-sm font-semibold uppercase tracking-wide text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
          >
            Рассчитать стоимость
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <article key={title} className="card-lift flex flex-col p-7">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-brand/10">
                <Icon className="h-5 w-5 text-brand" />
              </div>
              <h3 className="display text-xl text-ink">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-graphite">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}