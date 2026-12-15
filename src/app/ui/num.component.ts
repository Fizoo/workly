import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { formatMoney, formatMoneyShort } from '../core/stats';

/** Число з анімацією count-up. */
@Component({
  selector: 'app-num',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ text() }}`,
  styles: `:host{font-variant-numeric:tabular-nums}`,
})
export class NumComponent {
  readonly value = input.required<number>();
  readonly money = input(false);
  /** Без «грн» і без зайвих нулів: 10 500. */
  readonly compact = input(false);
  private readonly shown = signal<number | null>(null);
  readonly text = computed(() => {
    const target = this.value();
    const v = this.shown() ?? target;
    // під час анімації показуємо цілі, у спокої точне значення (копійки не губляться)
    const animating = v !== target;
    if (!this.money()) return String(Math.round(v));
    if (this.compact()) return formatMoneyShort(animating ? Math.round(v) : v);
    return formatMoney(v);
  });

  constructor() {
    let raf = 0;
    effect(() => {
      const target = this.value();
      const from = untracked(() => this.shown()) ?? target;
      cancelAnimationFrame(raf);
      const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce || from === target) { this.shown.set(target); return; }
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / 500);
        this.shown.set(from + (target - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(raf));
  }
}
