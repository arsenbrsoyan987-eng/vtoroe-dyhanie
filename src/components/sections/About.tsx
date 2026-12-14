import { useDirections } from '../../store/directionsStore';
import { useTrainers } from '../../store/trainersStore';
import { useSetting } from '../../store/settingsStore';

/**
 * Блок «О школе» на главной.
 *
 * Миссия и ценность вынесены крупным акцентным блоком сразу после текста:
 * это то, ради чего существует школа, и владелец просил поставить их
 * на видное место. Приоритеты ушли ниже философии — отдельным блоком.
 *
 * В статистике только то, что видно в админке: направления и тренеры.
 * Придуманные «500+ учеников» на незаполненном сайте читаются как обман.
 */
export default function About() {
  const directions = useDirections();
  const trainers = useTrainers();
  const city = useSetting('city');
  const aboutTitle = useSetting('aboutTitle');
  const aboutSubtitle = useSetting('aboutSubtitle');
  const aboutText1 = useSetting('aboutText1');
  const aboutText2 = useSetting('aboutText2');
  const aboutImage = useSetting('aboutImage');

  /** Пустая строка в настройке = новый абзац: один <p> на весь текст читается стеной */
  const aboutParagraphs = aboutText1
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  /**
   * «Ценность… Миссия…» — два разных утверждения в одном поле настройки.
   * Разделяем их, чтобы миссия читалась отдельной строкой, а не хвостом абзаца.
   * Если администратор перепишет текст одним куском — покажем его целиком.
   */
  const missionStart = aboutText2.search(/Миссия школы/i);
  const valueText = missionStart > 0 ? aboutText2.slice(0, missionStart).trim() : aboutText2.trim();
  const missionText = missionStart > 0 ? aboutText2.slice(missionStart).trim() : '';

  const stats = [
    { value: String(directions.length), label: 'Виды' },
    { value: String(trainers.length), label: 'Тренера в команде' },
    { value: city, label: 'Город' },
  ];

  // Заглушка about.svg — тёмный градиент без картинки: на её месте остаётся
  // пустой прямоугольник. Показываем фото только когда владелец загрузил своё.
  const hasPhoto = Boolean(aboutImage) && !aboutImage.endsWith('/about.svg');

  return (
    <section className="border-b border-line bg-paper py-20 lg:py-28">
      <div className="container-x">
        <div
          className={
            hasPhoto
              ? 'grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:items-center'
              : 'grid gap-12'
          }
        >
          {/* Текст */}
          <div className={hasPhoto ? '' : 'max-w-3xl'}>
            <span className="eyebrow mb-4">{aboutSubtitle}</span>
            <h2 className="display text-4xl text-ink sm:text-5xl">{aboutTitle}</h2>
            {aboutParagraphs.map((block, i) => (
              <p
                key={block.slice(0, 24)}
                className={`text-base leading-relaxed text-graphite ${
                  i === 0 ? 'mt-6 sm:text-lg' : 'mt-4'
                }`}
              >
                {block}
              </p>
            ))}

            {/* Миссия и ценность — смысловой центр блока */}
            <div className="mt-10 rounded-2xl bg-mist p-7 sm:p-9">
              <span className="eyebrow mb-4">Ценность и миссия</span>
              {valueText && (
                <p className="display text-xl leading-snug text-ink sm:text-2xl">
                  {valueText}
                </p>
              )}
              {missionText && (
                <p className="mt-5 border-l-2 border-brand pl-5 text-base leading-relaxed text-ink/80 sm:text-lg">
                  {missionText}
                </p>
              )}
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-8 sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="display text-2xl text-ink sm:text-3xl">{stat.value}</dd>
                  <dd className="mt-1.5 text-[0.68rem] uppercase tracking-[0.12em] text-graphite">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Фото */}
          {hasPhoto && (
            <div className="relative">
              <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-mist">
                <img
                  src={aboutImage}
                  alt="Атмосфера школы"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}