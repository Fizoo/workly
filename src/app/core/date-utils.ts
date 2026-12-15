import { Period } from './models';

export const MONTHS = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
export const MONTHS_GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

const pad = (n: number) => String(n).padStart(2, '0');

/** month — 0-based, як у Date. */
export const iso = (y: number, m: number, d: number): string => `${y}-${pad(m + 1)}-${pad(d)}`;

export const daysInMonth = (y: number, m: number): number => new Date(y, m + 1, 0).getDate();

export function parseIso(s: string): { y: number; m: number; d: number } {
  const [y, m, d] = s.split('-').map(Number);
  return { y, m: m - 1, d };
}

export function addDays(s: string, n: number): string {
  const { y, m, d } = parseIso(s);
  const dt = new Date(y, m, d + n);
  return iso(dt.getFullYear(), dt.getMonth(), dt.getDate());
}

export function todayIso(): string {
  const t = new Date();
  return iso(t.getFullYear(), t.getMonth(), t.getDate());
}

export interface Cell {
  iso: string;
  day: number;
  inMonth: boolean;
}

/** Сітка місяця з понеділка: 4–6 повних тижнів, дні сусідніх місяців включені. */
export function monthGrid(y: number, m: number): Cell[] {
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const total = Math.ceil((offset + daysInMonth(y, m)) / 7) * 7;
  const cells: Cell[] = [];
  for (let i = 0; i < total; i++) {
    const d = new Date(y, m, 1 - offset + i);
    cells.push({ iso: iso(d.getFullYear(), d.getMonth(), d.getDate()), day: d.getDate(), inMonth: d.getMonth() === m });
  }
  return cells;
}

export function periodRange(y: number, m: number, p: Period): { from: string; to: string } {
  const last = daysInMonth(y, m);
  if (p === 'first') return { from: iso(y, m, 1), to: iso(y, m, 15) };
  if (p === 'second') return { from: iso(y, m, 16), to: iso(y, m, last) };
  return { from: iso(y, m, 1), to: iso(y, m, last) };
}

export function longDate(s: string): string {
  const { m, d } = parseIso(s);
  return `${d} ${MONTHS_GEN[m]}`;
}
