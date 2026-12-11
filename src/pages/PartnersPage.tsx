import { Link } from 'react-router-dom';
import { ArrowRight, Check, Handshake, MessageSquare, Package, Trophy } from 'lucide-react';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import LeadForm from '../components/ui/LeadForm';
import { PARTNER_BENEFITS, PARTNER_FORMATS, PARTNERS } from '../data/partners';
import { useSetting, useSettingList } from '../store/settingsStore';
import { telHref } from '../data/club';

/**
 * Партнёры школы.
 *
 * Страница отвечает на вопрос «что я получу, если дам денег или инвентарь»:
 * сначала форматы сотрудничества, потом выгоды, и только затем заявка.
 */
const FORMAT_ICONS = [Package, MessageSquare, Trophy];

export default function PartnersPage() {
  const phone = useSettingList('phones')[0] ?? '';
  const email = useSetting('email');
  const telegram = useSetting('telegram');

  return (
    <>
      <Breadcrumbs items={[{ label: 'Партнёры' }, { label: 'Партнёры школы' }]} />

      <section className="bg-ink pb-16 pt-8 text-paper lg:pb-20">
        <div className="container-x">
          <span className="eyebrow mb-4 text-brand">
            <span className="h-[2px] w-8 bg-brand" />
            Сотрудничество
          </span>
          <h1 className="display max-w-3xl text-[2.5rem] sm:text-6xl lg:text-7xl">
            Партнёры школы
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
            Мы открыты для брендов, магазинов и сервисов, которым близок
            любительский спорт: от экипировки и подготовки инвентаря до стартов
            и восстановления.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="#partner-lead"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white hover:bg-brand-dark"
            >
              Стать партнёром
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

      {/* Форматы сотрудничества */}
      <section className="bg-paper py-16 lg:py-24">
        <div className="container-x">
          <div className="mb-10 max-w-2xl">
            <span className="eyebrow mb-4">Форматы</span>
            <h2 className="display text-4xl text-ink sm:text-5xl">Как мы работаем вместе</h2>
            <p className="mt-4 text-base leading-relaxed text-graphite">
              Не обязательно деньги: тест-драйв инвентаря, сервис или слот на
              школьном старте — тоже партнёрство.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PARTNER_FORMATS.map((format, i) => {
              const Icon = FORMAT_ICONS[i] ?? Handshake;
              return (
                <article key={format.title} className="card-lift p-6">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand/10">
                    <Icon className="h-5 w-5 text-brand" />
                  </div>
                  <h3 className="text-base font-bold leading-snug text-ink">{format.title}</h3>
                  <p className="mt-2.5 text-[0.85rem] leading-relaxed text-graphite">
                    {format.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Что получает партнёр */}
      <section className="bg-mist py-16 lg:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
          <div>
            <span className="eyebrow mb-4">Выгода</span>
            <h2 className="display text-4xl text-ink sm:text-5xl">Что получает партнёр</h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-graphite">
              Аудитория школы — активные любители: они тренируются круглый год,
              покупают инвентарь и ездят на сборы.
            </p>

            <ul className="mt-8 space-y-3">
              {PARTNER_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm text-ink/85">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          {/* Текущие партнёры: пока места свободны, говорим прямо */}
          <div className="rounded-2xl border border-line bg-paper p-6 shadow-card">
            <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-graphite">
              <Handshake className="h-4 w-4 text-brand" />
              Лента партнёров
            </div>
            <ul className="divide-y divide-line">
              {PARTNERS.map((partner) => (
                <li key={partner.name} className="py-4 first:pt-0 last:pb-0">
                  <p className="text-sm font-bold text-ink">{partner.name}</p>
                  <p className="mt-1 text-[0.8rem] leading-relaxed text-graphite">
                    {partner.note}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[0.78rem] leading-relaxed text-graphite">
              Лента обновляется вручную: состав партнёров согласуем перед сезоном.
            </p>
          </div>
        </div>
      </section>

      {/* Заявка */}
      <section id="partner-lead" className="scroll-mt-24 bg-paper py-16 lg:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <span className="eyebrow mb-4">Заявка</span>
            <h2 className="display text-4xl text-ink sm:text-5xl">
              Расскажите о себе
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-graphite">
              Напишите пару слов о компании и о том, какой формат интересен.
              Ответим в рабочее время и предложим условия на сезон.
            </p>

            <div className="mt-8 space-y-3 text-sm text-graphite">
              {phone && (
                <p>
                  Телефон:{' '}
                  <a href={telHref(phone)} className="font-semibold text-ink hover:text-brand">
                    {phone}
                  </a>
                </p>
              )}
              {email && (
                <p>
                  Почта:{' '}
                  <a href={`mailto:${email}`} className="font-semibold text-ink hover:text-brand">
                    {email}
                  </a>
                </p>
              )}
              {telegram && (
                <p>
                  Telegram:{' '}
                  <a
                    href={telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-ink hover:text-brand"
                  >
                    написать в школу
                  </a>
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-mist p-6 shadow-card sm:p-8">
            <LeadForm
              source="partners"
              title="Заявка на партнёрство"
              subtitle="Расскажите о компании — вернёмся с вариантами сотрудничества."
              cta="Отправить заявку"
              options={PARTNER_FORMATS.map((f) => f.title)}
            />
          </div>
        </div>
      </section>

      {/* Возврат к остальным разделам школы */}
      <section className="bg-mist py-10">
        <div className="container-x flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <span className="text-graphite">Смотрите также:</span>
          <Link to="/vacancies" className="font-semibold text-ink hover:text-brand">
            Вакансии
          </Link>
          <Link to="/camps" className="font-semibold text-ink hover:text-brand">
            Учебно-тренировочные сборы
          </Link>
          <Link
            to="/corporate"
            className="group inline-flex items-center gap-1.5 font-semibold text-ink hover:text-brand"
          >
            Корпоративный спорт
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </>
  );
}
