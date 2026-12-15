import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ICON, IconName } from './icons';

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" [innerHTML]="html()"></svg>`,
  styles: `:host{display:inline-flex} svg{width:1.25em;height:1.25em}`,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  private readonly san = inject(DomSanitizer);
  readonly html = computed(() => this.san.bypassSecurityTrustHtml(ICON[this.name()]));
}
