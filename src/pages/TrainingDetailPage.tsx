import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { useTrainings } from '../store/trainingsStore';
import { usePhotosOf } from '../store/trainingPhotosStore';
import { useTrainers } from '../store/trainersStore';
import { useDirections } from '../store/directionsStore';
import { formatDate, isPastDate } from '../lib/date';
import { isVideoUrl } from '../lib/upload';
import { displayValue, realValue } from '../lib/placeholder';
import Button from '../components/ui/Button';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import QuickBookingModal from '../components/ui/QuickBookingModal';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Camera,
  Clock,
  MapPin,
  Timer,
  User,
  Users,
} from 'lucide-react';

export default function TrainingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const trainings = useTrainings();
  const training = trainings.find((t) => t.id === id);
  const photos = usePhotosOf(training?.id);
  const trainers = useTrainers();
  const directions = useDirections();
  const { toast } = useToast();

  const isIndividual = training?.format === 'individual';
  /** Запись идёт через заявку: тренер подтверждает её звонком */
  const [bookingOpen, setBookingOpen] = useState(false);

  /**
   * Индивидуальное занятие ведёт любой тренер школы, поэтому спортсмен
   * выбирает сам. Список сокращаем до тех, кто работает по выбранному
   * направлению; если по нему нет ни одного — показываем всех.
   */
  const [pickedDirection, setPickedDirection] = useState('');
  const availableTrainers = useMemo(() => {
    if (!isIndividual) return [];
    if (!pickedDirection) return trainers;
    const matched = trainers.filter((t) => t.directions.includes(pickedDirection));
    return matched.length > 0 ? matched : trainers;
  }, [isIndividual, pickedDirection, trainers]);

  if (!training) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="display mb-4 text-3xl text-ink">Тренировка не найдена</h1>
        <p className="mb-8 text-sm text-graphite">
          Возможно, её отменили или удалили из расписания.
        </p>
        <Button to="/directions" variant="outline" size="sm">
          Вернуться в расписание
        </Button>
      </div>
    );
  }

  const past = isPastDate(training.date);

  /**
   * Свободно ли место: группу ограничивает spotsAvailable, индивидуальное —
   * числом тренеров школы, ведь каждый тренер берёт одного спортсмена.
   * Точного остатка на витрине нет: записями без аккаунта управляет тренер.
   */
  const hasRoom = isIndividual ? trainers.length > 0 : training.spotsAvailable > 0;
  const spotsNote = isIndividual
    ? 'Персональный формат: тренер подтвердит время в звонке'
    : `${training.spotsAvailable} мест в группе`;

  /**
   * Запись на тренировку идёт через заявку: аккаунтов на сайте больше нет,
   * поэтому тренер подтверждает место звонком, а не галочкой в кабинете.
   */
  const handleRegister = () => {
    if (isIndividual && !pickedDirection) {
      toast('Выберите направление — подберём тренера', 'error');
      return;
    }
    setBookingOpen(true);
  };

  const selectCls =
    'w-full rounded-xl border border-line bg-mist px-3 py-2.5 text-sm text-ink transition-colors focus:border-brand focus:bg-paper focus:outline-none';

  /** Факты о занятии: одинаковые для всех форматов, меняется только наполнение */
  const facts = [
    { icon: CalendarDays, label: 'Дата', value: formatDate(training.date) },
    { icon: Clock, label: 'Начало', value: training.time },
    { icon: Timer, label: 'Длительность', value: training.duration },
    {
      icon: MapPin,
      label: 'Место',
      value: displayValue(training.location, 'Точку сбора уточняйте у тренера'),
    },
    ...(realValue(training.trainer)
      ? [{ icon: User, label: 'Тренер', value: training.trainer }]
      : []),
    {
      icon: Users,
      label: 'Места',
      value: isIndividual ? 'Только вы и тренер' : spotsNote,
    },
  ];

  return (
    <>
      <Breadcrumbs
        items={[{ label: 'Направления', to: '/directions' }, { label: training.name }]}
      />

      <section className="bg-ink pb-14 pt-6 text-paper lg:pb-20">
        <div className="container-x">
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            <span className="eyebrow text-brand">
              <span className="h-[2px] w-8 bg-brand" />
              {training.directionName}
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-white/80">
              {isIndividual ? 'Персональная' : 'Групповая'}
            </span>
            <span className="text-[0.7rem] text-white/50">{training.level}</span>
            {past && (
              <span className="rounded-full bg-white/10 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-white/60">
                Завершена
              </span>
            )}
          </div>

          <h1 className="display max-w-4xl text-[2.25rem] sm:text-5xl lg:text-6xl">
            {training.name}
          </h1>

          {training.description && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
              {training.description}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <span
              className={`text-[0.72rem] font-bold uppercase tracking-[0.12em] ${
                past ? 'text-white/50' : hasRoom ? 'text-emerald-400' : 'text-brand'
              }`}
            >
              {past
                ? 'тренировка прошла'
                : isIndividual
                  ? 'персональный формат'
                  : hasRoom
                    ? spotsNote
                    : 'мест нет — лист ожидания'}
            </span>
          </div>
        </div>
      </section>

      <section className="bg-paper py-12 lg:py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          {/* Основная колонка */}
          <div className="min-w-0">
            {training.image && (
              <div className="mb-8 overflow-hidden rounded-2xl bg-mist">
                <img
                  src={training.image}
                  alt={training.name}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label} className="flex items-start gap-3 border-t border-line pt-4">
                  <f.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <div>
                    <dt className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-graphite">
                      {f.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-ink">{f.value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            {training.equipment.length > 0 && (
              <div className="mt-10">
                <h2 className="display mb-3 text-xl text-ink">Что взять с собой</h2>
                <ul className="flex flex-wrap gap-2">
                  {training.equipment.map((item) => (
                    <li
                      key={item}
                      className="rounded-full bg-mist px-3 py-1.5 text-xs font-medium text-graphite"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Отчёт с занятия: фото и видео загружает тренер после тренировки */}
            {photos.length > 0 && (
              <section className="mt-10">
                <h2 className="display mb-3 flex items-center gap-2 text-xl text-ink">
                  <Camera className="h-5 w-5 text-brand" />
                  Как прошла тренировка
                </h2>
                <p className="mb-4 text-sm text-graphite">
                  {photos.length} фото и видео с занятия
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {photos.map((photo) => (
                    <figure key={photo.id} className="overflow-hidden rounded-xl bg-mist">
                      {isVideoUrl(photo.url) ? (
                        <video
                          src={photo.url}
                          controls
                          preload="metadata"
                          playsInline
                          className="aspect-[4/3] w-full bg-ink object-cover"
                        />
                      ) : (
                        <img
                          src={photo.url}
                          alt={photo.caption || training.name}
                          className="aspect-[4/3] w-full object-cover"
                          loading="lazy"
                        />
                      )}
                      {photo.caption && (
                        <figcaption className="px-3 py-2 text-xs text-graphite">
                          {photo.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Колонка записи */}
          <aside className="lg:sticky lg:top-28">
            <div className="rounded-2xl border border-line bg-paper p-6 shadow-card">
              {past ? (
                <div>
                  <h2 className="display text-lg text-ink">Тренировка прошла</h2>
                  <p className="mt-2 text-sm leading-relaxed text-graphite">
                    Посмотрите направления школы — там есть ближайшие занятия.
                  </p>
                  <Button to="/directions" variant="primary" size="sm" className="mt-4 w-full">
                    К направлениям
                  </Button>
                </div>
              ) : (
                <div>
                  <h2 className="display text-lg text-ink">
                    {hasRoom ? 'Оставить заявку' : 'Лист ожидания'}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-graphite">
                    {isIndividual
                      ? 'Персональное занятие ведёт любой тренер направления — укажите направление, а тренера подберём под вас.'
                      : 'Оставьте имя и телефон: тренер перезвонит и подтвердит запись. Регистрация не нужна.'}
                  </p>

                  {isIndividual && (
                    <div className="mt-4">
                      <label
                        htmlFor="pick-direction"
                        className="mb-1.5 block text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-graphite"
                      >
                        Направление
                      </label>
                      <select
                        id="pick-direction"
                        value={pickedDirection}
                        onChange={(e) => setPickedDirection(e.target.value)}
                        className={selectCls}
                      >
                        <option value="">— Выберите направление —</option>
                        {directions.map((d) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <Button onClick={handleRegister} variant="primary" size="sm" className="mt-4 w-full">
                    {hasRoom ? 'Оставить заявку' : 'В лист ожидания'}
                  </Button>
                  <p className="mt-3 text-center text-[0.7rem] leading-relaxed text-graphite">
                    {availableTrainers.length > 0 && isIndividual
                      ? `Подберём тренера: ${availableTrainers.map((t) => t.name).join(', ')}`
                      : 'Ответим в течение рабочего дня'}
                  </p>
                </div>
              )}
            </div>

            <Link
              to="/directions"
              className="mt-4 inline-flex items-center gap-2 px-2 text-[0.72rem] font-bold uppercase tracking-[0.12em] text-graphite transition-colors hover:text-brand"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Все направления
            </Link>
          </aside>
        </div>
      </section>

      {/* Другие занятия направления */}
      <section className="bg-mist py-12 lg:py-16">
        <div className="container-x">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="display text-2xl text-ink sm:text-3xl">
              Ещё {training.directionName.toLowerCase()}
            </h2>
            <Link
              to="/directions"
              className="group inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink hover:text-brand"
            >
              Все направления
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {trainings
              .filter(
                (t) =>
                  t.id !== training.id &&
                  t.directionId === training.directionId &&
                  !isPastDate(t.date)
              )
              .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
              .slice(0, 3)
              .map((t) => (
                <li key={t.id} className="card-lift card-lift-hover p-5">
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-brand">
                    {formatDate(t.date, false)} · {t.time}
                  </p>
                  <h3 className="mt-2 text-sm font-bold leading-snug text-ink">
                    <Link to={`/schedule/${t.id}`} className="hover:text-brand">
                      {t.name}
                    </Link>
                  </h3>
                  <p className="mt-2 text-xs text-graphite">
                    {displayValue(t.location, 'Место — в анонсе')}
                  </p>
                </li>
              ))}
          </ul>
        </div>
      </section>

      {bookingOpen && (
        <QuickBookingModal
          trainingId={training.id}
          trainingName={training.name}
          onClose={() => setBookingOpen(false)}
        />
      )}
    </>
  );
}