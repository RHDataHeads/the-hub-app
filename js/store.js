// Persistencia en localStorage con exportar/importar JSON.
import { DEFAULT_WEEK } from './methodology.js';

const KEY = 'thehub.v1';

export function emptyData() {
  return {
    version: 1,
    profile: null, // { sex, age, heightCm, weightKg, hrRest, hrMax }
    settings: {
      preset: 'masa',
      deloadWeeks: 5,
      deficit: 0.2,
      activity: 1.375,
      startDate: null,
      weekSchedule: [...DEFAULT_WEEK],
      lastBackup: null, // fecha YYYY-MM-DD del último respaldo exportado
    },
    plan: null, // generado desde metodología; editable
    overrides: {}, // { 'YYYY-MM-DD': { dayIndex, items } } rutina personalizada por fecha
    customExercises: [], // { id, name, group, subgroup?, machine }
    sessions: [], // { id, date, dayIndex, items: [{ exerciseId, sets:[{weight,reps}] }] }
    cardio: [], // { id, date, minutes, avgHr, zone }
  };
}

// Devuelve true solo si el objeto tiene la forma mínima esperada.
export function validateBackup(obj) {
  if (!obj || typeof obj !== 'object') return false;
  if (obj.version !== 1) return false;
  if (!Array.isArray(obj.sessions) || !Array.isArray(obj.cardio)) return false;
  if (!Array.isArray(obj.customExercises)) return false;
  if (obj.settings && typeof obj.settings !== 'object') return false;
  return true;
}

// Completa campos nuevos en respaldos antiguos.
export function normalize(parsed) {
  const base = emptyData();
  return { ...base, ...parsed, settings: { ...base.settings, ...(parsed.settings || {}) } };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyData();
    const parsed = JSON.parse(raw);
    return validateBackup(parsed) ? normalize(parsed) : emptyData();
  } catch {
    return emptyData();
  }
}

export function save(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function exportJson(data) {
  return JSON.stringify(data, null, 2);
}

// Importa solo si es válido; si no, lanza error y no toca los datos actuales.
export function importJson(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es JSON válido.');
  }
  if (!validateBackup(parsed)) throw new Error('El respaldo no tiene el formato de The Hub.');
  return normalize(parsed);
}
