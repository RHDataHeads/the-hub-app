import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, SECTIONS, sectionMatches, sectionLabel } from '../js/catalog.js';

test('cada ejercicio de pierna tiene subgrupo', () => {
  for (const e of EXERCISES.filter((x) => x.group === 'Pierna')) {
    assert.ok(e.subgroup, `${e.id} sin subgrupo`);
  }
});

test('sectionMatches separa cuádriceps de isquiotibiales', () => {
  const cuads = SECTIONS.find((s) => s.subgroup === 'Cuádriceps');
  const isq = SECTIONS.find((s) => s.subgroup === 'Isquiotibiales');
  const curl = EXERCISES.find((e) => e.id === 'leg-curl');
  assert.equal(sectionMatches(curl, isq), true);
  assert.equal(sectionMatches(curl, cuads), false);
  assert.equal(sectionLabel(cuads), 'Pierna · Cuádriceps');
});

test('los ids del catálogo son únicos', () => {
  const ids = EXERCISES.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('cada sección del catálogo tiene al menos un ejercicio', () => {
  for (const s of SECTIONS) {
    assert.ok(EXERCISES.some((e) => sectionMatches(e, s)), sectionLabel(s));
  }
});

test('los ids de la rutina por defecto existen en el catálogo', () => {
  for (const id of ['super-squat', 'lat-pulldown', 'triceps', 'biceps-curl', 'calf-raise', 'ab-crunch', 'hip-thrust']) {
    assert.ok(EXERCISES.some((e) => e.id === id), id);
  }
});
