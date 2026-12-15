import { Assignment, Person } from './models';
import { MONTHS, daysInMonth, iso } from './date-utils';
import { computeStats, formatMoney } from './stats';

const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;

/** CSV з роздільником «;» і BOM, щоб Excel коректно відкрив кирилицю. */
export function buildMonthCsv(people: Person[], assignments: Assignment[], y: number, m: number): string {
  const last = daysInMonth(y, m);
  const stats = computeStats(people, assignments, { from: iso(y, m, 1), to: iso(y, m, last) });
  const lines: string[] = [`${MONTHS[m]} ${y}`, '', 'Людина;Зміни;Заробіток'];
  for (const r of stats.rows) lines.push(`${esc(r.person.name)};${r.shifts};${esc(formatMoney(r.earnings))}`);
  lines.push(`Разом;${stats.totalShifts};${esc(formatMoney(stats.totalEarnings))}`, '', 'Дата;Працюють');
  const names = new Map(people.map((p) => [p.id, p.name]));
  for (let d = 1; d <= last; d++) {
    const date = iso(y, m, d);
    const who = assignments.filter((a) => a.date === date).map((a) => names.get(a.personId) ?? '').filter(Boolean);
    lines.push(`${date};${esc(who.join(', '))}`);
  }
  return '﻿' + lines.join('\r\n');
}

export function downloadText(filename: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
