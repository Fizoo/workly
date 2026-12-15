import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ScheduleStore } from '../core/schedule.store';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-mode-bar',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="modes" aria-label="Режими">
      <button type="button" class="btn" [class.active]="store.mode() === 'mark'" [attr.aria-pressed]="store.mode() === 'mark'" (click)="store.toggleMark()">
        <app-icon name="pencil" /> Позначити
      </button>
      <button type="button" class="btn" (click)="store.openDialog({ kind: 'people' })"><app-icon name="people" /> Люди</button>
      <button type="button" class="btn" (click)="store.openDialog({ kind: 'templates' })"><app-icon name="template" /> Шаблони</button>
          <button type="button" class="icon-btn cfg" aria-label="Налаштування" (click)="store.openDialog({ kind: 'settings' })"><app-icon name="gear" /></button>
    </nav>
  `,
  styles: `
    :host { display: block; position: relative; z-index: 1; }
    .modes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) auto; gap: var(--s-2); }
    .cfg { width: 46px; height: 46px; border-radius: var(--r-pill); }
    .btn { padding: 0 6px; min-height: 46px; font-size: clamp(0.74rem, 3.5vw, 0.9rem); gap: 5px; white-space: nowrap; min-width: 0; overflow: hidden; }
    
  `,
})
export class ModeBarComponent {
  readonly store = inject(ScheduleStore);
}
