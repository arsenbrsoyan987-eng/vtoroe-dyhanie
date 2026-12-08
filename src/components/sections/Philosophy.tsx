import { Compass } from 'lucide-react';

/**
 * Философия школы — крупное типографическое высказывание между блоками.
 *
 * Текст не разбит на карточки намеренно: это одна мысль основателя, и она
 * должна читаться как заявление, а не как список преимуществ.
 */
export default function Philosophy() {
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
          </div>
        </div>
      </div>
    </section>
  );
}
