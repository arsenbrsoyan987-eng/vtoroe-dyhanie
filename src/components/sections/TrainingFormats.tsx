import { Link } from 'react-router-dom';
import { ArrowRight, Users, UserRound } from 'lucide-react';

/**
 * Форматы занятий: групповые и индивидуальные.
 *
 * Блок стоит рядом с прайсом: человек сначала понимает, чем форматы
 * отличаются, и только потом смотрит на цену.
 */
const FORMATS = [
  {
    icon: Users,
    tag: 'Группа до 4 человек',
    title: 'Групповые тренировки',
    lead: 'Небольшая группа собирается по уровню: отдельно те, кто только начинает, отдельно те, кто уверенно держится на дистанции и хочет расти дальше.',
    points: [
      'До 4 человек в группе — тренер видит каждого',
      'Командная поддержка и общий темп',
      'Группы по уровню подготовки',
      'Стоимость занятия ниже, чем персонального',
    ],
  },
  {
    icon: UserRound,
    tag: 'Один на один',
    title: 'Индивидуальные тренировки',
    lead: 'Вся тренировка проходит один на один с тренером. Программу составляем под ваши задачи, уровень и физические возможности, нагрузку регулируем по ходу занятия.',
    points: [
      'Программа под вашу цель и уровень',
      'Разбор техники с фото- и видеофиксацией',
      'Удобное для вас время и локация',
      'Подходит и новичку, и опытному атлету',
    ],
  },
];

export default function TrainingFormats() {
  return (
    <section className="bg-paper py-16 lg:py-24">
      <div className="container-x">
        <span className="eyebrow mb-4">Форматы</span>
        <h2 className="display max-w-2xl text-4xl text-ink sm:text-5xl">
          Группа или один на один
        </h2>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {FORMATS.map(({ icon: Icon, tag, title, lead, points }) => (
            <article key={title} className="card-lift flex flex-col p-7">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-brand/10">
                <Icon className="h-5 w-5 text-brand" />
              </div>
              <span className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-brand">
                {tag}
              </span>
              <h3 className="display mt-2 text-2xl text-ink">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-graphite">{lead}</p>

              <ul className="mt-5 flex-1 space-y-2">
                {points.map((p) => (
                  <li key={p} className="flex gap-2.5 text-sm leading-relaxed text-graphite">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/trainers"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink"
              >
                Выбрать тренера
                <ArrowRight className="h-4 w-4 text-brand" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}