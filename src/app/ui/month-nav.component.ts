import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MONTHS } from '../core/date-utils';
import { ScheduleStore } from '../core/schedule.store';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-month-nav',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="nav">
      <div class="pill glass">
        <button
          type="button"
          class="arrow"
          aria-label="Попередній місяць"
          (click)="store.prevMonth()"
        >
          <app-icon name="left" />
        </button>
        <h2 aria-live="polite">
          {{ monthName() }} <span class="year">{{ store.year() }}</span>
        </h2>
        <button
          type="button"
          class="arrow"
          aria-label="Наступний місяць"
          (click)="store.nextMonth()"
        >
          <app-icon name="right" />
        </button>
      </div>
      <button
        type="button"
        class="icon-btn today glass"
        aria-label="Сьогодні"
        title="Сьогодні"
        (click)="store.goToday()"
      >
        <app-icon name="today" />
      </button>
    </div>
  `,
  styles: `
    .nav {
      display: flex;
      gap: var(--s-2);
    }
    .pill {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-radius: var(--r-pill);
      padding: 3px;
      min-height: 50px;
    }
    h2 {
      font-size: clamp(1.2rem, 5vw, 1.6rem);
      font-weight: 800;
      text-align: center;
    }
    .year {
      background: var(--grad-title-accent);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .arrow {
      width: 44px;
      height: 44px;
      border: 0;
      border-radius: 50%;
      background: transparent;
      display: grid;
      place-items: center;
      transition:
        background var(--t-fast),
        transform var(--t-fast) var(--ease);
      svg {
        width: 26px;
        height: 26px;
      }
      &:active {
        transform: scale(0.9);
      }
    }
    @media (hover: hover) {
      .arrow:hover {
        background: rgba(168, 85, 247, 0.22);
      }
    }
    .today {
      width: 50px;
      height: 50px;
      border-radius: var(--r-md);
    }
  `,
})
export class MonthNavComponent {
  readonly store = inject(ScheduleStore);
  readonly monthName = computed(() => MONTHS[this.store.month()]);
}
