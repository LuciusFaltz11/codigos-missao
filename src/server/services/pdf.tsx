import path from "node:path";
import React from "react";
import { Circle, Document, Font, Image, Page, Path, StyleSheet, Svg, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { elementLabel, pointLabel, signBySlug, SIGNS } from "@/lib/constants/astrology";
import { signGlyphParts, type GlyphPart } from "@/features/astrology/glyph-paths";
import { formatDegreeMinutes } from "@/features/astrology/longitude";
import type { NatalChartView } from "@/features/astrology/wheel";
import type { InterpretationResult } from "@/features/interpretation/validate";
import type { MissionActivation } from "@/features/missions/activate";
import {
  CARTOGRAPHY_CLOSING,
  CODE_EXPRESSION_TITLE,
  CODE_REFLECT_TITLE,
  COVER_BRAND,
  COVER_READING,
  GUIDE_DISCLAIMER,
  GUIDE_PARAGRAPHS,
  GUIDE_TABLE_TITLE,
  GUIDE_TIPS,
  GUIDE_TIPS_TITLE,
  GUIDE_TITLE,
  INSPIRATION_IMPACT,
  INSPIRATION_INTRO,
  INSPIRATION_INVITE,
  INSPIRATION_NOTES,
  INSPIRATION_QUOTE,
  INSPIRATION_RIGHTS,
  INSPIRATION_SIGNATURE,
  INSPIRATION_TITLE,
  SYNTHESIS_TITLE,
  WHEEL_TITLE,
} from "@/features/reading/pdf-copy";
import { formatPdfPlace, orderedActivations } from "@/features/reading/pdf-structure";
import { sanitizePdfText } from "@/features/reading/pdf-text";
import { PdfNatalWheel } from "@/server/services/pdf-wheel";

Font.registerHyphenationCallback((word) => [word]);

const COVER_ART = path.join(process.cwd(), "public/capa_pdf.jpg");
const GUIDE_BANNER = path.join(process.cwd(), "public/faixa_pdf.png");

const ink = "#2A2420";
const muted = "#6A6258";
const plum = "#5C2E45";
const gold = "#C7A96B";
const goldSoft = "#F6F1E6";
const cream = "#FBF7F0";
const luz = "#F6EDD8";
const sombra = "#EDE4F0";
const black = "#07070B";

const styles = StyleSheet.create({
  cover: {
    backgroundColor: black,
    color: gold,
    paddingTop: 22,
    paddingHorizontal: 28,
    paddingBottom: 28,
    fontFamily: "Times-Roman",
  },
  coverArt: { width: "100%", height: 314, objectFit: "contain", marginBottom: 28 },
  coverBrand: { fontFamily: "Helvetica", fontSize: 11, letterSpacing: 3.4, textAlign: "center", color: gold, marginBottom: 8 },
  coverRule: { height: 0.6, backgroundColor: gold, width: 120, alignSelf: "center", marginBottom: 12 },
  coverReading: { fontSize: 26, textAlign: "center", color: gold, marginBottom: 16 },
  nameFrame: { alignSelf: "center", borderWidth: 1, borderColor: gold, borderRadius: 28, padding: 5, marginBottom: 18 },
  nameInner: { borderWidth: 0.6, borderColor: gold, borderRadius: 24, paddingVertical: 8, paddingHorizontal: 28 },
  coverName: { fontSize: 16, letterSpacing: 1.4, textAlign: "center", color: gold },
  metaRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 7 },
  metaText: { fontFamily: "Helvetica", fontSize: 11, color: gold },
  page: {
    backgroundColor: cream,
    color: ink,
    paddingTop: 28,
    paddingHorizontal: 32,
    paddingBottom: 52,
    fontFamily: "Times-Roman",
    fontSize: 11,
    lineHeight: 1.45,
  },
  banner: { width: "100%", height: 99, objectFit: "contain", marginBottom: 8 },
  footer: {
    position: "absolute",
    left: 32,
    right: 32,
    bottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.6,
    borderTopColor: gold,
    paddingTop: 6,
  },
  footerText: { fontFamily: "Helvetica", fontSize: 8, letterSpacing: 0.3, color: muted },
  guideTitle: { fontSize: 20, color: plum, textAlign: "center", marginBottom: 12 },
  guideRow: { flexDirection: "row", marginBottom: 10 },
  guideCopy: { flex: 1.25, paddingRight: 10 },
  guideParagraph: { fontFamily: "Helvetica", fontSize: 8.5, lineHeight: 1.45, color: ink, marginBottom: 6 },
  tipsCard: { flex: 0.9, borderWidth: 0.8, borderColor: gold, borderRadius: 8, overflow: "hidden" },
  tipsTitle: { backgroundColor: plum, color: goldSoft, fontFamily: "Helvetica", fontSize: 9, textAlign: "center", paddingVertical: 5 },
  tip: { fontFamily: "Helvetica", fontSize: 7.6, lineHeight: 1.4, color: ink, paddingHorizontal: 8, paddingVertical: 4 },
  disclaimer: { fontFamily: "Times-Italic", fontSize: 8.5, lineHeight: 1.4, color: plum, textAlign: "center", marginBottom: 12 },
  tableTitle: { fontSize: 13, letterSpacing: 0.6, color: plum, textAlign: "center", marginBottom: 8 },
  tableHead: { flexDirection: "row", backgroundColor: plum, paddingVertical: 4, paddingHorizontal: 4 },
  tableHeadText: { fontFamily: "Helvetica", fontSize: 7, color: goldSoft },
  tableRow: { flexDirection: "row", paddingVertical: 2.4, paddingHorizontal: 4, borderBottomWidth: 0.4, borderBottomColor: "#E4D8C4" },
  cellNumber: { width: 22, fontFamily: "Helvetica", fontSize: 8, color: plum },
  cellPoint: { width: 92, fontFamily: "Helvetica", fontSize: 8, color: ink },
  cellCode: { flex: 1, fontSize: 8.5, color: plum, paddingRight: 6 },
  cellPlace: { width: 168, fontFamily: "Helvetica", fontSize: 7.5, color: ink, textAlign: "right" },
  wheelTitle: { fontSize: 20, color: plum, textAlign: "center", marginBottom: 8 },
  wheelNote: { fontFamily: "Helvetica", fontSize: 9, color: muted, textAlign: "center", marginBottom: 8 },
  overviewWheel: { width: 470, alignSelf: "center" },
  codeHero: { flexDirection: "row", marginBottom: 10 },
  cardWrap: { width: 168, height: 230, marginRight: 12, position: "relative" },
  cardFrame: { width: 168, height: 230, borderWidth: 1.2, borderColor: gold, borderRadius: 8, backgroundColor: goldSoft, overflow: "hidden" },
  cardImage: { width: "100%", height: "100%", objectFit: "cover" },
  placeholder: { flex: 1, justifyContent: "center", alignItems: "center", padding: 8 },
  placeholderTitle: { fontSize: 10, color: plum, textAlign: "center" },
  signBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: plum,
    alignItems: "center",
    justifyContent: "center",
  },
  codeCopy: { flex: 1 },
  pointName: { fontFamily: "Helvetica", fontSize: 11, letterSpacing: 2, color: plum, marginBottom: 2 },
  archetype: { fontSize: 20, color: plum, lineHeight: 1.15, marginBottom: 8 },
  verbPill: { alignSelf: "flex-start", borderWidth: 0.8, borderColor: gold, borderRadius: 12, paddingVertical: 3, paddingHorizontal: 8, marginBottom: 8 },
  verbText: { fontFamily: "Helvetica", fontSize: 8, letterSpacing: 0.6, color: plum },
  positionBox: { borderWidth: 0.8, borderColor: gold, borderRadius: 8, padding: 8 },
  positionKicker: { fontFamily: "Helvetica", fontSize: 7, letterSpacing: 0.8, color: muted, marginBottom: 4 },
  positionRow: { flexDirection: "row", alignItems: "center" },
  positionMain: { fontSize: 11, color: plum, marginBottom: 2 },
  positionMeta: { fontFamily: "Helvetica", fontSize: 8, color: muted },
  pair: { flexDirection: "row", marginBottom: 10 },
  lightCard: { flex: 1, backgroundColor: luz, borderRadius: 8, padding: 8, marginRight: 6 },
  shadowCard: { flex: 1, backgroundColor: sombra, borderRadius: 8, padding: 8, marginLeft: 6 },
  pairLabel: { fontFamily: "Helvetica", fontSize: 8, letterSpacing: 1, color: plum, marginBottom: 3 },
  pairBody: { fontFamily: "Helvetica", fontSize: 8, lineHeight: 1.4, color: ink },
  expressionTitle: { fontSize: 12, letterSpacing: 0.8, color: plum, textAlign: "center", marginBottom: 6 },
  narrative: { fontFamily: "Helvetica", fontSize: 9.5, lineHeight: 1.5, color: ink, marginBottom: 10 },
  reflect: { backgroundColor: plum, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12 },
  reflectTitle: { fontFamily: "Helvetica", fontSize: 8, letterSpacing: 1.2, color: gold, marginBottom: 3 },
  reflectBody: { fontFamily: "Times-Italic", fontSize: 11, lineHeight: 1.4, color: goldSoft },
  heading: { fontSize: 20, color: plum, marginBottom: 12 },
  body: { fontFamily: "Helvetica", fontSize: 10.5, lineHeight: 1.55, color: ink, marginBottom: 8 },
  pattern: { marginBottom: 10 },
  patternTheme: { fontSize: 13, color: plum, marginBottom: 3 },
  cartography: { fontFamily: "Helvetica", fontSize: 10, lineHeight: 1.55, color: ink, marginTop: 6 },
  inspireTitle: { fontFamily: "Helvetica", fontSize: 10, letterSpacing: 1.6, color: gold, marginBottom: 10 },
  inspireIntro: { fontFamily: "Helvetica", fontSize: 10, color: muted, marginBottom: 12 },
  inspireNote: { fontFamily: "Helvetica", fontSize: 10, lineHeight: 1.45, color: ink, marginBottom: 6 },
  inspireImpact: { fontSize: 15, color: plum, marginTop: 16, marginBottom: 10, lineHeight: 1.3 },
  inspireQuote: { fontFamily: "Times-Italic", fontSize: 12, lineHeight: 1.45, color: plum, marginTop: 8, marginBottom: 18 },
  inspireSign: { fontFamily: "Helvetica", fontSize: 9, color: muted, marginBottom: 4 },
});

