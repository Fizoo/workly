import { Assignment, Person } from './models';
import { computeStats, formatMoney } from './stats';

const people: Person[] = [
  { id: 'a', name: 'A', color: '#fff', rate: 1000 },
  { id: 'b', name: 'B', color: '#000', rate: 1500 },
];

describe('computeStats', () => {
  const asg: Assignment[] = [
    { date: '2026-12-01', personId: 'a' },
    { date: '2026-12-15', personId: 'a' },
    { date: '2026-12-16', personId: 'a', amountOverride: 2500 },
    { date: '2026-12-31', personId: 'b' },
    { date: '2027-01-01', personId: 'b' },
    { date: '2026-12-10', personId: 'ghost' },
  ];

  it('весь місяць: межі включно, чужі місяці й невідомі люди ігноруються', () => {
    const s = computeStats(people, asg, { from: '2026-12-01', to: '2026-12-31' });
    expect(s.rows.map((r) => r.shifts)).toEqual([3, 1]);
    expect(s.totalShifts).toBe(4);
    expect(s.totalEarnings).toBe(1000 + 1000 + 2500 + 1500);
  });

  it('1–15 і 16–кінець розділяють зміни без перетину', () => {
    const first = computeStats(people, asg, { from: '2026-12-01', to: '2026-12-15' });
    const second = computeStats(people, asg, { from: '2026-12-16', to: '2026-12-31' });
    expect(first.totalShifts).toBe(2);
    expect(second.totalShifts).toBe(2);
    expect(first.totalShifts + second.totalShifts).toBe(4);
  });

  it('форматує гривню з комою', () => {
    expect(formatMoney(1500)).toMatch(/1.500,00 грн\.$/);
  });
});
