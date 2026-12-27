/** Local calendar date as YYYY-MM-DD. toISOString() would shift the day near midnight. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function minutesSinceMidnight(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** Shifts a YYYY-MM-DD date by whole days. Noon avoids daylight-saving edges. */
export function addDays(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** 0 is Sunday, 6 is Saturday. */
export function getWeekday(dateKey: string): number {
  return new Date(`${dateKey}T12:00:00`).getDay();
}

/** "08:30" to minutes since midnight. */
export function parseTime(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Whole days from one YYYY-MM-DD date to a later one. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}
