import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oneRmEpley, oneRmBrzycki, oneRm, bmr, tdee, calorieTarget, hrMax, fatMaxZone, formatMmSs } from '../js/calc.js';

test('Epley: 100 kg x 5 = 116.67', () => {
  assert.ok(Math.abs(oneRmEpley(100, 5) - 116.6667) < 0.01);
});

test('Brzycki: 100 kg x 5 = 112.5', () => {
  assert.ok(Math.abs(oneRmBrzycki(100, 5) - 112.5) < 0.01);
});

test('1RM con 1 repetición devuelve el mismo peso', () => {
  assert.equal(oneRm(80, 1).value, 80);
});

test('1RM marca precisión baja con más de 10 reps', () => {
  assert.equal(oneRm(50, 12).lowAccuracy, true);
  assert.equal(oneRm(50, 5).lowAccuracy, false);
});

test('Mifflin-St Jeor hombre: 80 kg, 175 cm, 35 años = 1723.75', () => {
  assert.equal(bmr({ sex: 'M', weightKg: 80, heightCm: 175, age: 35 }), 1723.75);
});

test('TDEE aplica factor de actividad', () => {
  assert.equal(tdee(1000, 1.5), 1500);
});

test('objetivo calórico en definición resta el déficit', () => {
  assert.equal(calorieTarget(2000, 0.2), 1600);
});

test('FCmax con Tanaka: 35 años = 183.5', () => {
  assert.equal(hrMax(35), 183.5);
});

test('zona FATmax (Karvonen 60-70 %) con FCreposo 60 y FCmax 180', () => {
  const z = fatMaxZone({ hrRest: 60, hrMax: 180 });
  assert.equal(z.low, 60 + 0.6 * 120);
  assert.equal(z.high, 60 + 0.7 * 120);
});

test('formatMmSs', () => {
  assert.equal(formatMmSs(125), '2:05');
  assert.equal(formatMmSs(0), '0:00');
});

import { weekdayIndex, mondayOf } from '../js/methodology.js';

test('lunes es índice 0 y domingo 6', () => {
  assert.equal(weekdayIndex(new Date(2026, 11, 14)), 0); // 14 dic 2026 es lunes
  assert.equal(weekdayIndex(new Date(2026, 11, 20)), 6);
});

test('mondayOf regresa al lunes de la semana', () => {
  const m = mondayOf(new Date(2026, 11, 20));
  assert.equal(m.getDate(), 14);
});
