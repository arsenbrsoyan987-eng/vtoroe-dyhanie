import Breadcrumbs from '../components/ui/Breadcrumbs';
import { telHref } from '../data/club';
import { useSetting, useSettingList } from '../store/settingsStore';

/** Разделы политики: заголовок + текст, чтобы не дублировать разметку шесть раз */
const SECTIONS = [
  'Общие положения',
  'Какие данные мы собираем',
  'Зачем нужны данные',
  'Кому передаются данные',
  'Удаление данных',
  'Контакты',
];

export default function PrivacyPage() {
  const fullName = useSetting('fullName');
  const city = useSetting('city');
  const email = useSetting('email');
  const phones = useSettingList('phones');

  return (
    <>
      <Breadcrumbs items={[{ label: 'Политика конфиденциальности' }]} />

      <section className="bg-ink pb-14 pt-8 text-paper lg:pb-16">
        <div className="container-x">
          <span className="eyebrow mb-4 text-brand">
            <span className="h-[2px] w-8 bg-brand" />
            Документы
          </span>
          <h1 className="display max-w-3xl text-[2.25rem] sm:text-5xl lg:text-6xl">
            Политика конфиденциальности
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
            Как школа обрабатывает данные, которые вы оставляете в заявках на сайте.
          </p>
        </div>
      </section>

      <section className="bg-paper py-14 lg:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
          {/* Оглавление — якоря по разделам */}
          <nav aria-label="Содержание" className="lg:sticky lg:top-28 lg:self-start">
            <ol className="space-y-2 text-sm">
              {SECTIONS.map((title, i) => (
                <li key={title}>
                  <a
                    href={`#s${i + 1}`}
                    className="flex gap-2 text-graphite transition-colors hover:text-brand"
                  >
                    <span className="font-bold text-line">{i + 1}</span>
                    {title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="max-w-2xl space-y-8 text-sm leading-relaxed text-ink/85">
            <section id="s1" className="scroll-mt-28">
              <h2 className="display mb-3 text-xl text-ink">1. Общие положения</h2>
              <p>
                Настоящая политика описывает, как {fullName} обрабатывает
                персональные данные посетителей сайта. Оставляя заявку, вы
                соглашаетесь с условиями этой политики.
              </p>
            </section>

            <section id="s2" className="scroll-mt-28">
              <h2 className="display mb-3 text-xl text-ink">2. Какие данные мы собираем</h2>
              <ul className="space-y-1.5">
                {[
                  'имя;',
                  'номер телефона — по нему тренер связывается с вами;',
                  'адрес электронной почты — если вы его указали;',
                  'комментарий к заявке: уровень подготовки, удобное время, вопросы.',
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section id="s3" className="scroll-mt-28">
              <h2 className="display mb-3 text-xl text-ink">3. Зачем нужны данные</h2>
              <p>
                Данные используются только для того, чтобы тренер перезвонил вам,
                подтвердил запись и ответил на вопросы о занятиях. Мы не используем
                их для рекламы и не рассылаем без вашего согласия.
              </p>
            </section>

            <section id="s4" className="scroll-mt-28">
              <h2 className="display mb-3 text-xl text-ink">4. Кому передаются данные</h2>
              <p>
                Заявка сохраняется в защищённой базе школы и дублируется письмом на
                рабочую почту. Технические подрядчики (хостинг сайта, база данных,
                сервис доставки писем) обрабатывают данные только для передачи их
                школе. Третьим лицам для рекламы данные не передаются.
              </p>
            </section>

            <section id="s5" className="scroll-mt-28">
              <h2 className="display mb-3 text-xl text-ink">5. Удаление данных</h2>
              <p>
                Вы можете попросить удалить свою заявку и контакты — напишите на
                почту школы или позвоните. Данные удаляются в течение рабочего дня.
              </p>
            </section>

            <section id="s6" className="scroll-mt-28">
              <h2 className="display mb-3 text-xl text-ink">6. Контакты</h2>
              <p>
                {fullName}, {city}. По вопросам обработки персональных
                данных пишите на{' '}
                <a href={`mailto:${email}`} className="font-semibold text-brand hover:underline">
                  {email}
                </a>{' '}
                или звоните:{' '}
                <a href={telHref(phones[0] ?? '')} className="font-semibold text-brand hover:underline">
                  {phones[0]}
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}