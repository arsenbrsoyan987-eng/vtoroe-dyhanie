import { Compass } from 'lucide-react';
import { useSetting } from '../../store/settingsStore';

/**
 * Философия школы — крупное типографическое высказывание между блоками.
 *
 * Текст не разбит на карточки намеренно: это одна мысль основателя, и она
 * должна читаться как заявление, а не как список преимуществ.
 *
 * Приоритеты школы идут следом: после философии они читаются как вывод
 * из неё, а не как отдельный перечень требований.
 */
export default function Philosophy() {
  const aboutText3 = useSetting('aboutText3');

  /**
   * Первая строка настройки — заголовок, остальные — пункты. Если всё
   * вписано одной строкой, показываем её абзацем: пустого блока быть не должно.
   */
  const lines = aboutText3
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const title = lines[0] ?? '';
  const items = lines.slice(1);

  return (
    <section className="overflow-hidden bg-ink py-20 text-paper lg:py-28">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <span className="eyebrow mb-4 text-brand">
              <span className="h-[2px] w-8 bg-brand" />
              Философия школы
            </span>
            <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-brand/15">
              <Compass className="h-6 w-6 text-brand" />
            </div>
          </div>

          <div>
            <p className="display text-2xl leading-snug text-paper sm:text-3xl lg:text-[2.6rem] lg:leading-[1.2]">
              Циклический спорт — это не про идеальные мышцы, это про ясную голову,
              устойчивое тело и внутреннюю силу.
            </p>
            <p className="mt-8 max-w-xl border-l-2 border-brand pl-5 text-base leading-relaxed text-white/70 sm:text-lg">
              Люди приходят бегать ради фигуры, а остаются ради себя.
            </p>

            {lines.length > 0 && (
              <div className="mt-12 border-t border-white/15 pt-8">
                <div className="display text-lg text-paper">{title}</div>
                {items.length > 0 ? (
                  <ul className="mt-4 space-y-2.5">
                    {items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm text-white/75 sm:text-base"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-base leading-relaxed text-white/70">{title}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}