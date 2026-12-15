import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ScheduleStore } from '../core/schedule.store';
import { AvatarComponent } from './avatar.component';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-people-bar',
  imports: [IconComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bar">
      <div class="chips" role="group" aria-label="Люди">
        @for (p of store.people(); track p.id) {
          <button type="button" class="chip" [style.--p]="p.color"
            [class.active]="store.mode() === 'mark' && store.activePersonId() === p.id"
            [attr.aria-pressed]="store.mode() === 'mark' ? store.activePersonId() === p.id : null"
            (click)="pick(p.id)">
            <app-avatar [person]="p" [size]="24" /><span class="nm">{{ p.name }}</span>
          </button>
        }
      </div>
      @if (store.mode() === 'mark') {
        <div class="hist">
          <button type="button" class="icon-btn" aria-label="Скасувати" [disabled]="!store.canUndo()" (click)="store.undo()"><app-icon name="undo" /></button>
          <button type="button" class="icon-btn" aria-label="Повернути" [disabled]="!store.canRedo()" (click)="store.redo()"><app-icon name="redo" /></button>
        </div>
      }
    </div>
    @if (store.mode() === 'mark') {
      <p class="hint">Обери людину й клікай або проводь пальцем по датах. Повторний клік прибирає зміну.</p>
    }
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .bar { display: flex; gap: var(--s-2); align-items: center; justify-content: space-between; }
    .chips { flex: 1; display: flex; flex-wrap: nowrap; gap: var(--s-2); overflow-x: auto; scrollbar-width: none; padding: 2px; min-width: 0; }
    @media (min-width: 1000px) { .chips { flex-wrap: wrap; overflow: visible; flex: none; } .chip { flex: none; padding: 0 var(--s-3); } }
    .chip { display: inline-flex; align-items: center; gap: var(--s-2); min-height: 40px; flex: 1 1 0; min-width: 0; justify-content: center; padding: 0 8px 0 6px; border-radius: var(--r-pill); font-weight: 700; font-size: 0.85rem; box-shadow: var(--inset-hi), inset 0 -2px 5px rgba(0,0,0,.3);
      border: 1px solid color-mix(in srgb, var(--p) 55%, transparent); background: color-mix(in srgb, var(--p) 13%, transparent);
      transition: transform var(--t-fast) var(--ease), box-shadow var(--t-base), background var(--t-base); }
    .nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dot { flex: none; width: 10px; height: 10px; border-radius: 50%; background: var(--p); box-shadow: var(--glow-soft); }
    .chip.active { background: color-mix(in srgb, var(--p) 30%, transparent); box-shadow: 0 0 0 1px var(--p), var(--glow-soft); }
    .chip:active { transform: scale(0.96); }
    @media (hover: hover) { .chip:hover { background: color-mix(in srgb, var(--p) 24%, transparent); } }
    .hist { display: flex; gap: var(--s-2); flex: none; }
    .hint { display: none; margin-top: var(--s-2); color: var(--text-dim); font-size: 0.85rem; }
    @media (min-width: 1000px) { .hint { display: block; } }
    .hist .icon-btn { width: 40px; height: 40px; }
  `,
})
export class PeopleBarComponent {
  readonly store = inject(ScheduleStore);
  pick(id: string) {
    this.store.selectPerson(id);
  }
}
