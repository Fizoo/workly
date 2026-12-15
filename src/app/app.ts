import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { APP_NAME, ART, FOOTER_SLOGAN, UI } from './app.config';
import { ScheduleStore } from './core/schedule.store';
import { CalendarGridComponent } from './ui/calendar-grid.component';
import { DialogsComponent } from './ui/dialogs.component';
import { HeaderComponent } from './ui/header.component';
import { ModeBarComponent } from './ui/mode-bar.component';
import { MonthNavComponent } from './ui/month-nav.component';
import { PeopleBarComponent } from './ui/people-bar.component';
import { StatsPanelComponent } from './ui/stats-panel.component';

@Component({
  selector: 'app-root',
  imports: [
    HeaderComponent,
    ModeBarComponent,
    MonthNavComponent,
    PeopleBarComponent,
    CalendarGridComponent,
    StatsPanelComponent,
    DialogsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shell">
      <app-header />
      <div class="controls" [hidden]="!store.edit()">
        @if (store.edit()) {
          <app-mode-bar />
        }
      </div>
      <div class="layout">
        <main class="main">
          <app-month-nav />
          <div class="controls" [hidden]="!store.edit()">
            @if (store.edit()) {
              <app-people-bar />
            }
          </div>
          <app-calendar-grid />
        </main>
        <aside class="side"><app-stats-panel /></aside>
      </div>
      <!-- Низ екрана: вільна зона висотою --foot-h, тут видно кота з фонової картинки -->
      <footer class="foot">
        @if (ui.showSlogan) {
          <p class="slogan">{{ slogan }}</p>
        }
      </footer>
    </div>
    <app-dialogs />
    <div class="toasts" aria-live="polite" role="status">
      @if (store.toast(); as t) {
        <div class="toast">{{ t.text }}</div>
      }
    </div>
  `,
  styles: `
    /* Один екран: шапка, режими, календар (займає все вільне місце), статистика, низ із фоновим котом */
    .shell {
      width: min(100%, 1280px);
      margin: 0 auto;
      min-height: 100dvh;
      padding: max(10px, env(safe-area-inset-top)) 12px 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto auto minmax(0, 1fr) var(--foot-h);
      gap: 10px;
    }
    /* Обгортки завжди в DOM, тому рядки сітки не зсуваються, коли керування сховано */
    .controls[hidden] {
      display: none;
    }
    /* Явні рядки: блок керування може зникати, а решта лишається на своїх місцях */
    .shell > app-header {
      grid-row: 1;
    }
    .shell > .controls {
      grid-row: 2;
    }
    .shell > .layout {
      grid-row: 3;
    }
    .shell > .foot {
      grid-row: 4;
    }
    .main > app-month-nav {
      grid-row: 1;
    }
    .main > .controls {
      grid-row: 2;
    }
    .main > app-calendar-grid {
      grid-row: 3;
    }
    .layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(260px, 1fr) auto;
      gap: 10px;
      min-height: 0;
      min-width: 0;
    }
    .main {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto auto minmax(0, 1fr);
      gap: 8px;
      min-height: 0;
      min-width: 0;
    }
    .side {
      min-width: 0;
    }
    @media (max-height: 780px) {
      .shell,
      .layout {
        gap: 8px;
      }
    }
    @media (min-width: 720px) {
      .shell {
        padding-inline: var(--s-5);
      }
    }
    @media (min-width: 1000px) {
      .shell {
        padding-top: 16px;
        gap: 14px;
      }
      .layout {
        grid-template-columns: minmax(0, 1fr) 420px;
        grid-template-rows: minmax(0, 1fr);
        gap: var(--s-4);
      }
      .side {
        align-self: start;
      }
    }
    .foot {
      display: flex;
      align-items: center;
      min-height: 0;
    }
    .slogan {
      font-family: var(--font-script);
      font-size: clamp(1.25rem, 4.6vw, 1.9rem);
      line-height: 1.1;
      color: var(--magenta);
      text-shadow: 0 0 12px rgba(255, 43, 214, 0.55);
      max-width: 58%;
    }
    .toasts {
      position: fixed;
      left: 0;
      right: 0;
      bottom: max(var(--s-5), env(safe-area-inset-bottom));
      display: grid;
      place-items: center;
      pointer-events: none;
      z-index: 50;
    }
    .toast {
      padding: var(--s-3) var(--s-5);
      border-radius: var(--r-pill);
      background: var(--surface-solid);
      border: 1px solid var(--danger);
      box-shadow: var(--shadow-pop);
      font-weight: 700;
      animation: toast var(--t-base) var(--ease);
    }
    @keyframes toast {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
    }
  `,
})
export class App {
  readonly store = inject(ScheduleStore);
  readonly slogan = FOOTER_SLOGAN;
  readonly ui = UI;
  constructor() {
    inject(Title).setTitle(APP_NAME);
    // Фон: адреси з конфігу потрапляють у CSS-змінні (див. src/styles/_tokens.scss)
    const root = document.documentElement.style;
    root.setProperty('--art-bg-url', `url('${ART.bg}')`);
    root.setProperty('--art-bg-wide-url', `url('${ART.bgWide}')`);
  }
}
