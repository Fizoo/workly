export const MAX_PER_DAY = 3;
export const MAX_PEOPLE = 12;
export const SCHEMA_VERSION = 1;

export interface Person {
  id: string;
  name: string;
  color: string;
  /** Ставка за одну зміну, грн. */
  rate: number;
  /** Мініфото (data URL, квадрат ~128px). Необов'язкове. */
  avatar?: string;
}

export interface Assignment {
  /** YYYY-MM-DD */
  date: string;
  personId: string;
  /** Індивідуальна сума за цей день замість ставки. */
  amountOverride?: number;
}

export interface DayNote {
  date: string;
  text: string;
}

export interface ScheduleData {
  version: number;
  people: Person[];
  assignments: Assignment[];
  notes: DayNote[];
}

export type Period = 'month' | 'first' | 'second';

export const NEON_PRESETS = [
  '#4ade80', '#a855f7', '#22d3ee', '#ff2bd6', '#fbbf24',
  '#60a5fa', '#fb7185', '#f97316', '#a3e635', '#2dd4bf',
];

export const newId = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

export function defaultPeople(): Person[] {
  return [
    { id: newId(), name: 'Людина 1', color: NEON_PRESETS[0], rate: 1500 },
    { id: newId(), name: 'Людина 2', color: NEON_PRESETS[1], rate: 1500 },
    { id: newId(), name: 'Людина 3', color: NEON_PRESETS[2], rate: 1500 },
  ];
}

/** Обирає чорний або білий текст для кольору фону (WCAG-орієнтована яскравість). */
export function contrastText(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return '#0a0716';
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.35 ? '#0a0716' : '#ffffff';
}
