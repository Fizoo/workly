import { addDays, daysInMonth, monthGrid, periodRange } from './date-utils';

describe('date-utils', () => {
  it('рахує дні в місяці, включно з лютим високосного року', () => {
    expect(daysInMonth(2026, 1)).toBe(28);
    expect(daysInMonth(2028, 1)).toBe(29);
    expect(daysInMonth(2026, 3)).toBe(30);
    expect(daysInMonth(2026, 11)).toBe(31);
  });

  it('сітка починається з понеділка і складається з повних тижнів', () => {
    const g = monthGrid(2026, 11); // грудень 2026: 1-ше = вівторок
    expect(g.length % 7).toBe(0);
    expect(g[0].iso).toBe('2026-11-30');
    expect(g[0].inMonth).toBe(false);
    expect(g[1].iso).toBe('2026-12-01');
    expect(g.filter((c) => c.inMonth).length).toBe(31);
  });

  it('період 1–15 та 16–кінець', () => {
    expect(periodRange(2026, 1, 'first')).toEqual({ from: '2026-02-01', to: '2026-02-15' });
    expect(periodRange(2026, 1, 'second')).toEqual({ from: '2026-02-16', to: '2026-02-28' });
    expect(periodRange(2028, 1, 'second').to).toBe('2028-02-29');
    expect(periodRange(2026, 11, 'month')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
  });

  it('addDays переходить через межу місяця й року', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});
