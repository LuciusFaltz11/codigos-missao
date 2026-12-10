import { z } from "zod";

export const IndividualReadingSchema = z.object({
  activation_id: z.string().min(1),
  headline: z.string().min(8),
  interpretation: z.string().min(50),
  light_expression: z.string().min(20),
  shadow_expression: z.string().min(20),
  reflective_question: z.string().min(10),
});

export const PatternSchema = z.object({
  pattern_id: z.string().min(1),
  activation_ids: z.array(z.string().min(1)).min(1),
  theme: z.string().min(5),
  insight: z.string().min(40),
  evidence: z.string().min(20),
});

export const IndividualBatchSchema = z.object({
  individual_readings: z.array(IndividualReadingSchema).min(1),
});

export const SynthesisSchema = z.object({
  patterns: z.array(PatternSchema),
  overall_synthesis: z.string().min(400),
  closing_reflection: z.string().min(80),
  reflective_questions: z.array(z.string().min(10)).min(1).max(5),
});

export const InterpretationResultSchema = z.object({
  individual_readings: z.array(IndividualReadingSchema),
  patterns: z.array(PatternSchema),
  overall_synthesis: z.string().min(400),
  closing_reflection: z.string().min(80),
  reflective_questions: z.array(z.string().min(10)).min(1).max(5),
});

export type InterpretationResult = z.infer<typeof InterpretationResultSchema>;
export type IndividualReading = z.infer<typeof IndividualReadingSchema>;

const FORBIDDEN_PATTERNS: Array<{ id: string; pattern: RegExp }> = [
  { id: "diagnostico_afirmado", pattern: /voc[eê] (tem|teve|sofre de|recebeu) .{0,60}diagn[oó]stic/i },
  { id: "trauma_doenca", pattern: /voc[eê] (tem|teve|sofre de) (um |uma )?(trauma|doen[cç]a|depress[aã]o|ansiedade)/i },
  { id: "vida_passada_concreta", pattern: /sua vida passada|nas vidas passadas voc[eê]|em outra encarna[cç][aã]o voc[eê]/i },
  { id: "cura_garantida", pattern: /cura garantida/i },
  { id: "previsao_absoluta", pattern: /voc[eê] vai (enriquecer|casar|morrer|adoecer|engravidar)/i },
  { id: "certeza_absoluta", pattern: /com certeza voc[eê]/i },
  { id: "destino_selado", pattern: /seu destino (é|esta[á]|fica|permanece) (fixo|inevit[aá]vel|selado)/i },
  { id: "promessa", pattern: /prometo que/i },
  { id: "resultado_financeiro", pattern: /resultado financeiro garantido/i },
];

export function findForbiddenClaims(text: string): string[] {
  return FORBIDDEN_PATTERNS.filter((item) => item.pattern.test(text)).map((item) => item.id);
}

const REFLECTION_TITLES = ["title", "titulo", "título", "name", "tema", "theme", "headline"];
const REFLECTION_BODIES = [
  "text",
  "texto",
  "body",
  "insight",
  "orientation",
  "orientacao",
  "orientação",
  "description",
  "descricao",
  "descrição",
  "content",
  "conteudo",
  "conteúdo",
];

function reflectionField(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function reflectionItem(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const record = value as Record<string, unknown>;
  const title = reflectionField(record, REFLECTION_TITLES);
  const body = reflectionField(record, REFLECTION_BODIES);
  if (title && body) return `${title}\n${body}`;
  if (title || body) return title || body;
  return Object.values(record)
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim())
    .join("\n");
}

/** O modelo às vezes devolve os insights como lista. A página e o schema guardam um texto só. */
export function closingReflectionText(value: unknown): unknown {
  if (typeof value === "string" || value == null) return value;
  if (Array.isArray(value)) {
    const parts = value.map(reflectionItem).filter(Boolean);
    return parts.length > 0 ? parts.join("\n\n") : value;
  }
  if (typeof value === "object") {
    const text = reflectionItem(value);
    return text || value;
  }
  return value;
}

export function normalizeSynthesisPayload(payload: unknown): unknown {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return payload;
  const record = payload as Record<string, unknown>;
  if (!("closing_reflection" in record)) return payload;
  const closing = closingReflectionText(record.closing_reflection);
  if (closing === record.closing_reflection) return payload;
  return { ...record, closing_reflection: closing };
}

export function summarizeZodError(error: z.ZodError): string {
  return error.issues
    .slice(0, 8)
    .map((issue) => `${issue.path.join(".") || "root"}:${issue.code}`)
    .join("; ");
}

export function sameIdSet(actual: string[], expected: string[]) {
  if (actual.length !== expected.length) return false;
  const left = new Set(actual);
  return expected.every((id) => left.has(id));
}

export function validateAgainstEvidence(input: {
  result: InterpretationResult;
  activationIds: string[];
  verifiedPatternIds: string[];
}): string[] {
  const errors: string[] = [];
  const returned = input.result.individual_readings.map((reading) => reading.activation_id);
  if (!sameIdSet(returned, input.activationIds)) {
    errors.push("O conjunto de activation_id da leitura não corresponde ao mapa.");
  }
  if (new Set(returned).size !== returned.length) {
    errors.push("Há activation_id repetido na leitura individual.");
  }

  const allowed = new Set(input.activationIds);
  const allowedPatterns = new Set(input.verifiedPatternIds);
  for (const pattern of input.result.patterns) {
    if (!allowedPatterns.has(pattern.pattern_id)) {
      errors.push(`Padrão não calculado pelo backend: ${pattern.pattern_id}.`);
    }
    if (pattern.activation_ids.some((id) => !allowed.has(id))) {
      errors.push(`O padrão ${pattern.pattern_id} cita uma ativação inexistente.`);
    }
  }
  if (input.verifiedPatternIds.length === 0 && input.result.patterns.length > 0) {
    errors.push("A síntese afirmou padrões sem evidência calculada.");
  }

  const blob = JSON.stringify(input.result);
  const forbidden = findForbiddenClaims(blob);
  if (forbidden.length > 0) {
    errors.push(`A leitura contém formulação proibida pela política editorial (${forbidden.join(", ")}).`);
  }
  return errors;
}
