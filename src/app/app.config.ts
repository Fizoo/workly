import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { LocalStorageRepository, ScheduleRepository } from './core/repository';

/** Єдине місце для назви застосунку, слогану та шляхів до ілюстрацій. */
export const APP_NAME = 'Календар змін';
export const APP_TAGLINE = 'Work Smart';
export const FOOTER_SLOGAN = 'Нехай зміни приносять успіх!';

/**
 * Картинки з папки public/art/. Шлях пишемо БЕЗ «/public» і без початкового «/».
 * Розширення має збігатися з твоїм файлом (.png або .jpeg).
 */
/** Що малює сам застосунок. Якщо лого й напис уже є на фоновій картинці, лишай false. */
export const UI = {
  showTitle: false,
  showSlogan: false,
} as const;

export const ART = {
  logo: 'art/logo.png',
  bg: 'art/bg.png', // фон для телефона (портрет)
  bgWide: 'art/bg-wide.png', // необов'язково: фон для комп'ютера (горизонтальний)
} as const;

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Щоб перейти на Firebase: замінити useClass на FirestoreRepository (див. README).
    { provide: ScheduleRepository, useClass: LocalStorageRepository },
  ],
};
