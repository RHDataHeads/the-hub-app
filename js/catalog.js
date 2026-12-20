// Grupos grandes (no se subdividen) y subgrupos opcionales que el usuario puede agregar.
export const GROUPS = ['Pierna', 'Glúteo', 'Pecho', 'Espalda', 'Hombro', 'Brazo', 'Core', 'Pantorrilla', 'Cardio', 'Libres'];

// machine: true = máquina de The Hub. confirm: true = máquina a confirmar por el usuario.
export const EXERCISES = [
  // Pierna
  { id: 'super-squat', name: 'Super Squat (Iron Core)', group: 'Pierna', subgroup: 'Cuádriceps', machine: true },
  { id: 'hack-press', name: 'Prensa / Hack (Star Trac)', group: 'Pierna', subgroup: 'Cuádriceps', machine: true },
  { id: 'leg-curl', name: 'Curl de pierna', group: 'Pierna', subgroup: 'Isquiotibiales', machine: true, confirm: true },
  { id: 'leg-ext', name: 'Extensión de pierna', group: 'Pierna', subgroup: 'Cuádriceps', machine: true, confirm: true },
  // Glúteo
  { id: 'hip-thrust', name: 'Puente de glúteo / abducción', group: 'Glúteo', machine: true, confirm: true },
  // Pecho
  { id: 'chest-press-st', name: 'Press de pecho Impact (Star Trac)', group: 'Pecho', machine: true },
  { id: 'chest-press-fm', name: 'Press de pecho Epic (Freemotion)', group: 'Pecho', machine: true },
  { id: 'chest-press-bt', name: 'Press de pecho (Bodytone)', group: 'Pecho', machine: true, confirm: true },
  // Espalda
  { id: 'lat-pulldown', name: 'Jalón alto (Bodytone)', group: 'Espalda', machine: true },
  { id: 'seated-row', name: 'Remo sentado (Bodytone)', group: 'Espalda', machine: true, confirm: true },
  { id: 't-bar', name: 'Remo en T (Bodytone)', group: 'Espalda', machine: true, confirm: true },
  { id: 'cable-multi', name: 'Polea (Life Fitness multiestación)', group: 'Espalda', machine: true },
  // Hombro
  { id: 'deltoid-fly', name: 'Deltoid fly / pec deck (Nautilus Impact)', group: 'Hombro', machine: true },
  { id: 'shoulder-press-fm', name: 'Press de hombro (Freemotion)', group: 'Hombro', machine: true, confirm: true },
  { id: 'shoulder-press-bt', name: 'Press de hombro (Bodytone)', group: 'Hombro', machine: true, confirm: true },
  // Brazo (subgrupos sugeridos: Bíceps, Tríceps, Antebrazo)
  { id: 'biceps-curl', name: 'Curl de bíceps (Bodytone)', group: 'Brazo', subgroup: 'Bíceps', machine: true, confirm: true },
  { id: 'triceps', name: 'Extensión de tríceps (polea)', group: 'Brazo', subgroup: 'Tríceps', machine: true, confirm: true },
  // Core
  { id: 'back-ext', name: 'Extensión lumbar (Bodytone)', group: 'Core', machine: true },
  { id: 'ab-crunch', name: 'Abdominales (Bodytone)', group: 'Core', machine: true, confirm: true },
  // Pantorrilla
  { id: 'calf-raise', name: 'Elevación de pantorrilla (Bodytone)', group: 'Pantorrilla', subgroup: 'Gastrocnemios', machine: true, confirm: true },
  // Libres
  { id: 'squat-rack', name: 'Sentadilla con barra (half rack)', group: 'Libres', machine: true },
  { id: 'pullup', name: 'Dominadas (barra del half rack)', group: 'Libres', machine: true },
  { id: 'smith-press', name: 'Press con Smith', group: 'Libres', machine: true, confirm: true },
  // Cardio
  { id: 'cardio-generic', name: 'Cardio (cualquier máquina)', group: 'Cardio', machine: false },
];

export function exercisesByGroup(group) {
  return EXERCISES.filter((e) => e.group === group);
}

export function findExercise(id, customExercises = []) {
  return EXERCISES.find((e) => e.id === id) || customExercises.find((e) => e.id === id);
}

// Secciones desplegables para agregar ejercicios a la rutina. Un ejercicio pertenece a una
// sección si coincide grupo y subgrupo (o solo grupo cuando la sección no tiene subgrupo).
export const SECTIONS = [
  { group: 'Pierna', subgroup: 'Cuádriceps' },
  { group: 'Pierna', subgroup: 'Isquiotibiales' },
  { group: 'Pierna', subgroup: 'Aductores' },
  { group: 'Pierna', subgroup: 'Abductores' },
  { group: 'Glúteo' },
  { group: 'Pantorrilla', subgroup: 'Gastrocnemios' },
  { group: 'Pantorrilla', subgroup: 'Sóleo' },
  { group: 'Pecho' },
  { group: 'Espalda' },
  { group: 'Hombro' },
  { group: 'Brazo', subgroup: 'Bíceps' },
  { group: 'Brazo', subgroup: 'Tríceps' },
  { group: 'Brazo', subgroup: 'Antebrazo' },
  { group: 'Core' },
  { group: 'Libres' },
  { group: 'Cardio' },
];

export function sectionLabel(s) {
  return s.subgroup ? `${s.group} · ${s.subgroup}` : s.group;
}

export function sectionMatches(exercise, s) {
  return exercise.group === s.group && (!s.subgroup || exercise.subgroup === s.subgroup);
}
