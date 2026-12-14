import { SignGlyph } from "@/components/astrology/sign-glyph";
import { elementLabel } from "@/lib/constants/astrology";

export function CodeReadingSheet({
  pointLabel,
  archetype,
  keyword,
  signName,
  degreeLabel,
  houseNumber,
  decan,
  decanRuler,
  element,
  light,
  shadow,
  imageUrl,
  expression,
}: {
  pointLabel: string;
  archetype: string;
  keyword: string;
  signName: string;
  degreeLabel: string;
  houseNumber: number;
  decan: number;
  decanRuler: string;
  element?: string | null;
  light: string;
  shadow: string;
  imageUrl?: string | null;
  expression?: string | null;
}) {
  const elementName = element ? elementLabel(element) : "";
  const minutes = degreeLabel.match(/^(\d+)°(\d+)/);
  const degree = minutes ? `${Number(minutes[1])}°${minutes[2]}'` : degreeLabel;
  const position = `${signName} ${degree} · Casa ${houseNumber}`;
  const meta = [elementName, `Decanato ${decan}`, `Regência: ${decanRuler}`].filter(Boolean).join(" · ");

  return (
    <article className="grid gap-6 rounded-lg bg-[#FBF7F0] p-4 text-[#2A2420] sm:p-8">
      <div className="grid items-start gap-6 md:grid-cols-[minmax(11rem,16rem)_1fr]">
        <div className="order-2 mx-auto w-full max-w-64 md:order-1">
          <div className="aspect-[2/3] overflow-hidden rounded-lg border border-[#C7A96B] bg-[#F6F1E6]">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt={`Carta ${archetype}`} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center px-6 text-center">
                <p className="font-display text-3xl text-[#5C2E45]">{archetype}</p>
              </div>
            )}
          </div>
        </div>
        <div className="order-1 grid content-start gap-4 md:order-2">
          <div>
            <p className="text-sm tracking-[0.18em] text-[#5C2E45] uppercase">{pointLabel}</p>
            <h2 className="font-display text-4xl leading-tight text-[#5C2E45] sm:text-5xl">{archetype}</h2>
          </div>
          <p className="w-fit rounded-full border border-[#C7A96B] px-3 py-1 text-xs tracking-[0.08em] text-[#5C2E45] uppercase">
            Verbo de ação: {keyword}
          </p>
          <div className="rounded-lg border border-[#C7A96B] p-4">
            <p className="text-xs tracking-[0.12em] text-[#6A6258] uppercase">Posição astrológica</p>
            <div className="mt-2 flex items-center gap-3">
              <SignGlyph name={signName} className="size-7 shrink-0 text-[#5C2E45]" />
              <div>
                <p className="text-lg text-[#5C2E45]">{position}</p>
                <p className="text-sm text-[#6A6258]">{meta}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-[#6A6258]">Este regente é do decanato, não o ponto que ativou o Código.</p>
          </div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <section className="rounded-lg bg-[#F6EDD8] p-4">
          <h3 className="text-xs tracking-[0.14em] text-[#5C2E45] uppercase">Luz</h3>
          <p className="mt-2 text-sm leading-6">{light}</p>
        </section>
        <section className="rounded-lg bg-[#EDE4F0] p-4">
          <h3 className="text-xs tracking-[0.14em] text-[#5C2E45] uppercase">Sombra</h3>
          <p className="mt-2 text-sm leading-6">{shadow}</p>
        </section>
      </div>
      {expression ? (
        <section className="grid gap-3">
          <h3 className="text-center font-display text-2xl tracking-wide text-[#5C2E45]">A expressão deste código</h3>
          <p className="text-[15px] leading-7">{expression}</p>
        </section>
      ) : null}
    </article>
  );
}
