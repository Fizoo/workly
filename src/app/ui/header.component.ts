import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { APP_NAME, APP_TAGLINE, ART, UI } from '../app.config';
import { ScheduleStore } from '../core/schedule.store';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-header',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="hdr">
      @if (ui.showTitle) {
      <div class="logo">
        @if (logoOk()) {
          <img [src]="art.logo" alt="" (error)="logoOk.set(false)" />
        } @else {
          <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path d="M14 14l5-9 6 6 7-9 7 9 6-6 5 9" stroke="url(#g)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" transform="translate(-4 4) scale(.95)"/>
            <rect x="8" y="20" width="44" height="38" rx="9" stroke="url(#g)" stroke-width="3"/>
            <path d="M8 31h44" stroke="url(#g)" stroke-width="3"/>
            <path d="M18 40h6M28 40h6M38 40h6M18 49h6M28 49h6" stroke="url(#g)" stroke-width="3" stroke-linecap="round"/>
            <defs><linearGradient id="g" x1="0" y1="0" x2="64" y2="64"><stop stop-color="#ff2bd6"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>
          </svg>
        }
      </div>
      <div class="titles">
        <h1>{{ name }}</h1>
        <p class="tag">{{ tagline }}</p>
      </div>
      } @else {
        <h1 class="visually-hidden">{{ name }}</h1>
      }
      <button type="button" class="icon-btn crown" [class.on]="store.edit()" [attr.aria-pressed]="store.edit()"
        [attr.aria-label]="store.edit() ? 'Сховати керування (режим перегляду)' : 'Показати керування (режим редагування)'"
        [attr.title]="store.edit() ? 'Режим редагування: натисни, щоб сховати керування' : 'Режим перегляду: натисни, щоб редагувати'"
        (click)="store.toggleEdit()">
        <app-icon name="crown" />
      </button>
    </header>
  `,
  styles: `
    .hdr { position: relative; display: flex; align-items: center; gap: var(--s-3); min-height: var(--head-h); padding-right: 52px; }
    .logo { flex: none; width: 48px; height: 48px; filter: drop-shadow(0 0 10px rgba(255, 43, 214, 0.45)); }
    .logo img, .logo svg { width: 100%; height: 100%; object-fit: contain; display: block; }
    .logo img { border-radius: var(--r-md); }
    .titles { min-width: 0; }
    h1 { font-size: clamp(1.3rem, 5.4vw, 2.1rem); line-height: 1.02; font-weight: 800; letter-spacing: -0.02em; text-shadow: 0 0 18px rgba(168, 85, 247, 0.55); white-space: nowrap; }
    .tag { margin-top: 1px; font-family: var(--font-script); font-size: clamp(1.1rem, 4.2vw, 1.6rem); line-height: 1; color: var(--magenta); text-shadow: 0 0 12px rgba(255, 43, 214, 0.55); }
    .crown { position: absolute; right: 0; top: 4px; color: var(--text-dim); }
    .crown.on { color: var(--gold); border-color: color-mix(in srgb, var(--gold) 70%, transparent); box-shadow: var(--inset-hi), 0 0 16px color-mix(in srgb, var(--gold) 45%, transparent); }
    @media (min-width: 720px) { .logo { width: 64px; height: 64px; } }
  `,
})
export class HeaderComponent {
  readonly store = inject(ScheduleStore);
  readonly name = APP_NAME;
  readonly tagline = APP_TAGLINE;
  readonly art = ART;
  readonly ui = UI;
  readonly logoOk = signal(true);
}
