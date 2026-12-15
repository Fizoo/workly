import { Assignment, Person } from './models';

export interface PersonStat {
  person: Person;
  shifts: number;
  earnings: number;
}

export interface Stats {
  rows: PersonStat[];
  totalShifts: number;
  totalEarnings: number;
}

/** Чиста функція: зміни та заробіток за діапазон дат (включно). Заробіток = ставка або індивідуальна сума. */
export function computeStats(
  people: Person[],
  assignments: Assignment[],
  range: { from: string; to: string },
): Stats {
  const rows: PersonStat[] = people.map((person) => ({ person, shifts: 0, earnings: 0 }));
  const byId = new Map(rows.map((r) => [r.person.id, r]));
  for (const a of assignments) {
    if (a.date < range.from || a.date > range.to) continue;
    const row = byId.get(a.personId);
    if (!row) continue;
    row.shifts += 1;
    row.earnings += a.amountOverride ?? row.person.rate;
  }
  return {
    rows,
    totalShifts: rows.reduce((s, r) => s + r.shifts, 0),
    totalEarnings: rows.reduce((s, r) => s + r.earnings, 0),
  };
}

const money = new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatMoney = (v: number): string => `${money.format(v)} грн.`;

const moneyShort = new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
/** Без «грн» і без копійок, якщо їх немає: 10 500. Для компактних таблиць. */
export const formatMoneyShort = (v: number): string => moneyShort.format(v);
