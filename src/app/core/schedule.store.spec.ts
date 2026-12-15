import { TestBed } from '@angular/core/testing';
import { ScheduleRepository } from './repository';
import { ScheduleStore } from './schedule.store';

describe('ScheduleStore', () => {
  let store: InstanceType<typeof ScheduleStore>;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: ScheduleRepository, useValue: { load: () => null, save: () => undefined, clear: () => undefined } }],
    });
    store = TestBed.inject(ScheduleStore);
  });
  const ids = () => store.people().map((p) => p.id);

  it('за замовчуванням 3 людини', () => expect(store.people().length).toBe(3));

  it('повторний клік по тій самій даті прибирає зміну', () => {
    const [a] = ids();
    expect(store.toggleShiftFor('2026-12-05', a)).toBe('ok');
    expect(store.hasShift('2026-12-05', a)).toBe(true);
    store.toggleShiftFor('2026-12-05', a);
    expect(store.hasShift('2026-12-05', a)).toBe(false);
    expect(store.assignments().length).toBe(0);
  });

  it('не більше 3 людей на день', () => {
    const [a, b, c] = ids();
    const d = store.addPerson()!;
    [a, b, c].forEach((id) => store.toggleShiftFor('2026-12-05', id));
    expect(store.toggleShiftFor('2026-12-05', d)).toBe('full');
    expect(store.byDate().get('2026-12-05')!.length).toBe(3);
  });

  it('протягування = один крок скасування', () => {
    const [a] = ids();
    store.beginStroke();
    ['2026-12-01', '2026-12-02', '2026-12-03'].forEach((d) => store.setShift(d, a, true));
    store.endStroke();
    expect(store.assignments().length).toBe(3);
    store.undo();
    expect(store.assignments().length).toBe(0);
    store.redo();
    expect(store.assignments().length).toBe(3);
  });

  it('шаблон 2/2 заповнює правильні дні', () => {
    const [a] = ids();
    const t = store.applyPattern(a, 2, 2, 1);
    expect(t.added).toBeGreaterThan(10);
    const days = store.assignments().map((x) => Number(x.date.slice(8))).sort((x, y) => x - y);
    expect(days.slice(0, 4)).toEqual([1, 2, 5, 6]);
  });

  it('таблиця підсумків: 1–15, 16–кінець і місяць одночасно', () => {
    const [a, b] = ids();
    ['2026-12-01', '2026-12-15', '2026-12-16'].forEach((d) => store.toggleShiftFor(d, a));
    store.toggleShiftFor('2026-12-31', b);
    store.updatePerson(a, { rate: 1000 });
    store.updatePerson(b, { rate: 2000 });
    const t = store.statsTable();
    expect(t.rows[0].first).toEqual({ shifts: 2, earnings: 2000 });
    expect(t.rows[0].second).toEqual({ shifts: 1, earnings: 1000 });
    expect(t.rows[0].month.shifts).toBe(3);
    expect(t.totals.second).toEqual({ shifts: 2, earnings: 3000 });
    expect(t.totals.month).toEqual({ shifts: 4, earnings: 5000 });
  });

  it('вимкнення режиму редагування ховає керування й скидає «Позначити»', () => {
    store.setMode('mark');
    store.openDialog({ kind: 'people' });
    store.toggleEdit();
    expect(store.edit()).toBe(false);
    expect(store.mode()).toBe('view');
    expect(store.dialog()).toBeNull();
    store.toggleEdit();
    expect(store.edit()).toBe(true);
  });

  it('видалення людини прибирає її зміни, останню видалити не можна', () => {
    const [a, b, c] = ids();
    store.toggleShiftFor('2026-12-05', a);
    store.removePerson(a);
    expect(store.assignments().length).toBe(0);
    store.removePerson(b);
    store.removePerson(c);
    expect(store.people().length).toBe(1);
  });
});
