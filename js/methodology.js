// Metodología general editable. NO es el protocolo de Hany Rambod.
// Cada parámetro puede cambiarse en Más → Ajustes.
export const PRESETS = {
  fuerza: { label: 'Fuerza', repMin: 4, repMax: 6, sets: 4, increment: 2.5, rest: 180 },
  masa: { label: 'Masa', repMin: 8, repMax: 12, sets: 3, increment: 2.5, rest: 90 },
  definicion: { label: 'Definición', repMin: 12, repMax: 15, sets: 3, increment: 1.25, rest: 60 },
};

export const DEFAULT_PRESET = 'masa';
export const DEFAULT_DELOAD_WEEKS = 5;

// Versión de la plantilla de rutina. Si cambia, la app regenera el plan guardado.
export const TEMPLATE_VERSION = 2;

// Tres días de empuje, jalón y piernas. Cada ranura es un grupo (y subgrupo opcional)
// y genera un ejercicio editable en Ajustes.
export const TEMPLATE_DAYS = [
  {
    name: 'Empuje',
    focus: 'Pecho · Hombro · Tríceps',
    slots: [
      { group: 'Pecho' },
      { group: 'Hombro' },
      { group: 'Brazo', subgroup: 'Tríceps' },
    ],
  },
  {
    name: 'Jalón',
    focus: 'Espalda · Bíceps',
    slots: [
      { group: 'Espalda' },
      { group: 'Brazo', subgroup: 'Bíceps' },
    ],
  },
  {
    name: 'Piernas',
    focus: 'Cuádriceps · Glúteo · Pantorrilla · Core',
    slots: [
      { group: 'Pierna' },
      { group: 'Glúteo' },
      { group: 'Pantorrilla' },
      { group: 'Core' },
    ],
  },
];

// Semana por defecto (Lunes a Domingo). Valor = índice en TEMPLATE_DAYS, null = descanso.
// Cada día aparece dos veces por semana.
export const DEFAULT_WEEK = [0, 1, 2, null, 0, 1, 2];
export const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

// Índice Lunes = 0 ... Domingo = 6
export function weekdayIndex(date) {
  return (date.getDay() + 6) % 7;
}

export function mondayOf(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - weekdayIndex(d));
  return d;
}

// Construye un plan editable a partir del preset y el catálogo.
// exerciseFor(slot) devuelve el id del ejercicio por defecto de la ranura.
export function buildPlan(presetKey, exerciseFor) {
  const p = PRESETS[presetKey] || PRESETS[DEFAULT_PRESET];
  return TEMPLATE_DAYS.map((day) => ({
    name: day.name,
    items: day.slots.map((slot) => ({
      exerciseId: exerciseFor(slot),
      group: slot.group,
      subgroup: slot.subgroup,
      sets: p.sets,
      repMin: p.repMin,
      repMax: p.repMax,
      increment: p.increment,
      rest: p.rest,
    })),
  }));
}
