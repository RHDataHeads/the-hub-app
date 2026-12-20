// Metodología general editable. NO es el protocolo de Hany Rambod.
// Cada parámetro puede cambiarse en Ajustes.
export const PRESETS = {
  fuerza: { label: 'Fuerza', repMin: 4, repMax: 6, sets: 4, increment: 2.5, rest: 180 },
  masa: { label: 'Masa', repMin: 8, repMax: 12, sets: 3, increment: 2.5, rest: 90 },
  definicion: { label: 'Definición', repMin: 12, repMax: 15, sets: 3, increment: 1.25, rest: 60 },
};

export const DEFAULT_PRESET = 'masa';
export const DEFAULT_DELOAD_WEEKS = 5;

// Plan de 2 días que se alternan: cada grupo grande se entrena 2 veces por semana.
export const TEMPLATE_DAYS = [
  {
    name: 'Día A',
    groups: ['Pierna', 'Pecho', 'Brazo', 'Core'],
  },
  {
    name: 'Día B',
    groups: ['Espalda', 'Hombro', 'Glúteo', 'Pantorrilla'],
  },
];

// Construye un plan editable a partir del preset y el catálogo.
// exerciseFor(group) debe devolver el id del ejercicio por defecto del grupo.
export function buildPlan(presetKey, exerciseFor) {
  const p = PRESETS[presetKey] || PRESETS[DEFAULT_PRESET];
  return TEMPLATE_DAYS.map((day) => ({
    name: day.name,
    items: day.groups.map((g) => ({
      exerciseId: exerciseFor(g),
      sets: p.sets,
      repMin: p.repMin,
      repMax: p.repMax,
      increment: p.increment,
      rest: p.rest,
    })),
  }));
}
