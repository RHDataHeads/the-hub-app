import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importJson, validateBackup, emptyData } from '../js/store.js';

test('rechaza JSON inválido sin tocar datos', () => {
  assert.throws(() => importJson('{no es json'), /no es JSON válido/);
});

test('rechaza respaldo de otra app', () => {
  assert.throws(() => importJson(JSON.stringify({ foo: 1 })), /formato de The Hub/);
});

test('acepta respaldo válido y completa campos faltantes', () => {
  const data = importJson(JSON.stringify({ version: 1, sessions: [], cardio: [], customExercises: [] }));
  assert.deepEqual(data.sessions, []);
  assert.equal(data.settings.preset, 'masa');
});

test('validateBackup exige arreglos de sesiones y cardio', () => {
  assert.equal(validateBackup({ ...emptyData(), sessions: 'x' }), false);
});
