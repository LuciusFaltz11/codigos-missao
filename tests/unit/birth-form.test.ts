import { describe, expect, it } from "vitest";
import { composeBirthDate, composeBirthTime, daysInMonth, maskBirthTimeInput, parseBirthTimeInput } from "@/components/birth-form/birth-fields";

describe("data do formulário", () => {
  const today = new Date(2026, 9, 22);

  it("monta 4 de outubro de 2003", () => {
    expect(composeBirthDate("2003", "10", "04", today)).toEqual({ ok: true, value: "2003-10-04" });
  });

  it("recusa 31 de fevereiro e uma data futura", () => {
    expect(composeBirthDate("2003", "02", "31", today).ok).toBe(false);
    expect(composeBirthDate("2026", "10", "23", today)).toMatchObject({ ok: false, reason: "future" });
  });

  it("fevereiro de 2004 tem 29 dias e fevereiro de 2003 tem 28", () => {
    expect(daysInMonth("2004", "02")).toBe(29);
    expect(daysInMonth("2003", "02")).toBe(28);
  });

  it("monta 13:45", () => {
    expect(composeBirthTime("13", "45")).toBe("13:45");
    expect(composeBirthTime("24", "00")).toBeNull();
  });

  it("aceita horário 24h digitado e recusa hora ou minuto inválidos", () => {
    expect(parseBirthTimeInput("9:30")).toBe("09:30");
    expect(parseBirthTimeInput("09:30")).toBe("09:30");
    expect(parseBirthTimeInput("930")).toBe("09:30");
    expect(parseBirthTimeInput("0930")).toBe("09:30");
    expect(parseBirthTimeInput("0:30")).toBe("00:30");
    expect(parseBirthTimeInput("00:00")).toBe("00:00");
    expect(parseBirthTimeInput("23:59")).toBe("23:59");
    expect(parseBirthTimeInput("24:00")).toBeNull();
    expect(parseBirthTimeInput("12:60")).toBeNull();
    expect(parseBirthTimeInput("14:3")).toBeNull();
  });

  it("mascara a digitação como HH:MM", () => {
    expect(maskBirthTimeInput("0930")).toBe("09:30");
    expect(maskBirthTimeInput("14:30")).toBe("14:30");
    expect(maskBirthTimeInput("9")).toBe("9");
    expect(maskBirthTimeInput("14305")).toBe("14:30");
  });
});

describe("formatação", () => {
  it("formata data, horário de Brasília e e-mail mascarado", async () => {
    const { formatDatePt, formatDateTimePt, maskEmail } = await import("@/lib/formatters");
    expect(formatDatePt("1990-06-10")).toBe("10/06/1990");
    expect(formatDateTimePt("2026-10-23T18:05:00.000Z")).toBe("23/10/2026, 15:05");
    expect(maskEmail("maria@example.com")).toBe("m***@example.com");
  });
});