import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, MapPin, Wallet } from 'lucide-react';
import { usePublishedCamps } from '../../store/campsStore';
import { dateRange, isPastDate } from '../../lib/date';
import { countNoun } from '../../lib/plural';

/**
 * Ближайшие сборы на главной.
 *
 * Сборы продаются заранее: на заявку влияют дата и цена, которые человек
 * смотрит за месяцы до выезда. Поэтому блок не сезонный — работает и зимой,
 * и летом, пока есть будущие даты.
 */
export default function UpcomingCamps() {
  const camps = usePublishedCamps();

  const upcoming = camps
    .filter((c) => !isPastDate(c.endDate || c.startDate))
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 2);

  if (upcoming.length === 0) return null;

  return (
    <section className="bg-paper py-20 lg:py-28">
      <div className="container-x">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow mb-4">Сборы</span>
            <h2 className="display max-w-2xl text-4xl text-ink sm:text-5xl">
              Ближайшие выезды школы
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-graphite">
              {countNoun(upcoming.length, 'выезд', 'выезда', 'выездов')} в наборе:
              несколько дней вне городской суеты, разбор техники и работа над телом.
            </p>
          </div>
          <Link
            to="/camps"
            className="group inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink"
          >
            Все сборы
            <ArrowRight className="h-4 w-4 text-brand transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {upcoming.map((camp) => (
            <Link
              key={camp.id}
              to={`/camps/${camp.id}`}
              className="card-lift card-lift-hover group flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-mist">
                {camp.image ? (
                  <img
                    src={camp.image}
                    alt={camp.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-navy text-4xl font-bold text-white">
                    {camp.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-paper/95 px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-ink backdrop-blur">
                  {dateRange(camp.startDate, camp.endDate)}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="display text-xl text-ink">{camp.name}</h3>
                {camp.location && (
                  <p className="mt-2 flex items-center gap-2 text-sm text-graphite">
                    <MapPin className="h-4 w-4 shrink-0 text-brand" />
                    {camp.location}
                  </p>
                )}
                {camp.description && (
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-graphite">
                    {camp.description}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-sm">
                  {camp.price && (
                    <span className="flex items-center gap-2 font-semibold text-ink">
                      <Wallet className="h-4 w-4 text-brand" />
                      {camp.price}
                    </span>
                  )}
                  <span className="flex items-center gap-2 text-graphite">
                    <CalendarDays className="h-4 w-4 text-brand" />
                    {camp.registrationOpen ? 'Идёт набор' : 'Мест нет — уточните у администратора'}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}