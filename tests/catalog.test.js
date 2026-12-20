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
