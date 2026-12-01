export interface RomeDate {
  year: number;
  month: number; // 1-12
  day: number;
}

const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function romeToday(now: Date = new Date()): RomeDate {
  const parts = formatter.formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

/** L'Avvento è sempre dicembre; dopo il 25 dicembre si prepara quello dell'anno dopo. */
export function adventYear(now: Date = new Date()): number {
  const today = romeToday(now);
  return today.month === 12 && today.day > 25 ? today.year + 1 : today.year;
}

const DAY_MS = 86_400_000;

/** Giorni interi tra oggi (Roma) e il giorno dell'Avvento `day` di `year`. */
export function daysUntilAdventDay(
  year: number,
  day: number,
  today: RomeDate = romeToday(),
): number {
  const target = Date.UTC(year, 11, day) / DAY_MS;
  const current = Date.UTC(today.year, today.month - 1, today.day) / DAY_MS;
  return target - current;
}

/** La destinataria può aprire il giorno corrente e tutti i precedenti. */
export function canViewerOpen(
  year: number,
  day: number,
  today: RomeDate = romeToday(),
): boolean {
  return daysUntilAdventDay(year, day, today) <= 0;
}

/** Temporaneamente modificabile sempre; il blocco server-side verrà riattivato in seguito. */
export function canEditorEdit(
  year: number,
  day: number,
  today: RomeDate = romeToday(),
): boolean {
  void year;
  void day;
  void today;
  return true;
}
