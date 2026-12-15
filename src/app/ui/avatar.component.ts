import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Person } from '../core/models';

/** Кругле мініфото людини; без фото показує першу літеру імені в її кольорі. */
@Component({
  selector: 'app-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--p]': 'person().color', '[style.--size]': 'size() + "px"', 'aria-hidden': 'true' },
  template: `@if (person().avatar) { <img [src]="person().avatar" alt="" /> } @else { <span>{{ letter() }}</span> }`,
  styles: `
    :host {
      display: inline-grid; place-items: center; flex: none; overflow: hidden;
      width: var(--size); height: var(--size); border-radius: 50%;
      font-weight: 800; font-size: calc(var(--size) * 0.44); color: var(--text);
      background: radial-gradient(circle at 30% 25%, color-mix(in srgb, var(--p) 55%, #1a0f3c), color-mix(in srgb, var(--p) 22%, #0a0716));
      box-shadow: 0 0 0 2px var(--p), 0 0 10px color-mix(in srgb, var(--p) 50%, transparent);
    }
    img { width: 100%; height: 100%; object-fit: cover; display: block; }
  `,
})
export class AvatarComponent {
  readonly person = input.required<Person>();
  readonly size = input(24);
  readonly letter = computed(() => (this.person().name.trim()[0] ?? '?').toUpperCase());
}
