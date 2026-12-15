import { computed, effect, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import {
  Assignment, DayNote, MAX_PEOPLE, MAX_PER_DAY, NEON_PRESETS, Person,
  SCHEMA_VERSION, ScheduleData, defaultPeople, newId,
} from './models';
import { Cell, addDays, daysInMonth, iso, monthGrid, parseIso, periodRange, todayIso } from './date-utils';
import { computeStats } from './stats';

export interface PeriodSum { shifts: number; earnings: number }
export interface StatsRow { person: Person; first: PeriodSum; second: PeriodSum; month: PeriodSum }
export interface StatsTable { rows: StatsRow[]; totals: { first: PeriodSum; second: PeriodSum; month: PeriodSum } }

const EDIT_KEY = 'shift-calendar:edit';
function loadEdit(): boolean {
  try { return localStorage.getItem(EDIT_KEY) !== '0'; } catch { return true; }
}
import { ScheduleRepository } from './repository';

export type Mode = 'view' | 'mark';
export type Dialog =
  | { kind: 'people' }
  | { kind: 'templates' }
  | { kind: 'settings' }
  | { kind: 'day'; iso: string }
  | null;
export type ShiftResult = 'ok' | 'noop' | 'full';

interface State {
  people: Person[];
  assignments: Assignment[];
  notes: DayNote[];
  year: number;
  month: number;
  /** true = показано керування (Позначити, Люди, Шаблони), false = лише календар і підсумки. */
  edit: boolean;
  mode: Mode;
  activePersonId: string | null;
  dialog: Dialog;
  toast: { id: number; text: string } | null;
  navDir: 'next' | 'prev' | 'none';
  past: Assignment[][];
  future: Assignment[][];
}

function initialState(): State {
  const t = new Date();
  const people = defaultPeople();
  return {
    people, assignments: [], notes: [],
    year: t.getFullYear(), month: t.getMonth(), edit: loadEdit(),
    mode: 'view', activePersonId: people[0].id, dialog: null, toast: null, navDir: 'none',
    past: [], future: [],
  };
}

const HISTORY_LIMIT = 100;

export const ScheduleStore = signalStore(
  { providedIn: 'root' },
  withState<State>(initialState()),
  withComputed((s) => {
    const peopleById = computed(() => new Map(s.people().map((p) => [p.id, p])));
    const byDate = computed(() => {
      const order = new Map(s.people().map((p, i) => [p.id, i]));
      const m = new Map<string, Assignment[]>();
      for (const a of s.assignments()) {
        if (!order.has(a.personId)) continue;
        const list = m.get(a.date);
        if (list) list.push(a); else m.set(a.date, [a]);
      }
      for (const list of m.values()) list.sort((x, y) => order.get(x.personId)! - order.get(y.personId)!);
      return m;
    });
    const cells = computed<Cell[]>(() => monthGrid(s.year(), s.month()));
    const statsTable = computed<StatsTable>(() => {
      const y = s.year(), m = s.month(), people = s.people(), a = s.assignments();
      const first = computeStats(people, a, periodRange(y, m, 'first'));
      const second = computeStats(people, a, periodRange(y, m, 'second'));
      const month = computeStats(people, a, periodRange(y, m, 'month'));
      const sum = (r: { shifts: number; earnings: number }): PeriodSum => ({ shifts: r.shifts, earnings: r.earnings });
      return {
        rows: people.map((person, i) => ({ person, first: sum(first.rows[i]), second: sum(second.rows[i]), month: sum(month.rows[i]) })),
        totals: {
          first: { shifts: first.totalShifts, earnings: first.totalEarnings },
          second: { shifts: second.totalShifts, earnings: second.totalEarnings },
          month: { shifts: month.totalShifts, earnings: month.totalEarnings },
        },
      };
    });
    return {
      peopleById,
      byDate,
      notesByDate: computed(() => new Map(s.notes().map((n) => [n.date, n.text]))),
      cells,
      statsTable,
      activePerson: computed(() => peopleById().get(s.activePersonId() ?? '') ?? null),
      canUndo: computed(() => s.past().length > 0),
      canRedo: computed(() => s.future().length > 0),
    };
  }),
  withMethods((store) => {
    const repo = inject(ScheduleRepository);
    let stroke: Assignment[] | null = null;
    let strokeChanged = false;
    let toastTimer: ReturnType<typeof setTimeout> | undefined;

    const commit = (next: Assignment[]) => {
      if (stroke && !strokeChanged) {
        patchState(store, { past: [...store.past(), stroke].slice(-HISTORY_LIMIT), future: [] });
        strokeChanged = true;
      }
      patchState(store, { assignments: next });
    };
    const beginStroke = () => { stroke = store.assignments(); strokeChanged = false; };
    const endStroke = () => { stroke = null; strokeChanged = false; };
    const transact = <T>(fn: () => T): T => {
      const nested = stroke !== null;
      if (!nested) beginStroke();
      try { return fn(); } finally { if (!nested) endStroke(); }
    };
    const has = (date: string, personId: string) =>
      store.assignments().some((a) => a.date === date && a.personId === personId);

    const setShift = (date: string, personId: string, on: boolean): ShiftResult => {
      const cur = store.assignments();
      const exists = has(date, personId);
      if (on) {
        if (exists) return 'noop';
        if (cur.filter((a) => a.date === date).length >= MAX_PER_DAY) return 'full';
        commit([...cur, { date, personId }]);
        return 'ok';
      }
      if (!exists) return 'noop';
      commit(cur.filter((a) => !(a.date === date && a.personId === personId)));
      return 'ok';
    };

    const toast = (text: string) => {
      const id = (store.toast()?.id ?? 0) + 1;
      patchState(store, { toast: { id, text } });
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        if (store.toast()?.id === id) patchState(store, { toast: null });
      }, 2400);
    };

    const shiftMonth = (delta: number) => {
      const d = new Date(store.year(), store.month() + delta, 1);
      patchState(store, { year: d.getFullYear(), month: d.getMonth(), navDir: delta > 0 ? 'next' : 'prev' });
    };

    return {
      // Навігація
      prevMonth: () => shiftMonth(-1),
      nextMonth: () => shiftMonth(1),
      goToday: () => {
        const t = new Date();
        const delta = (t.getFullYear() - store.year()) * 12 + t.getMonth() - store.month();
        patchState(store, { year: t.getFullYear(), month: t.getMonth(), navDir: delta >= 0 ? 'next' : 'prev' });
      },
      toggleEdit() {
        const edit = !store.edit();
        patchState(store, edit ? { edit } : { edit, mode: 'view', dialog: null });
      },
      setMode: (mode: Mode) => patchState(store, { mode }),
      toggleMark: () => patchState(store, { mode: store.mode() === 'mark' ? 'view' : 'mark' }),
      selectPerson: (id: string) => patchState(store, { activePersonId: id }),
      openDialog: (dialog: Dialog) => patchState(store, { dialog }),
      closeDialog: () => patchState(store, { dialog: null }),
      showToast: toast,

      // Зміни
      beginStroke, endStroke, setShift,
      hasShift: has,
      toggleShiftFor(date: string, personId: string): ShiftResult {
        return transact(() => setShift(date, personId, !has(date, personId)));
      },
      undo() {
        const past = store.past();
        if (!past.length) return;
        patchState(store, {
          past: past.slice(0, -1),
          future: [...store.future(), store.assignments()],
          assignments: past[past.length - 1],
        });
      },
      redo() {
        const future = store.future();
        if (!future.length) return;
        patchState(store, {
          future: future.slice(0, -1),
          past: [...store.past(), store.assignments()],
          assignments: future[future.length - 1],
        });
      },

      // Люди
      addPerson(): string | null {
        const people = store.people();
        if (people.length >= MAX_PEOPLE) return null;
        const used = new Set(people.map((p) => p.color.toLowerCase()));
        const color = NEON_PRESETS.find((c) => !used.has(c)) ?? NEON_PRESETS[people.length % NEON_PRESETS.length];
        const person: Person = {
          id: newId(), name: `Людина ${people.length + 1}`, color,
          rate: people[people.length - 1]?.rate ?? 1500,
        };
        patchState(store, { people: [...people, person], activePersonId: person.id });
        return person.id;
      },
      updatePerson(id: string, patch: Partial<Omit<Person, 'id'>>) {
        patchState(store, { people: store.people().map((p) => (p.id === id ? { ...p, ...patch } : p)) });
      },
      /** Видаляє людину разом з її змінами. Історію скасування скидаємо. */
      removePerson(id: string) {
        if (store.people().length <= 1) return;
        const people = store.people().filter((p) => p.id !== id);
        patchState(store, {
          people,
          assignments: store.assignments().filter((a) => a.personId !== id),
          activePersonId: store.activePersonId() === id ? people[0].id : store.activePersonId(),
          past: [], future: [],
        });
      },

      // Нотатки та індивідуальні суми
      setNote(date: string, text: string) {
        const rest = store.notes().filter((n) => n.date !== date);
        patchState(store, { notes: text.trim() ? [...rest, { date, text }] : rest });
      },
      setOverride(date: string, personId: string, amount: number | null) {
        patchState(store, {
          assignments: store.assignments().map((a) => {
            if (a.date !== date || a.personId !== personId) return a;
            const { amountOverride: _drop, ...rest } = a;
            return amount === null || !Number.isFinite(amount) ? rest : { ...rest, amountOverride: amount };
          }),
        });
      },

      // Шаблони
      /** Заповнює «work через off» для людини від startDay до кінця поточного місяця, замінюючи її зміни в цьому діапазоні. */
      applyPattern(personId: string, work: number, off: number, startDay: number): { added: number; skipped: number } {
        const y = store.year(), m = store.month();
        const from = iso(y, m, startDay), to = iso(y, m, daysInMonth(y, m));
        let added = 0, skipped = 0;
        transact(() => {
          commit(store.assignments().filter((a) => !(a.personId === personId && a.date >= from && a.date <= to)));
          const cycle = Math.max(1, work + off);
          for (let d = startDay; d <= daysInMonth(y, m); d++) {
            if ((d - startDay) % cycle >= work) continue;
            const r = setShift(iso(y, m, d), personId, true);
            if (r === 'ok') added++; else if (r === 'full') skipped++;
          }
        });
        return { added, skipped };
      },
      /** Копіює графік попереднього місяця (дата в дату) у поточний, замінюючи наявні зміни. */
      copyPrevMonth(): number {
        const y = store.year(), m = store.month();
        const prev = new Date(y, m - 1, 1);
        const py = prev.getFullYear(), pm = prev.getMonth();
        const src = store.assignments().filter((a) => {
          const p = parseIso(a.date);
          return p.y === py && p.m === pm && p.d <= daysInMonth(y, m);
        });
        const keep = store.assignments().filter((a) => {
          const p = parseIso(a.date);
          return !(p.y === y && p.m === m);
        });
        transact(() => commit([...keep, ...src.map((a) => ({ ...a, date: iso(y, m, parseIso(a.date).d) }))]));
        return src.length;
      },

      reset() {
        repo.clear();
        const fresh = initialState();
        patchState(store, {
          people: fresh.people, assignments: [], notes: [], activePersonId: fresh.activePersonId,
          past: [], future: [], dialog: null,
        });
      },
      addDays, todayIso,
    };
  }),
  withHooks({
    onInit(store) {
      const repo = inject(ScheduleRepository);
      const saved = repo.load();
      if (saved) {
        patchState(store, {
          people: saved.people, assignments: saved.assignments, notes: saved.notes,
          activePersonId: saved.people[0]?.id ?? null,
        });
      }
      const snapshot = (): ScheduleData => ({
        version: SCHEMA_VERSION, people: store.people(), assignments: store.assignments(), notes: store.notes(),
      });
      effect((onCleanup) => {
        const data = snapshot();
        const t = setTimeout(() => repo.save(data), 300);
        onCleanup(() => clearTimeout(t));
      });
      effect(() => {
        const edit = store.edit();
        try { localStorage.setItem(EDIT_KEY, edit ? '1' : '0'); } catch { /* ignore */ }
      });
      if (typeof window !== 'undefined') {
        window.addEventListener('pagehide', () => repo.save(snapshot()));
      }
    },
  }),
);
