import { Injectable } from '@angular/core';
import { SCHEMA_VERSION, ScheduleData } from './models';

/** Шар збереження. Заміни реалізацію в app.config.ts, щоб підключити Firebase. */
export abstract class ScheduleRepository {
  abstract load(): ScheduleData | null;
  abstract save(data: ScheduleData): void;
  abstract clear(): void;
}

const KEY = 'shift-calendar:data';

/** Місце для майбутніх міграцій схеми даних. */
export function migrate(raw: unknown): ScheduleData | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<ScheduleData>;
  if (!Array.isArray(r.people) || !Array.isArray(r.assignments) || r.people.length === 0) return null;
  return {
    version: SCHEMA_VERSION,
    people: r.people,
    assignments: r.assignments,
    notes: Array.isArray(r.notes) ? r.notes : [],
  };
}

@Injectable()
export class LocalStorageRepository extends ScheduleRepository {
  load(): ScheduleData | null {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? migrate(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  }
  save(data: ScheduleData): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* сховище недоступне: працюємо без збереження */
    }
  }
  clear(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }
}
