import Link from "next/link";
import { notFound } from "next/navigation";
import { ChartReadingExperience, type ChartReadingPoint } from "@/components/chart/chart-reading";
import { CodeReadingSheet } from "@/components/mission-cards/code-reading-sheet";
import { PageShell } from "@/components/site/chrome";
import { formatBrl } from "@/lib/formatters";
import { loadFreePreview } from "@/server/services/charts";

export const dynamic = "force-dynamic";

const statusCopy: Record<string, string> = {
  not_configured: "O motor astronômico não está configurado. Nenhuma posição foi inventada.",
  license_unconfirmed: "A licença do motor astronômico ainda não foi confirmada. Nenhuma posição foi calculada.",
  failed: "O cálculo não pôde ser concluído. Seus dados foram guardados e o mapa pode ser reprocessado.",
  pending: "O cálculo ainda está pendente.",
  calculating: "O cálculo está em andamento.",
  complete: "O mapa foi calculado com os parâmetros registrados nesta versão.",
};

const errorCopy: Record<string, string> = {
  house_system_unavailable: "Placidus não está definido nessa latitude. O mapa não foi trocado para signo inteiro.",
  position_unvalidated: "Uma posição ficou fora da faixa validada do motor. Nenhuma leitura foi gerada com ela.",
  body_unavailable: "O motor não devolveu um ponto necessário. Nenhuma posição foi completada por aproximação.",
  sidereal_ayanamsa_unconfigured: "O zodíaco sideral ainda não tem ayanamsa definido. Nenhum deslocamento foi escolhido.",
};

function formatBirthDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

function previewPoints(preview: {
  freeActivation: {
    pointId: string;
    archetype: string;
    keyword: string;
    decan: 1 | 2 | 3;
    decanRuler: string;
    light: string;
    shadow: string;
    imageUrl: string | null;
    element: string | null;
  } | null;
  interpretationSummary: { body: string; invitation: string } | null;
  activationPoints: Array<{
    pointId: string;
    pointLabel: string;
    signName: string;
    degreeLabel: string;
    houseNumber: number;
    unlocked: boolean;
  }>;
}): ChartReadingPoint[] {
  return preview.activationPoints.map((item) => {
    const free = preview.freeActivation;
    if (!item.unlocked || !free || free.pointId !== item.pointId) {
      return { ...item, code: null };
    }
    return {
      ...item,
      code: {
        archetype: free.archetype,
        keyword: free.keyword,
        decan: free.decan,
        decanRuler: free.decanRuler,
        light: free.light,
        shadow: free.shadow,
        imageUrl: free.imageUrl,
        element: free.element,
      },
      interpretation: preview.interpretationSummary?.body ?? null,
      invitation: preview.interpretationSummary?.invitation ?? null,
    };
  });
}

export default async function PreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const loaded = await loadFreePreview(token);
  if (!loaded) notFound();
  const { preview } = loaded;
  const free = preview.freeActivation;
  const lockedCount = preview.otherActivationCount ?? 0;
  const totalCodes = lockedCount + (free ? 1 : 0);
  const completeHref = preview.entitlement === "active" ? `/mapa/completo/${token}` : `/checkout/${token}`;
  const completeLabel = preview.entitlement === "active" ? "Abrir leitura completa" : "Continuar para a leitura completa";
  const lockedAction = (
    <Link href={completeHref} className="ui-button inline-flex rounded bg-wine px-4 py-3 font-semibold text-white hover:bg-wine-deep">
      {completeLabel}
    </Link>
  );

  return (
    <PageShell>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12">
        <header className="grid gap-2">
          <h1 className="font-display text-4xl">{free ? "Seu primeiro Código" : "Seu mapa astral"}</h1>
          <p className="text-sm">
            {preview.birth.cityLabel} · {formatBirthDate(preview.birth.localDate)} · {preview.birth.localTime} · {preview.birth.timezone}
          </p>
          {preview.status !== "complete" || preview.errorCode ? (
            <p className="text-sm text-muted">
              {(preview.errorCode && errorCopy[preview.errorCode]) || statusCopy[preview.status] || statusCopy.pending}
            </p>
          ) : null}
        </header>
        {preview.notice ? <p className="border-l-2 border-gold bg-canvas px-4 py-3 text-sm">{preview.notice}</p> : null}
        {free ? (
          <CodeReadingSheet
            pointLabel={free.pointLabel}
            archetype={free.archetype}
            keyword={free.keyword}
            signName={free.signName}
            degreeLabel={free.degreeLabel}
            houseNumber={free.houseNumber}
            decan={free.decan}
            decanRuler={free.decanRuler}
            element={free.element}
            light={free.light}
            shadow={free.shadow}
            imageUrl={free.imageUrl}
            expression={preview.interpretationSummary?.body}
          />
        ) : null}
        {preview.chart ? (
          <ChartReadingExperience
            chart={preview.chart}
            points={previewPoints(preview)}
            initialPointId={free?.pointId ?? null}
            heading="O seu mapa"
            lockedCount={lockedCount}
            lockedAction={lockedAction}
            showPanel={!free}
            caption={
              free
                ? "O Código acima está marcado nesta roda. Os outros pontos mostram a posição, sem Luz, Sombra ou leitura."
                : undefined
            }
          />
        ) : free ? null : (
          <p className="border border-border bg-surface p-6">Ainda não há um mapa calculado para mostrar.</p>
        )}
        <section className="border-t border-gold bg-wine px-6 py-8 text-white">
          <h2 className="font-display text-3xl">A leitura completa integra este mapa</h2>
          <p className="mt-3 max-w-2xl text-white/80">
            {preview.interpretationSummary?.invitation ??
              (totalCodes > 1
                ? `Além deste encontro, há ${lockedCount} ${lockedCount === 1 ? "outro Código" : "outros Códigos"} neste mapa. A leitura completa reúne cerca de ${totalCodes} Códigos, a Luz e a Sombra no contexto de cada ponto e uma síntese.`
                : "A leitura completa reúne os Códigos deste mapa, a Luz e a Sombra no contexto de cada ponto e uma síntese.")}
          </p>
          <p className="mt-4 text-lg">{preview.price ? formatBrl(preview.price.cents) : "Preço ainda não publicado"}</p>
          <Link href={completeHref} className="ui-button mt-4 inline-flex rounded bg-white px-4 py-3 font-semibold text-wine hover:bg-canvas">
            {completeLabel}
          </Link>
        </section>
        <p className="text-sm text-muted">{preview.disclaimer}</p>
      </div>
    </PageShell>
  );
}
