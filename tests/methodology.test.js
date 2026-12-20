import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATE_DAYS, DEFAULT_WEEK, buildPlan } from '../js/methodology.js';

test('cada día de la semana se entrena dos veces', () => {
  for (let i = 0; i < TEMPLATE_DAYS.length; i++) {
    assert.equal(DEFAULT_WEEK.filter((d) => d === i).length, 2, `día ${i}`);
  }
});

test('Empuje, Jalón y Piernas separan músculos', () => {
  const plan = buildPlan('masa', (slot) => `${slot.group}:${slot.subgroup || ''}`);
  assert.deepEqual(plan.map((d) => d.name), ['Empuje', 'Jalón', 'Piernas']);
  assert.deepEqual(plan[0].items.map((i) => i.group), ['Pecho', 'Hombro', 'Brazo']);
  assert.equal(plan[0].items[2].subgroup, 'Tríceps');
  assert.equal(plan[1].items[1].subgroup, 'Bíceps');
  assert.deepEqual(plan[2].items.map((i) => i.group), ['Pierna', 'Glúteo', 'Pantorrilla', 'Core']);
});
