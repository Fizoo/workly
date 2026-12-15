import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { MONTHS_GEN, WEEKDAYS, addDays, longDate, todayIso } from '../core/date-utils';
import { contrastText } from '../core/models';
import { ScheduleStore } from '../core/schedule.store';

interface Pill { id: string; color: string; on: string; letter: string; name: string }
interface CellView { iso: string; day: number; inMonth: boolean; pills: Pill[]; hasNote: boolean; label: string }

@Component({
  selector: 'app-calendar-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="grid glass"
      [class.marking]="store.mode() === 'mark'"
      [class.readonly]="!store.edit()"
      aria-label="Календар змін"
      (pointerdown)="down($event)"
      (pointermove)="move($event)"
      (pointerup)="up($event)"
      (pointercancel)="cancel()"
      (keydown)="key($event)"
    >
      <div class="wd" aria-hidden="true">
        @for (w of weekdays; track w) {
          <span>{{ w }}</span>
        }
      </div>
      @for (k of [monthKey()]; track k) {
        <div
          class="cells"
          role="grid"
          [style.--rows]="rows()"
          [class.next]="store.navDir() === 'next'"
          [class.prev]="store.navDir() === 'prev'"
        >
          @for (c of views(); track c.iso) {
            <button
              type="button"
              class="cell"
              role="gridcell"
              [class.out]="!c.inMonth"
              [class.today]="c.iso === today"
              [class.shake]="shakeIso() === c.iso"
              [attr.data-iso]="c.iso"
              [attr.aria-label]="c.label"
              [tabindex]="c.iso === tabIso() ? 0 : -1"
              (focus)="focusIso.set(c.iso)"
              (click)="click($event, c.iso)"
            >
              <span class="num">{{ c.day }}</span>
              @if (c.hasNote) {
                <span class="note" aria-hidden="true"></span>
              }
              <span class="pills">
                @for (p of c.pills; track p.id) {
                  <span class="pill" [style.--p]="p.color" [style.--on]="p.on">
                    <span class="let">{{ p.letter }}</span><span class="full">{{ p.name }}</span>
                  </span>
                }
              </span>
            </button>
          }
        </div>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
      min-height: 0;
    }
    .grid {
      height: 100%;
      display: flex;
      flex-direction: column;
      padding: 6px;
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
      overflow: hidden;
    }
    .grid.marking {
      touch-action: none;
      box-shadow:
        var(--shadow-glass),
        0 0 0 1px rgba(103, 232, 249, 0.55),
        0 0 30px rgba(34, 211, 238, 0.32),
        var(--inset-lo);
    }
    .wd {
      flex: none;
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      text-align: center;
      color: var(--text-dim);
      font-weight: 700;
      font-size: 0.78rem;
      padding: 2px 0 4px;
    }
    .cells {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      grid-template-rows: repeat(var(--rows, 6), minmax(0, 1fr));
      gap: 3px;
    }
    .cells.next {
      animation: in-right var(--t-base) var(--ease);
    }
    .cells.prev {
      animation: in-left var(--t-base) var(--ease);
    }
    @keyframes in-right {
      from {
        opacity: 0;
        transform: translateX(24px);
      }
    }
    @keyframes in-left {
      from {
        opacity: 0;
        transform: translateX(-24px);
      }
    }

    .cell {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 2px;
      min-height: 0;
      overflow: hidden;
      padding: 3px 3px 3px;
      text-align: left;
      container-type: size;
      border: 1px solid rgba(168, 85, 247, 0.26);
      border-radius: var(--r-sm);
      background:
        var(--gloss), linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01)),
        var(--cell-bg);
      box-shadow:
        var(--inset-hi),
        inset 0 -8px 12px rgba(0, 0, 0, 0.3),
        0 2px 6px rgba(0, 0, 0, 0.35);
      transition:
        border-color var(--t-fast),
        background var(--t-fast),
        transform var(--t-fast) var(--ease),
        box-shadow var(--t-base);
    }
    @media (hover: hover) {
      .grid:not(.readonly) .cell:hover {
        border-color: var(--cyan);
        box-shadow:
          var(--inset-hi),
          inset 0 -8px 12px rgba(0, 0, 0, 0.3),
          var(--glow-cyan);
      }
    }
    .cell:active {
      transform: scale(0.98);
    }
    .readonly .cell {
      cursor: default;
    }
    .readonly .cell:active {
      transform: none;
    }
    .cell.out {
      opacity: 0.42;
    }
    .num {
      font-weight: 800;
      font-size: 0.92rem;
      line-height: 1;
      display: inline-grid;
      place-items: center;
      align-self: flex-start;
      min-width: 22px;
      height: 22px;
      padding: 0 2px;
    }
    .cell.today {
      border-color: rgba(192, 132, 252, 0.85);
      box-shadow:
        var(--inset-hi),
        0 0 14px rgba(168, 85, 247, 0.45);
    }
    .cell.today .num {
      border-radius: 50%;
      background: var(--grad-btn-active);
      box-shadow:
        0 0 12px rgba(168, 85, 247, 0.8),
        inset 0 1px 0 rgba(255, 255, 255, 0.4);
      padding: 0;
    }
    .note {
      position: absolute;
      top: 7px;
      right: 7px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--gold);
      box-shadow: 0 0 6px var(--gold);
    }

    .pills {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }
    .pill {
      display: flex;
      align-items: center;
      justify-content: center;
      height: var(--pill-h);
      border-radius: 8px;
      padding: 0 4px;
      font-weight: 800;
      font-size: 0.75rem;
      line-height: 1;
      color: var(--on);
      overflow: hidden;
      white-space: nowrap;
      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--p) 55%, white) 0%,
        var(--p) 52%,
        color-mix(in srgb, var(--p) 78%, black) 100%
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.55),
        0 0 10px color-mix(in srgb, var(--p) 60%, transparent),
        0 2px 4px rgba(0, 0, 0, 0.4);
      animation: pop var(--t-base) var(--ease);
    }
    @keyframes pop {
      from {
        transform: scale(0.6);
        opacity: 0;
      }
    }
    .full {
      display: none;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Адаптація під висоту клітинки, щоб весь графік вміщався на одному екрані */
    /* середні клітинки: позначки стовпчиком, одна літера */
    @container (max-height: 107px) {
      .pill {
        height: 15px;
        font-size: 0.66rem;
        padding: 0 2px;
        border-radius: 6px;
      }
      .pills {
        gap: 2px;
      }
      .num {
        font-size: 0.82rem;
        min-width: 20px;
        height: 20px;
      }
    }
    /* низькі клітинки (телефон): позначки в один ряд, 1–3 людини ділять ширину порівну, видно літеру кожного */
    @container (max-height: 79px) {
      .num {
        font-size: 0.78rem;
        min-width: 18px;
        height: 16px;
      }
      .cell {
        flex-direction: row;
        align-items: stretch;
        gap: 2px;
      }
      .pills {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 1px;
      }
      .pill {
        flex: 0 1 15px;
        min-height: 0;
        height: auto;
        max-height: 15px;
        font-size: 0.6rem;
        line-height: 1;
        padding: 0;
        border-radius: 5px;
      }
    }
    @container (max-height: 40px) {
      .num {
        font-size: 0.72rem;
        min-width: 16px;
        height: 14px;
      }
      .pill {
        height: 14px;
        font-size: 0.62rem;
        border-radius: 5px;
      }
    }
    /* високі клітинки: повне ім'я */
    @container (min-width: 84px) and (min-height: 108px) {
      .let {
        display: none;
      }
      .full {
        display: inline;
      }
    }

    .cell.shake {
      animation: shake 0.4s;
      border-color: var(--danger);
    }
    @keyframes shake {
      20%,
      60% {
        transform: translateX(-4px);
      }
      40%,
      80% {
        transform: translateX(4px);
      }
    }
    @media (min-width: 720px) {
      .grid {
        padding: var(--s-3);
      }
      .cells {
        gap: 6px;
      }
      .cell {
        padding: 6px 6px 5px;
      }
      .pill {
        font-size: 0.82rem;
      }
    }
  `,
})
export class CalendarGridComponent {
  readonly store = inject(ScheduleStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly weekdays = WEEKDAYS;
  readonly today = todayIso();
  readonly shakeIso = signal<string | null>(null);
  readonly focusIso = signal<string | null>(null);

  readonly rows = computed(() => this.store.cells().length / 7);
  readonly monthKey = computed(() => `${this.store.year()}-${this.store.month()}`);

  readonly views = computed<CellView[]>(() => {
    const byDate = this.store.byDate();
    const people = this.store.peopleById();
    const notes = this.store.notesByDate();
    return this.store.cells().map((c) => {
      const pills: Pill[] = (byDate.get(c.iso) ?? []).flatMap((a) => {
        const p = people.get(a.personId);
        return p
          ? [
              {
                id: p.id,
                color: p.color,
                on: contrastText(p.color),
                letter: (p.name.trim()[0] ?? '?').toUpperCase(),
                name: p.name,
              },
            ]
          : [];
      });
      const [, m, d] = c.iso.split('-').map(Number);
      const who = pills.length ? `працюють: ${pills.map((p) => p.name).join(', ')}` : 'змін немає';
      return { ...c, pills, hasNote: notes.has(c.iso), label: `${d} ${MONTHS_GEN[m - 1]}, ${who}` };
    });
  });

  readonly tabIso = computed(() => {
    const cells = this.store.cells();
    const f = this.focusIso();
    if (f && cells.some((c) => c.iso === f)) return f;
    return cells.find((c) => c.iso === this.today)?.iso ?? cells.find((c) => c.inMonth)!.iso;
  });

  // --- Вказівник: протягування у режимі «Позначити», свайп місяців поза ним
  private stroke: {
    personId: string;
    on: boolean;
    seen: Set<string>;
    fullToasted: boolean;
  } | null = null;
  private swipeX: number | null = null;

  private isoAt(el: EventTarget | Element | null): string | null {
    return (el as HTMLElement | null)?.closest?.('[data-iso]')?.getAttribute('data-iso') ?? null;
  }

  down(e: PointerEvent) {
    if (e.button > 0) return;
    if (this.store.mode() === 'mark') {
      const iso = this.isoAt(e.target);
      const personId = this.store.activePersonId();
      if (!iso || !personId) return;
      this.store.beginStroke();
      this.stroke = {
        personId,
        on: !this.store.hasShift(iso, personId),
        seen: new Set(),
        fullToasted: false,
      };
      this.apply(iso);
    } else if (e.pointerType === 'touch') {
      this.swipeX = e.clientX;
    }
  }

  move(e: PointerEvent) {
    if (!this.stroke) return;
    const iso = this.isoAt(document.elementFromPoint(e.clientX, e.clientY));
    if (iso) this.apply(iso);
  }

  up(e: PointerEvent) {
    if (this.stroke) {
      this.store.endStroke();
      this.stroke = null;
    } else if (this.swipeX !== null) {
      const dx = e.clientX - this.swipeX;
      if (Math.abs(dx) > 60) dx < 0 ? this.store.nextMonth() : this.store.prevMonth();
    }
    this.swipeX = null;
  }

  cancel() {
    if (this.stroke) this.store.endStroke();
    this.stroke = null;
    this.swipeX = null;
  }

  private apply(iso: string) {
    const s = this.stroke;
    if (!s || s.seen.has(iso)) return;
    s.seen.add(iso);
    if (this.store.setShift(iso, s.personId, s.on) === 'full') this.denied(iso, s);
  }

  private denied(iso: string, s?: { fullToasted: boolean }) {
    this.shakeIso.set(iso);
    setTimeout(() => this.shakeIso.update((v) => (v === iso ? null : v)), 420);
    if (!s || !s.fullToasted) this.store.showToast('Максимум 3 людини на день');
    if (s) s.fullToasted = true;
  }

  /** Миша/тап у режимі перегляду відкриває день. Клавіатура (detail = 0) працює в обох режимах. */
  click(e: MouseEvent, iso: string) {
    if (!this.store.edit()) return; // режим перегляду: календар лише для читання
    if (this.store.mode() === 'mark') {
      if (e.detail !== 0) return; // вказівник уже оброблено в pointerdown
      const pid = this.store.activePersonId();
      if (pid && this.store.toggleShiftFor(iso, pid) === 'full') this.denied(iso);
    } else {
      this.store.openDialog({ kind: 'day', iso });
    }
  }

  key(e: KeyboardEvent) {
    const iso = this.isoAt(e.target);
    const delta = (
      { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>
    )[e.key];
    if (!iso || delta === undefined) return;
    const next = this.host.nativeElement.querySelector<HTMLElement>(
      `[data-iso="${addDays(iso, delta)}"]`,
    );
    if (next) {
      e.preventDefault();
      next.focus();
    }
  }

  readonly longDate = longDate;
}
