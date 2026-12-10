import { Briefcase, ArrowRight } from 'lucide-react';
import { useSetting, useSettingList } from '../../store/settingsStore';
import { telHref } from '../../data/club';

/**
 * Вакансии школы.
 *
 * Отдельной страницы нет: вакансий пока немного, и блок на главной читается
 * лучше, чем пустая страница. Отклик — на телефон и почту школы из настроек.
 */
const VACANCIES = [
  {
    title: 'Тренер по циклическим видам спорта',
    format: 'Частичная занятость · Москва',
    desc: 'Групповые и индивидуальные тренировки по бегу, лыжам, велоспорту или триатлону. Ждём спортивный опыт и желание работать с новичками.',
  },
  {
    title: 'Администратор тренировок',
    format: 'Удалённо · гибкий график',
    desc: 'Запись на тренировки, расписание, коммуникация с атлетами и тренерами. Нужны внимательность и уверенный телефон.',
  },
];

export default function Vacancies() {
  const phones = useSettingList('phones');
  const phone = phones[0] ?? '';
  const email = useSetting('email');

  return (
    <section className="bg-paper py-16 lg:py-24">
      <div className="container-x">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow mb-4">Работа в школе</span>
            <h2 className="display max-w-2xl text-4xl text-ink sm:text-5xl">Вакансии</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-graphite">
            Мы растём и ищем людей, которым близка идея движения и работы с людьми.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {VACANCIES.map((v) => (
            <article key={v.title} className="card-lift flex flex-col p-7">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-brand/10">
                <Briefcase className="h-5 w-5 text-brand" />
              </div>
              <h3 className="display text-xl text-ink">{v.title}</h3>
              <p className="mt-2 text-[0.68rem] uppercase tracking-[0.12em] text-brand">
                {v.format}
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-graphite">{v.desc}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <p className="text-sm text-graphite">Откликнуться можно по телефону или почте:</p>
          {phone && (
            <a
              href={telHref(phone)}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand"
            >
              {phone}
              <ArrowRight className="h-4 w-4" />
            </a>
          )}
          {email && (
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4"
            >
              {email}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