export type ReportDocumentInput = {
  name: string;
  cityLabel: string;
  localDate: string;
  localTime: string;
  timezone: string;
  methodologyVersion: string;
  calculationVersion: string;
  notice: string;
  activations: MissionActivation[];
  reading: InterpretationResult;
  cardImages?: Record<string, string>;
  chart?: NatalChartView | null;
};

function formatPdfDate(iso: string) {
  const [year, month, day] = iso.split("-");
  if (!year || !month || !day) return iso;
  return `${day}/${month}/${year}`;
}

function PageFooter({ name }: { name: string }) {
  return (
    <View style={styles.footer} fixed>
      <Text style={styles.footerText}>Códigos da Missão · {name}</Text>
      <Text style={styles.footerText} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  );
}

function Glyph({ parts, size, color }: { parts: GlyphPart[]; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {parts.map((part, index) =>
        part.type === "circle" ? (
          <Circle
            key={index}
            cx={part.cx}
            cy={part.cy}
            r={part.r}
            fill={part.fill ? color : "none"}
            stroke={color}
            strokeWidth={1.8}
          />
        ) : (
          <Path
            key={index}
            d={part.d}
            fill={part.fill ? color : "none"}
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ),
      )}
    </Svg>
  );
}

function SignBadge({ signSlug }: { signSlug: string }) {
  const index = SIGNS.findIndex((sign) => sign.slug === signSlug);
  return (
    <View style={styles.signBadge}>
      <Glyph parts={signGlyphParts(index)} size={16} color={goldSoft} />
    </View>
  );
}

