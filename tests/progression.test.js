import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextTarget } from '../js/progression.js';

const rule = { repMin: 8, repMax: 12, increment: 2.5, sets: 3 };

test('sin historial devuelve el rango inferior sin peso', () => {
  assert.deepEqual(nextTarget([], rule), { weight: null, reps: 8 });
});

test('si todas las series llegan al tope, sube peso y vuelve al mínimo', () => {
  const last = [{ weight: 50, reps: 12 }, { weight: 50, reps: 12 }, { weight: 50, reps: 12 }];
  assert.deepEqual(nextTarget(last, rule), { weight: 52.5, reps: 8 });
});

test('si no llega al tope, mantiene peso y sube una rep', () => {
  const last = [{ weight: 50, reps: 9 }, { weight: 50, reps: 9 }, { weight: 50, reps: 8 }];
  assert.deepEqual(nextTarget(last, rule), { weight: 50, reps: 10 });
});
