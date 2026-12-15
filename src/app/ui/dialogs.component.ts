import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { fileToAvatar } from '../core/avatar';
import { buildMonthCsv, downloadText } from '../core/export';
import { MONTHS, MONTHS_GEN, daysInMonth, longDate } from '../core/date-utils';
import { MAX_PEOPLE, MAX_PER_DAY, NEON_PRESETS } from '../core/models';
import { ScheduleStore } from '../core/schedule.store';
import { AvatarComponent } from './avatar.component';
import { IconComponent } from './icon.component';
import { ModalComponent } from './modal.component';

const PATTERNS = [
  { id: '2-2', work: 2, off: 2, label: '2 через 2' },
  { id: '1-1', work: 1, off: 1, label: 'Через день (1/1)' },
  { id: '1-3', work: 1, off: 3, label: '1 через 3' },
  { id: '3-3', work: 3, off: 3, label: '3 через 3' },
  { id: 'custom', work: 0, off: 0, label: 'Власний…' },
];

/** Усі модальні вікна в одному місці; відкриття керується store.dialog(). */
@Component({
  selector: 'app-dialogs',
  imports: [ModalComponent, IconComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Люди -->
    <app-modal title="Люди" [open]="kind() === 'people'" (closed)="close('people')">
      @if (kind() === 'people') {
        <ul class="people">
          @for (p of store.people(); track p.id) {
            <li [style.--p]="p.color">
              <div class="row">
                <div class="avwrap">
                  <app-avatar [person]="p" [size]="52" />
                  <label class="icon-btn mini" title="Додати або замінити фото" [attr.aria-label]="'Фото для ' + p.name">
                    <app-icon name="camera" />
                    <input type="file" accept="image/*" class="visually-hidden" (change)="pickPhoto(p.id, $event)" />
                  </label>
                  @if (p.avatar) {
                    <button type="button" class="icon-btn mini rm" aria-label="Прибрати фото" title="Прибрати фото" (click)="store.updatePerson(p.id, { avatar: undefined })"><app-icon name="close" /></button>
                  }
                </div>
                <input type="color" class="color" [value]="p.color" aria-label="Колір" (input)="store.updatePerson(p.id, { color: val($event) })" />
                <input class="field" type="text" maxlength="24" [value]="p.name" aria-label="Ім'я" (input)="store.updatePerson(p.id, { name: val($event) })" />
              </div>
              <div class="row">
                <div class="swatches">
                  @for (c of presets; track c) {
                    <button type="button" class="sw" [style.background]="c" [attr.aria-label]="'Колір ' + c" [class.on]="c === p.color.toLowerCase()" (click)="store.updatePerson(p.id, { color: c })"></button>
                  }
                </div>
              </div>
              <div class="row">
                <label class="rate">Ставка за зміну, грн
                  <input class="field" type="number" min="0" step="50" inputmode="decimal" [value]="p.rate" (input)="store.updatePerson(p.id, { rate: num($event) })" />
                </label>
                @if (store.people().length > 1) {
                  @if (confirmId() === p.id) {
                    <div class="confirm">
                      <span>Видалити разом із її змінами?</span>
                      <button type="button" class="btn danger" (click)="remove(p.id)">Так</button>
                      <button type="button" class="btn" (click)="confirmId.set(null)">Ні</button>
                    </div>
                  } @else {
                    <button type="button" class="icon-btn" aria-label="Видалити людину" (click)="confirmId.set(p.id)"><app-icon name="trash" /></button>
                  }
                }
              </div>
            </li>
          }
        </ul>
        <button type="button" class="btn primary add" [disabled]="store.people().length >= max" (click)="store.addPerson()"><app-icon name="plus" /> Додати людину</button>
      }
    </app-modal>

    <!-- Шаблони -->
    <app-modal title="Шаблони графіка" [open]="kind() === 'templates'" (closed)="close('templates')">
      @if (kind() === 'templates') {
        <p class="note">Місяць: <b>{{ monthTitle() }}</b></p>
        <div class="form">
          <label>Людина
            <select class="field" [value]="tplPerson()" (change)="tplPerson.set(val($event))">
              @for (p of store.people(); track p.id) { <option [value]="p.id">{{ p.name }}</option> }
            </select>
          </label>
          <label>Чергування
            <select class="field" [value]="tplPattern()" (change)="tplPattern.set(val($event))">
              @for (p of patterns; track p.id) { <option [value]="p.id">{{ p.label }}</option> }
            </select>
          </label>
          @if (tplPattern() === 'custom') {
            <div class="two">
              <label>Робочих днів <input class="field" type="number" min="1" max="14" [value]="tplWork()" (input)="tplWork.set(num($event))" /></label>
              <label>Вихідних <input class="field" type="number" min="0" max="14" [value]="tplOff()" (input)="tplOff.set(num($event))" /></label>
            </div>
          }
          <label>Починати з числа
            <input class="field" type="number" min="1" [max]="last()" [value]="tplStart()" (input)="tplStart.set(num($event))" />
          </label>
          <p class="note">Зміни цієї людини від обраного числа до кінця місяця будуть замінені. Дні, де вже {{ maxPerDay }} людини, пропускаються.</p>
          <button type="button" class="btn primary" (click)="applyPattern()">Заповнити</button>
        </div>
        <hr />
        <button type="button" class="btn copy" (click)="copyPrev()">Скопіювати з попереднього місяця</button>
        <p class="note">Дата в дату; наявні зміни цього місяця будуть замінені. Можна скасувати кнопкою «Скасувати» в режимі «Позначити».</p>
      }
    </app-modal>

    <!-- День -->
    <app-modal [title]="dayTitle()" [open]="kind() === 'day'" (closed)="close('day')">
      @if (dayIso(); as iso) {
        <ul class="dayppl">
          @for (p of store.people(); track p.id) {
            @let on = store.hasShift(iso, p.id);
            <li [style.--p]="p.color">
              <button type="button" class="chip" [class.on]="on" [attr.aria-pressed]="on" (click)="toggleDay(iso, p.id)">
                <app-avatar [person]="p" [size]="26" />{{ p.name }}
              </button>
              @if (on) {
                <input class="field amt" type="number" min="0" inputmode="decimal" placeholder="Сума: {{ p.rate }}" aria-label="Індивідуальна сума за цей день"
                  [value]="override(iso, p.id)" (change)="setOverride(iso, p.id, $event)" />
              }
            </li>
          }
        </ul>
        <label class="notel">Нотатка
          <textarea class="field" maxlength="300" placeholder="Наприклад: банкет, заміна…" [value]="store.notesByDate().get(iso) ?? ''" (input)="store.setNote(iso, val($event))"></textarea>
        </label>
      }
    </app-modal>

    <!-- Налаштування -->
    <app-modal title="Налаштування" [open]="kind() === 'settings'" (closed)="close('settings')">
      @if (kind() === 'settings') {
        <div class="form">
          <button type="button" class="btn" (click)="exportCsv()"><app-icon name="download" /> Експорт місяця (CSV)</button>
          <hr />
          @if (confirmReset()) {
            <p class="note">Усі люди, зміни й нотатки буде видалено. Це не можна скасувати.</p>
            <div class="two">
              <button type="button" class="btn danger" (click)="reset()">Так, скинути</button>
              <button type="button" class="btn" (click)="confirmReset.set(false)">Ні</button>
            </div>
          } @else {
            <button type="button" class="btn danger" (click)="confirmReset.set(true)">Скинути всі дані</button>
          }
          <p class="note">Дані зберігаються локально в цьому браузері.</p>
        </div>
      }
    </app-modal>
  `,
  styles: `
    ul { list-style: none; margin: 0; padding: 0; }
    .people { display: grid; gap: var(--s-3); margin-bottom: var(--s-4); }
    .people li { display: grid; gap: var(--s-3); padding: var(--s-3); border-radius: var(--r-md); border: 1px solid color-mix(in srgb, var(--p) 40%, transparent); background: color-mix(in srgb, var(--p) 8%, transparent); }
    .row { display: flex; gap: var(--s-3); align-items: flex-end; }
    .avwrap { position: relative; flex: none; width: 52px; height: 52px; }
    .mini { position: absolute; width: 26px; height: 26px; border-radius: 50%; padding: 0; svg { width: 14px; height: 14px; } }
    .avwrap .mini:first-of-type { right: -8px; bottom: -6px; }
    .avwrap .rm { left: -8px; bottom: -6px; }
    .mini:focus-within { outline: 2px solid var(--cyan); outline-offset: 2px; }
    .color { width: var(--tap); height: var(--tap); padding: 2px; border: 1px solid var(--glass-line); border-radius: var(--r-sm); background: transparent; flex: none; }
    .swatches { display: flex; flex-wrap: wrap; gap: 6px; }
    .sw { width: 28px; height: 28px; border-radius: 50%; border: 2px solid transparent; padding: 0; }
    .sw.on { border-color: var(--text); }
    .rate { display: grid; gap: 4px; flex: 1; color: var(--text-dim); font-size: 0.85rem; }
    .confirm { display: flex; align-items: center; gap: var(--s-2); flex-wrap: wrap; font-size: 0.85rem; color: var(--danger); }
    .confirm .btn { min-height: 38px; }
    .add, .copy { width: 100%; }
    .form { display: grid; gap: var(--s-3); }
    .form label, .notel { display: grid; gap: 4px; color: var(--text-dim); font-size: 0.85rem; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s-3); }
    .note { color: var(--text-mute); font-size: 0.82rem; margin: var(--s-2) 0; }
    hr { border: 0; border-top: 1px solid var(--glass-line); margin: var(--s-4) 0; }
    .dayppl { display: grid; gap: var(--s-2); margin-bottom: var(--s-4); }
    .dayppl li { display: flex; align-items: center; gap: var(--s-3); }
    .chip { display: inline-flex; align-items: center; gap: var(--s-2); min-height: var(--tap); padding: 0 var(--s-4); border-radius: var(--r-pill); font-weight: 700; flex: 1;
      border: 1px solid color-mix(in srgb, var(--p) 45%, transparent); background: color-mix(in srgb, var(--p) 8%, transparent); transition: background var(--t-base), box-shadow var(--t-base); }
    .chip.on { background: color-mix(in srgb, var(--p) 30%, transparent); box-shadow: 0 0 0 1px var(--p), var(--glow-soft); }
    .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--p); }
    .amt { width: 9.5em; flex: none; }
  `,
})
export class DialogsComponent {
  readonly store = inject(ScheduleStore);
  readonly presets = NEON_PRESETS;
  readonly max = MAX_PEOPLE;
  readonly maxPerDay = MAX_PER_DAY;
  readonly patterns = PATTERNS;

  readonly confirmId = signal<string | null>(null);
  readonly confirmReset = signal(false);
  readonly tplPerson = signal('');
  readonly tplPattern = signal('2-2');
  readonly tplWork = signal(2);
  readonly tplOff = signal(2);
  readonly tplStart = signal(1);

  readonly kind = computed(() => this.store.dialog()?.kind ?? null);
  readonly dayIso = computed(() => {
    const d = this.store.dialog();
    return d?.kind === 'day' ? d.iso : null;
  });
  readonly dayTitle = computed(() => (this.dayIso() ? longDate(this.dayIso()!) : ''));
  readonly last = computed(() => daysInMonth(this.store.year(), this.store.month()));
  readonly monthTitle = computed(() => `${MONTHS[this.store.month()]} ${this.store.year()}`);

  constructor() {
    // Підставляємо активну людину при відкритті шаблонів
    this.tplPerson.set(this.store.activePersonId() ?? '');
  }

  close(kind: string) {
    if (this.kind() === kind) this.store.closeDialog();
    this.confirmId.set(null);
    this.confirmReset.set(false);
  }

  val(e: Event) { return (e.target as HTMLInputElement).value; }
  num(e: Event) { const v = (e.target as HTMLInputElement).valueAsNumber; return Number.isFinite(v) ? v : 0; }

  async pickPhoto(id: string, e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      this.store.updatePerson(id, { avatar: await fileToAvatar(file) });
    } catch {
      this.store.showToast('Не вдалося завантажити фото');
    }
  }

  remove(id: string) { this.store.removePerson(id); this.confirmId.set(null); }

  toggleDay(iso: string, personId: string) {
    if (this.store.toggleShiftFor(iso, personId) === 'full') this.store.showToast('Максимум 3 людини на день');
  }
  override(iso: string, personId: string): string {
    const a = this.store.byDate().get(iso)?.find((x) => x.personId === personId);
    return a?.amountOverride !== undefined ? String(a.amountOverride) : '';
  }
  setOverride(iso: string, personId: string, e: Event) {
    const raw = (e.target as HTMLInputElement).value.trim();
    this.store.setOverride(iso, personId, raw === '' ? null : Number(raw));
  }

  applyPattern() {
    const id = this.tplPerson() || this.store.people()[0].id;
    const p = PATTERNS.find((x) => x.id === this.tplPattern())!;
    const work = p.id === 'custom' ? Math.max(1, this.tplWork()) : p.work;
    const off = p.id === 'custom' ? Math.max(0, this.tplOff()) : p.off;
    const start = Math.min(this.last(), Math.max(1, this.tplStart() || 1));
    const r = this.store.applyPattern(id, work, off, start);
    this.store.showToast(r.skipped ? `Додано ${r.added}, пропущено ${r.skipped} (день заповнений)` : `Додано змін: ${r.added}`);
    this.store.closeDialog();
  }

  copyPrev() {
    const n = this.store.copyPrevMonth();
    this.store.showToast(n ? `Скопійовано змін: ${n}` : 'У попередньому місяці немає змін');
    this.store.closeDialog();
  }

  exportCsv() {
    const s = this.store;
    downloadText(`grafik-${s.year()}-${String(s.month() + 1).padStart(2, '0')}.csv`, buildMonthCsv(s.people(), s.assignments(), s.year(), s.month()));
  }

  reset() { this.store.reset(); this.confirmReset.set(false); }

  readonly monthsGen = MONTHS_GEN;
}
