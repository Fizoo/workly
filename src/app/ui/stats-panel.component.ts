import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MONTHS, daysInMonth } from '../core/date-utils';
import { ScheduleStore } from '../core/schedule.store';
import { AvatarComponent } from './avatar.component';
import { NumComponent } from './num.component';

/** Підсумки одразу за три періоди (1–15, 16–кінець, місяць): без перемикачів, зручно для скріншота. */
@Component({
  selector: 'app-stats-panel',
  imports: [NumComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="stats glass" aria-label="Підсумки за місяць">
      <p class="cap">{{ title() }} · заробіток, грн і кількість змін</p>
      <div class="scroll">
        <table>
          <caption class="visually-hidden">Зміни та заробіток по людях за 1–15, 16–{{ last() }} та весь місяць</caption>
          <thead>
            <tr>
              <th scope="col" class="who">Люди</th>
              <th scope="col">1–15</th>
              <th scope="col">16–{{ last() }}</th>
              <th scope="col" class="tot">Місяць</th>
            </tr>
          </thead>
          <tbody>
            @for (r of table().rows; track r.person.id) {
              <tr [style.--p]="r.person.color">
                <th scope="row" class="who"><app-avatar [person]="r.person" [size]="26" /><span class="nm">{{ r.person.name }}</span></th>
                @for (k of keys; track k) {
                  <td [class.tot]="k === 'month'">
                    <b><app-num [value]="r[k].earnings" [money]="true" [compact]="true" /></b>
                    <small><app-num [value]="r[k].shifts" /> змін</small>
                  </td>
                }
              </tr>
            }
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" class="who">Разом</th>
              @for (k of keys; track k) {
                <td [class.tot]="k === 'month'">
                  <b><app-num [value]="table().totals[k].earnings" [money]="true" [compact]="true" /></b>
                  <small><app-num [value]="table().totals[k].shifts" /> змін</small>
                </td>
              }
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  `,
  styles: `
    .stats { padding: 10px 10px 8px; display: flex; flex-direction: column; gap: 6px; }
    .cap { display: none; color: var(--text-dim); font-size: 0.85rem; font-weight: 600; padding: 2px 4px; }
    .scroll { max-height: 32dvh; overflow: auto; }
    table { width: 100%; table-layout: fixed; border-collapse: separate; border-spacing: 0 4px; }
    th, td { padding: 5px 4px; text-align: center; vertical-align: middle; }
    thead th { position: sticky; top: 0; z-index: 1; color: var(--text-dim); font-size: 0.78rem; font-weight: 700; padding-bottom: 2px; background: rgba(18, 10, 44, 0.55); }
    thead th.tot { color: var(--green); }
    .who { width: 34%; text-align: left; }
    thead .who { padding-left: 6px; }
    tbody th.who { display: table-cell; padding-left: 6px; font-weight: 700; font-size: 0.9rem; white-space: nowrap; }
    tbody th.who app-avatar { margin-right: 6px; vertical-align: middle; }
    .nm { display: inline-block; max-width: calc(100% - 34px); overflow: hidden; text-overflow: ellipsis; vertical-align: middle; }
    tbody th, tbody td {
      background: linear-gradient(180deg, color-mix(in srgb, var(--p) 17%, transparent), color-mix(in srgb, var(--p) 7%, transparent));
      border-block: 1px solid color-mix(in srgb, var(--p) 34%, transparent);
    }
    tbody th { border-left: 1px solid color-mix(in srgb, var(--p) 34%, transparent); border-radius: var(--r-sm) 0 0 var(--r-sm); }
    tbody td:last-child { border-right: 1px solid color-mix(in srgb, var(--p) 34%, transparent); border-radius: 0 var(--r-sm) var(--r-sm) 0; }
    td b { display: block; font-size: 0.95rem; font-weight: 800; line-height: 1.15; font-variant-numeric: tabular-nums; white-space: nowrap; }
    td small { display: block; color: var(--text-mute); font-size: 0.68rem; font-weight: 600; line-height: 1.2; white-space: nowrap; }
    td.tot b { color: var(--green); text-shadow: 0 0 10px rgba(74, 222, 128, 0.3); }
    tfoot th, tfoot td { border-top: 1px solid var(--glass-line); padding-top: 6px; position: sticky; bottom: 0; background: rgba(18, 10, 44, 0.55); }
    tfoot th.who { font-size: 0.9rem; font-weight: 800; padding-left: 6px; }
    tfoot td b { font-size: 1rem; }
    @media (min-width: 1000px) {
      .stats { padding: var(--s-4); gap: var(--s-3); }
      .cap { display: block; }
      .scroll { max-height: 60dvh; }
      td b { font-size: 1rem; }
      td small { font-size: 0.72rem; }
      th, td { padding: 7px 4px; }
    }
  `,
})
export class StatsPanelComponent {
  readonly store = inject(ScheduleStore);
  readonly keys = ['first', 'second', 'month'] as const;
  readonly table = this.store.statsTable;
  readonly last = computed(() => daysInMonth(this.store.year(), this.store.month()));
  readonly title = computed(() => `${MONTHS[this.store.month()]} ${this.store.year()}`);
}
