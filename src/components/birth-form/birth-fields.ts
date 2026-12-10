const currentYear = new Date().getFullYear();

export const birthYears = Array.from({ length: currentYear - 1900 + 1 }, (_, index) => String(currentYear - index));

export const birthMonths = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function daysInMonth(year: string, month: string) {
  const yearNumber = Number(year);
  const monthNumber = Number(month);
  if (!year || !month || monthNumber < 1 || monthNumber > 12) return 31;
  return new Date(Date.UTC(yearNumber, monthNumber, 0)).getUTCDate();
}

export function composeBirthDate(year: string, month: string, day: string, today = new Date()) {
  if (!year || !month || !day) return { ok: false as const, reason: "incomplete" as const };
  const yearNumber = Number(year);
  const monthNumber = Number(month);
  const dayNumber = Number(day);
  const chosen = new Date(Date.UTC(yearNumber, monthNumber - 1, dayNumber));
  const exists =
    chosen.getUTCFullYear() === yearNumber &&
    chosen.getUTCMonth() + 1 === monthNumber &&
    chosen.getUTCDate() === dayNumber;
  if (!exists) return { ok: false as const, reason: "invalid" as const };
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  if (chosen.getTime() > todayUtc) return { ok: false as const, reason: "future" as const };
  return { ok: true as const, value: `${year}-${month}-${String(dayNumber).padStart(2, "0")}` };
}

export function maskBirthTimeInput(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

export function parseBirthTimeInput(raw: string) {
  const trimmed = raw.trim();
  let hourText: string;
  let minuteText: string;
  if (trimmed.includes(":")) {
    const [hour, minute, extra] = trimmed.split(":");
    if (extra !== undefined || !hour?.length || minute === undefined) return null;
    if (!/^\d{1,2}$/.test(hour) || !/^\d{2}$/.test(minute)) return null;
    hourText = hour;
    minuteText = minute;
  } else {
    const digits = trimmed.replace(/\D/g, "");
    if (digits.length !== 3 && digits.length !== 4) return null;
    hourText = digits.length === 3 ? digits.slice(0, 1) : digits.slice(0, 2);
    minuteText = digits.slice(-2);
  }
  const hourNumber = Number(hourText);
  const minuteNumber = Number(minuteText);
  if (hourNumber > 23 || minuteNumber > 59) return null;
  return `${String(hourNumber).padStart(2, "0")}:${minuteText}`;
}

export function composeBirthTime(hour: string, minute: string) {
  return parseBirthTimeInput(`${hour}:${minute}`);
}