function CardPortrait({ src, archetype }: { src?: string; archetype: string }) {
  return (
    <View style={styles.cardFrame}>
      {src ? (
        <Image src={src} style={styles.cardImage} />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderTitle}>{archetype}</Text>
        </View>
      )}
    </View>
  );
}

function positionLine(activation: MissionActivation) {
  return `${activation.signName} ${formatDegreeMinutes(activation.degreeWithinSign)} · Casa ${activation.houseNumber}`;
}

function positionMeta(activation: MissionActivation) {
  const element = elementLabel(signBySlug(activation.signSlug)?.element ?? "");
  return `${element} · Decanato ${activation.code.decan} · Regência: ${activation.code.decanRuler}`;
}

function ReportDocument(input: ReportDocumentInput) {
  const images = input.cardImages ?? {};
  const activations = orderedActivations(input.activations);
  const readingsById = new Map(input.reading.individual_readings.map((item) => [item.activation_id, item]));
  const markedPointIds = activations.map((item) => item.natalPointId);
  const place = formatPdfPlace(input.cityLabel);

  return (
    <Document
      title={`Códigos da Missão, ${input.name}`}
      author="Códigos da Missão"
      subject={`Metodologia ${input.methodologyVersion}`}
    >
      <Page size="A4" style={styles.cover}>
        <Image src={COVER_ART} style={styles.coverArt} />
        <Text style={styles.coverBrand}>{COVER_BRAND}</Text>
        <View style={styles.coverRule} />
        <Text style={styles.coverReading}>{COVER_READING}</Text>
        <View style={styles.nameFrame}>
          <View style={styles.nameInner}>
            <Text style={styles.coverName}>{input.name.toLocaleUpperCase("pt-BR")}</Text>
          </View>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>Data de nascimento: {formatPdfDate(input.localDate)}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>Horário: {input.localTime}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>Local: {place}</Text>
        </View>
      </Page>

      <Page size="A4" style={styles.page}>
        <PageFooter name={input.name} />
        <Image src={GUIDE_BANNER} style={styles.banner} />
        <Text style={styles.guideTitle}>{GUIDE_TITLE}</Text>
        <View style={styles.guideRow}>
          <View style={styles.guideCopy}>
            {GUIDE_PARAGRAPHS.map((paragraph) => (
              <Text key={paragraph.slice(0, 24)} style={styles.guideParagraph}>
                {paragraph}
              </Text>
            ))}
          </View>
          <View style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>{GUIDE_TIPS_TITLE}</Text>
            {GUIDE_TIPS.map((tip) => (
              <Text key={tip.slice(0, 24)} style={styles.tip}>
                {tip}
              </Text>
            ))}
          </View>
        </View>
        <Text style={styles.disclaimer}>{GUIDE_DISCLAIMER}</Text>
        <Text style={styles.tableTitle}>{GUIDE_TABLE_TITLE}</Text>
        <View style={styles.tableHead}>
          <Text style={[styles.tableHeadText, { width: 22 }]}>Nº</Text>
          <Text style={[styles.tableHeadText, { width: 92 }]}>Ponto</Text>
          <Text style={[styles.tableHeadText, { flex: 1 }]}>Arquétipo</Text>
          <Text style={[styles.tableHeadText, { width: 168, textAlign: "right" }]}>Posição no mapa</Text>
        </View>
        {activations.map((activation, index) => (
          <View key={activation.id} style={styles.tableRow} wrap={false}>
            <Text style={styles.cellNumber}>{index + 1}</Text>
            <Text style={styles.cellPoint}>{pointLabel(activation.natalPointId)}</Text>
            <Text style={styles.cellCode}>{activation.code.archetype}</Text>
            <Text style={styles.cellPlace}>{positionLine(activation)}</Text>
          </View>
        ))}
      </Page>

      {input.chart ? (
        <Page size="A4" style={styles.page}>
          <PageFooter name={input.name} />
          <Text style={styles.wheelTitle}>{WHEEL_TITLE}</Text>
          <Text style={styles.wheelNote}>As posições da tabela anterior estão marcadas nesta roda.</Text>
          <View style={styles.overviewWheel}>
            <PdfNatalWheel chart={input.chart} markedPointIds={markedPointIds} />
          </View>
        </Page>
      ) : null}

      {activations.map((activation) => {
        const reading = readingsById.get(activation.id);
        if (!reading) return null;
        return (
          <Page key={activation.id} size="A4" style={styles.page}>
            <PageFooter name={input.name} />
            <View style={styles.codeHero} wrap={false}>
              <View style={styles.cardWrap}>
                <CardPortrait src={images[activation.code.id]} archetype={activation.code.archetype} />
                <SignBadge signSlug={activation.signSlug} />
              </View>
              <View style={styles.codeCopy}>
                <Text style={styles.pointName}>{pointLabel(activation.natalPointId).toLocaleUpperCase("pt-BR")}</Text>
                <Text style={styles.archetype}>{activation.code.archetype}</Text>
                <View style={styles.verbPill}>
                  <Text style={styles.verbText}>VERBO DE AÇÃO: {activation.code.keyword.toLocaleUpperCase("pt-BR")}</Text>
                </View>
                <View style={styles.positionBox}>
                  <Text style={styles.positionKicker}>POSIÇÃO ASTROLÓGICA</Text>
                  <View style={styles.positionRow}>
                    <Glyph parts={signGlyphParts(SIGNS.findIndex((sign) => sign.slug === activation.signSlug))} size={22} color={plum} />
                    <View style={{ marginLeft: 8, flex: 1 }}>
                      <Text style={styles.positionMain}>{positionLine(activation)}</Text>
                      <Text style={styles.positionMeta}>{positionMeta(activation)}</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
            <View style={styles.pair} wrap={false}>
              <View style={styles.lightCard}>
                <Text style={styles.pairLabel}>LUZ</Text>
                <Text style={styles.pairBody}>{sanitizePdfText(activation.code.light)}</Text>
              </View>
              <View style={styles.shadowCard}>
                <Text style={styles.pairLabel}>SOMBRA</Text>
                <Text style={styles.pairBody}>{sanitizePdfText(activation.code.shadow)}</Text>
              </View>
            </View>
            <Text style={styles.expressionTitle}>{CODE_EXPRESSION_TITLE.toLocaleUpperCase("pt-BR")}</Text>
            <Text style={styles.narrative}>{sanitizePdfText(reading.interpretation)}</Text>
            <View style={styles.reflect} wrap={false}>
              <Text style={styles.reflectTitle}>{CODE_REFLECT_TITLE.toLocaleUpperCase("pt-BR")}</Text>
              <Text style={styles.reflectBody}>{sanitizePdfText(reading.reflective_question)}</Text>
            </View>
          </Page>
        );
      })}

      <Page size="A4" style={styles.page}>
        <PageFooter name={input.name} />
        <Text style={styles.heading}>{SYNTHESIS_TITLE}</Text>
        {input.reading.patterns.map((pattern) => (
          <View key={pattern.pattern_id} style={styles.pattern} wrap={false}>
            <Text style={styles.patternTheme}>{sanitizePdfText(pattern.theme)}</Text>
            <Text style={styles.body}>{sanitizePdfText(pattern.insight)}</Text>
          </View>
        ))}
        <Text style={styles.cartography}>{CARTOGRAPHY_CLOSING}</Text>
      </Page>

      <Page size="A4" style={styles.page}>
        <PageFooter name={input.name} />
        <Text style={styles.inspireTitle}>{INSPIRATION_TITLE}</Text>
        <Text style={styles.inspireIntro}>{INSPIRATION_INTRO}</Text>
        {INSPIRATION_NOTES.map((note) => (
          <Text key={note} style={styles.inspireNote}>
            • {note}
          </Text>
        ))}
        <Text style={styles.inspireImpact}>{INSPIRATION_IMPACT}</Text>
        <Text style={styles.body}>{INSPIRATION_INVITE}</Text>
        <Text style={styles.inspireQuote}>{INSPIRATION_QUOTE}</Text>
        <Text style={styles.inspireSign}>{INSPIRATION_SIGNATURE}</Text>
        <Text style={styles.inspireSign}>{INSPIRATION_RIGHTS}</Text>
      </Page>
    </Document>
  );
}

export function renderReportPdf(input: ReportDocumentInput) {
  return renderToBuffer(<ReportDocument {...input} />);
}
