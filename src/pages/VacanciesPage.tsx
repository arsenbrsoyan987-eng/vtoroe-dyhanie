import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Check } from 'lucide-react';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import LeadForm from '../components/ui/LeadForm';
import { VACANCIES, VACANCY_BENEFITS } from '../data/vacancies';
import { useSetting, useSettingList } from '../store/settingsStore';
import { telHref } from '../data/club';

/**
 * Вакансии школы.
 *
 * Отдельный раздел меню, а не часть партнёров: сюда приходят соискатели,
 * и им нужны условия, обязанности и форма отклика — а не предложение
 * спонсорам. Отклик идёт в тот же поток заявок, что и записи на тренировки.
 */
export default function VacanciesPage() {
  const phone = useSettingList('phones')[0] ?? '';
  const email = useSetting('email');

  return (
    <>
      <Breadcrumbs items={[{ label: 'Вакансии' }]} />

      <section className="bg-ink pb-16 pt-8 text-paper lg:pb-20">
        <div className="container-x">
          <span className="eyebrow mb-4 text-brand">
            <span className="h-[2px] w-8 bg-brand" />
            Работа в школе
          </span>
          <h1 className="display max-w-3xl text-[2.5rem] sm:text-6xl lg:text-7xl">
            Вакансии
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
            Школа растёт: нужны тренеры и администраторы, которым близка идея
            движения и работы с людьми. Формат и загрузку обсуждаем индивидуально.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#vacancy-lead"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white hover:bg-brand-dark"
            >
              Откликнуться
            </a>
            {phone && (
              <a
                href={telHref(phone)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/35 px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white hover:bg-white hover:text-ink"
              >
                {phone}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Открытые позиции */}
      <section className="bg-paper py-16 lg:py-24">
        <div className="container-x">
          <div className="mb-10 max-w-2xl">
            <span className="eyebrow mb-4">Открытые позиции</span>
            <h2 className="display text-4xl text-ink sm:text-5xl">Кого мы ищем</h2>
          </div>

          <div className="grid gap-4">
            {VACANCIES.map((v) => (
              <article key={v.title} className="card-lift p-6 sm:p-8">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand/10">
                      <Briefcase className="h-5 w-5 text-brand" />
                    </div>
                    <h3 className="display text-xl text-ink">{v.title}</h3>
                    <p className="mt-2 text-[0.68rem] uppercase tracking-[0.12em] text-brand">
                      {v.format}
                    </p>
                  </div>
                </div>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-graphite">{v.desc}</p>

                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-graphite">
                      Что делать
                    </p>
                    <ul className="mt-3 space-y-2">
                      {v.duties.map((d) => (
                        <li key={d} className="flex items-start gap-2 text-sm text-ink/85">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-graphite">
                      Что ждём
                    </p>
                    <ul className="mt-3 space-y-2">
                      {v.expectations.map((e) => (
                        <li key={e} className="flex items-start gap-2 text-sm text-ink/85">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                          {e}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-8 text-sm leading-relaxed text-graphite">
            Нет подходящей позиции? Присылайте резюме — вернёмся, когда появится
            место.{' '}
            {email && (
              <a
                href={`mailto:${email}`}
                className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4"
              >
                {email}
              </a>
            )}
          </p>
        </div>
      </section>

      {/* Условия */}
      <section className="bg-mist py-16 lg:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
          <div>
            <span className="eyebrow mb-4">Условия</span>
            <h2 className="display text-4xl text-ink sm:text-5xl">Что мы предлагаем</h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-graphite">
              Школа небольшая, поэтому решения принимаем быстро, а график
              подстраиваем под тренировки и старты.
            </p>

            <ul className="mt-8 space-y-3">
              {VACANCY_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm text-ink/85">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div id="vacancy-lead" className="scroll-mt-24 rounded-2xl bg-paper p-6 shadow-card sm:p-8">
            <LeadForm
              source="vacancies"
              title="Отклик на вакансию"
              subtitle="Оставьте контакты — свяжемся и обсудим детали. Резюме можно прислать на почту школы."
              cta="Отправить отклик"
              options={VACANCIES.map((v) => v.title)}
            />
          </div>
        </div>
      </section>

      {/* Смежные разделы */}
      <section className="bg-paper py-10">
        <div className="container-x flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <span className="text-graphite">Смотрите также:</span>
          <Link to="/partners" className="font-semibold text-ink hover:text-brand">
            Партнёры
          </Link>
          <Link to="/trainers" className="font-semibold text-ink hover:text-brand">
            Команда тренеров
          </Link>
          <Link
            to="/about"
            className="group inline-flex items-center gap-1.5 font-semibold text-ink hover:text-brand"
          >
            О школе
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </>
  );
}
