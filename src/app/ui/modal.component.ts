import { ChangeDetectionStrategy, Component, ElementRef, effect, input, output, viewChild } from '@angular/core';
import { IconComponent } from './icon.component';

/** Модальне вікно на нативному <dialog>: Esc, фокус-трап і backdrop надає браузер. */
@Component({
  selector: 'app-modal',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #d class="modal" [attr.aria-label]="title()" (click)="backdrop($event)" (close)="closed.emit()">
      <header>
        <h2>{{ title() }}</h2>
        <button type="button" class="icon-btn" aria-label="Закрити" (click)="d.close()"><app-icon name="close" /></button>
      </header>
      <div class="body"><ng-content /></div>
    </dialog>
  `,
  styles: `
    .modal {
      width: min(560px, calc(100vw - 2 * var(--s-4)));
      max-height: min(86dvh, 720px);
      padding: 0;
      border: 1px solid var(--glass-line);
      border-radius: var(--r-lg);
      color: var(--text);
      background: linear-gradient(180deg, var(--bg-2), var(--surface-solid));
      box-shadow: var(--shadow-pop), var(--glow-purple);
      overflow: hidden;
    }
    .modal[open] { display: flex; flex-direction: column; animation: pop var(--t-base) var(--ease); }
    .modal::backdrop { background: rgba(3, 1, 12, 0.72); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
    header { display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); padding: var(--s-4) var(--s-4) var(--s-3); }
    h2 { font-size: 1.15rem; font-weight: 800; }
    .body { padding: 0 var(--s-4) var(--s-4); overflow-y: auto; overscroll-behavior: contain; }
    @keyframes pop { from { opacity: 0; transform: translateY(10px) scale(0.98); } }
    @media (max-width: 640px) {
      .modal { width: 100%; max-width: none; margin: auto 0 0; border-radius: var(--r-lg) var(--r-lg) 0 0; max-height: 90dvh; padding-bottom: env(safe-area-inset-bottom); }
      .modal[open] { animation: sheet var(--t-base) var(--ease); }
      @keyframes sheet { from { transform: translateY(40px); opacity: 0; } }
    }
  `,
})
export class ModalComponent {
  readonly open = input.required<boolean>();
  readonly title = input('');
  readonly closed = output<void>();
  private readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('d');

  constructor() {
    effect(() => {
      const el = this.dlg().nativeElement;
      if (this.open() && !el.open) el.showModal();
      else if (!this.open() && el.open) el.close();
    });
  }

  backdrop(e: MouseEvent) {
    if (e.target === this.dlg().nativeElement) this.dlg().nativeElement.close();
  }
}
