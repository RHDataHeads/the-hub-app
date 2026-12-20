// Grupos grandes y catálogo completo. Las secciones (grupo + subgrupo) se derivan de EXERCISES.
// machine: true = máquina, polea o multiestación. false = barra, mancuerna, banda, peso corporal o cardio libre.
export const GROUPS = ['Pierna', 'Glúteo', 'Pecho', 'Espalda', 'Hombro', 'Brazo', 'Core', 'Pantorrilla', 'Cardio', 'Libres'];

const E = (id, name, group, subgroup, machine) => ({ id, name, group, subgroup, machine });

export const EXERCISES = [
  // ---------- PIERNA · Cuádriceps ----------
  E('super-squat', 'Super Squat (Iron Core)', 'Pierna', 'Cuádriceps', true),
  E('hack-press', 'Prensa / Hack (Star Trac)', 'Pierna', 'Cuádriceps', true),
  E('leg-ext', 'Extensión de pierna', 'Pierna', 'Cuádriceps', true),
  E('prensa-45', 'Prensa 45°', 'Pierna', 'Cuádriceps', true),
  E('prensa-horizontal', 'Prensa horizontal', 'Pierna', 'Cuádriceps', true),
  E('prensa-unilateral', 'Prensa unilateral', 'Pierna', 'Cuádriceps', true),
  E('extension-unilateral', 'Extensión de pierna unilateral', 'Pierna', 'Cuádriceps', true),
  E('sentadilla-smith', 'Sentadilla en Smith', 'Pierna', 'Cuádriceps', true),
  E('sentadilla-hack', 'Sentadilla hack (máquina)', 'Pierna', 'Cuádriceps', true),
  E('sentadilla-pendular', 'Sentadilla pendular (máquina)', 'Pierna', 'Cuádriceps', true),
  E('sentadilla-frontal', 'Sentadilla frontal con barra', 'Pierna', 'Cuádriceps', false),
  E('sentadilla-goblet', 'Sentadilla goblet (mancuerna)', 'Pierna', 'Cuádriceps', false),
  E('sentadilla-bulgara', 'Sentadilla búlgara (mancuernas)', 'Pierna', 'Cuádriceps', false),
  E('zancada-mancuernas', 'Zancada con mancuernas', 'Pierna', 'Cuádriceps', false),
  E('zancada-caminando', 'Zancada caminando', 'Pierna', 'Cuádriceps', false),
  E('zancada-inversa', 'Zancada hacia atrás', 'Pierna', 'Cuádriceps', false),
  E('step-up', 'Step-up al cajón', 'Pierna', 'Cuádriceps', false),
  E('sissy-squat', 'Sentadilla sissy', 'Pierna', 'Cuádriceps', false),
  // ---------- PIERNA · Isquiotibiales ----------
  E('leg-curl', 'Curl de pierna (tumbado)', 'Pierna', 'Isquiotibiales', true),
  E('curl-sentado', 'Curl femoral sentado', 'Pierna', 'Isquiotibiales', true),
  E('curl-unilateral', 'Curl femoral unilateral', 'Pierna', 'Isquiotibiales', true),
  E('curl-de-pie', 'Curl femoral de pie', 'Pierna', 'Isquiotibiales', true),
  E('peso-muerto-rumano', 'Peso muerto rumano con barra', 'Pierna', 'Isquiotibiales', false),
  E('peso-muerto-rumano-mancuernas', 'Peso muerto rumano con mancuernas', 'Pierna', 'Isquiotibiales', false),
  E('peso-muerto-piernas-rigidas', 'Peso muerto piernas rígidas', 'Pierna', 'Isquiotibiales', false),
  E('peso-muerto-convencional', 'Peso muerto convencional', 'Pierna', 'Isquiotibiales', false),
  E('buenos-dias', 'Buenos días con barra', 'Pierna', 'Isquiotibiales', false),
  E('curl-nordico', 'Curl nórdico (peso corporal)', 'Pierna', 'Isquiotibiales', false),
  // ---------- PIERNA · Aductores ----------
  E('aductor-maquina', 'Máquina de aductores (sentado)', 'Pierna', 'Aductores', true),
  E('aductor-polea', 'Aducción en polea', 'Pierna', 'Aductores', true),
  E('aductor-sumo', 'Sentadilla sumo con mancuerna', 'Pierna', 'Aductores', false),
  E('aductor-banda', 'Aducción con banda elástica', 'Pierna', 'Aductores', false),
  E('aductor-balon', 'Aducción con balón (apretar)', 'Pierna', 'Aductores', false),
  E('aductor-acostado', 'Aducción acostado con pierna sobre cajón', 'Pierna', 'Aductores', false),
  // ---------- PIERNA · Abductores ----------
  E('abductor-maquina', 'Máquina de abductores (sentado)', 'Pierna', 'Abductores', true),
  E('abduccion-polea', 'Abducción en polea (de pie)', 'Pierna', 'Abductores', true),
  E('abduccion-maquina-pie', 'Abducción en máquina de pie', 'Pierna', 'Abductores', true),
  E('abduccion-banda-pie', 'Abducción con banda (de pie)', 'Pierna', 'Abductores', false),
  // ---------- PIERNA · Estabilizadores de rodilla ----------
  E('step-down', 'Descenso lateral (step-down)', 'Pierna', 'Estabilizadores de rodilla', false),
  E('sentadilla-bosu', 'Sentadilla en superficie inestable (bosu)', 'Pierna', 'Estabilizadores de rodilla', false),
  E('sentadilla-banda-rodillas', 'Sentadilla con banda en rodillas', 'Pierna', 'Estabilizadores de rodilla', false),
  E('caminata-lateral-banda', 'Caminata lateral con banda', 'Pierna', 'Estabilizadores de rodilla', false),
  E('sentadilla-pared', 'Sentadilla isométrica en pared', 'Pierna', 'Estabilizadores de rodilla', false),
  E('zancada-estatica', 'Zancada estática con pausa', 'Pierna', 'Estabilizadores de rodilla', false),
  // ---------- GLÚTEO ----------
  E('hip-thrust', 'Puente de glúteo / hip thrust', 'Glúteo', 'Glúteo mayor', true),
  E('hip-thrust-barra', 'Puente de glúteo con barra', 'Glúteo', 'Glúteo mayor', false),
  E('hip-thrust-maquina', 'Hip thrust en máquina', 'Glúteo', 'Glúteo mayor', true),
  E('hiperextension-cadera', 'Hiperextensión de cadera (45°)', 'Glúteo', 'Glúteo mayor', true),
  E('patada-polea', 'Patada de glúteo en polea', 'Glúteo', 'Glúteo mayor', true),
  E('patada-maquina', 'Patada de glúteo en máquina', 'Glúteo', 'Glúteo mayor', true),
  E('patada-cuadrupeda', 'Patada de glúteo cuadrúpeda (polea)', 'Glúteo', 'Glúteo mayor', true),
  E('peso-muerto-sumo', 'Peso muerto sumo', 'Glúteo', 'Glúteo mayor', false),
  E('puente-unilateral', 'Puente de glúteo unilateral (peso corporal)', 'Glúteo', 'Glúteo mayor', false),
  E('clam-shell', 'Concha (clam shell) con banda', 'Glúteo', 'Glúteo medio', false),
  E('abduccion-cuadrupeda-banda', 'Abducción cuadrúpeda con banda', 'Glúteo', 'Glúteo medio', false),
  E('abduccion-acostado', 'Abducción lateral acostado', 'Glúteo', 'Glúteo medio', false),
  E('sentadilla-banda-abduccion', 'Sentadilla con banda de abducción', 'Glúteo', 'Glúteo medio', false),
  E('abduccion-rotacion', 'Abducción con rotación interna (banda)', 'Glúteo', 'Glúteo menor', false),
  E('abduccion-banda-cadera', 'Abducción de cadera con banda (pie)', 'Glúteo', 'Glúteo menor', false),
  E('abduccion-polea-gluteo-menor', 'Abducción en polea (glúteo menor)', 'Glúteo', 'Glúteo menor', true),
  // ---------- PANTORRILLA ----------
  E('calf-raise', 'Elevación de pantorrilla (Bodytone)', 'Pantorrilla', 'Gastrocnemios', true),
  E('pantorrilla-de-pie', 'Elevación de pantorrilla de pie (máquina)', 'Pantorrilla', 'Gastrocnemios', true),
  E('pantorrilla-prensa', 'Elevación de pantorrilla en prensa', 'Pantorrilla', 'Gastrocnemios', true),
  E('pantorrilla-smith', 'Elevación de pantorrilla en Smith', 'Pantorrilla', 'Gastrocnemios', true),
  E('pantorrilla-burro', 'Elevación de pantorrilla en máquina de burro', 'Pantorrilla', 'Gastrocnemios', true),
  E('pantorrilla-dos-personas', 'Elevación de pantorrilla en máquina para dos', 'Pantorrilla', 'Gastrocnemios', true),
  E('pantorrilla-escalon', 'Elevación de pantorrilla en escalón (libre)', 'Pantorrilla', 'Gastrocnemios', false),
  E('pantorrilla-unipodal', 'Elevación de pantorrilla unipodal (mancuerna)', 'Pantorrilla', 'Gastrocnemios', false),
  E('pantorrilla-sentado', 'Elevación de pantorrilla sentado (máquina de costurera)', 'Pantorrilla', 'Sóleo', true),
  E('pantorrilla-sentado-mancuerna', 'Elevación de pantorrilla sentado con mancuerna', 'Pantorrilla', 'Sóleo', false),
  E('pantorrilla-sentado-barra', 'Elevación de pantorrilla sentado con barra', 'Pantorrilla', 'Sóleo', false),
  E('tibial-anterior', 'Elevación de puntas (tibial anterior)', 'Pantorrilla', 'Tibial', false),
  // ---------- PECHO ----------
  E('chest-press-st', 'Press de pecho Impact (Star Trac)', 'Pecho', null, true),
  E('chest-press-fm', 'Press de pecho Epic (Freemotion)', 'Pecho', null, true),
  E('chest-press-bt', 'Press de pecho (Bodytone)', 'Pecho', null, true),
  E('press-pecho-inclinado-maquina', 'Press de pecho inclinado (máquina)', 'Pecho', null, true),
  E('press-pecho-declinado-maquina', 'Press de pecho declinado (máquina)', 'Pecho', null, true),
  E('press-convergente', 'Press de pecho convergente', 'Pecho', null, true),
  E('pec-deck', 'Pec deck (aperturas en máquina)', 'Pecho', null, true),
  E('cruce-poleas-alto', 'Cruce de poleas (polea alta)', 'Pecho', null, true),
  E('cruce-poleas-bajo', 'Cruce de poleas (polea baja)', 'Pecho', null, true),
  E('cruce-poleas-medio', 'Cruce de poleas (polea media)', 'Pecho', null, true),
  E('press-banca-plana', 'Press de banca plana (barra)', 'Pecho', null, false),
  E('press-banca-inclinada', 'Press de banca inclinada (barra)', 'Pecho', null, false),
  E('press-banca-declinada', 'Press de banca declinada (barra)', 'Pecho', null, false),
  E('press-mancuernas-plano', 'Press de pecho con mancuernas (plano)', 'Pecho', null, false),
  E('press-mancuernas-inclinado', 'Press de pecho con mancuernas (inclinado)', 'Pecho', null, false),
  E('press-mancuernas-declinado', 'Press de pecho con mancuernas (declinado)', 'Pecho', null, false),
  E('press-smith-plano', 'Press de banca en Smith', 'Pecho', null, true),
  E('aperturas-plano', 'Aperturas con mancuernas (plano)', 'Pecho', null, false),
  E('aperturas-inclinado', 'Aperturas con mancuernas (inclinado)', 'Pecho', null, false),
  E('fondos-pecho', 'Fondos en paralelas (inclinado al frente)', 'Pecho', null, false),
  E('fondos-asistidos', 'Fondos asistidos (máquina)', 'Pecho', null, true),
  // ---------- ESPALDA ----------
  E('lat-pulldown', 'Jalón alto (Bodytone)', 'Espalda', 'Dorsal', true),
  E('jalon-agarre-estrecho', 'Jalón alto agarre estrecho', 'Espalda', 'Dorsal', true),
  E('jalon-agarre-neutro', 'Jalón alto agarre neutro', 'Espalda', 'Dorsal', true),
  E('jalon-supino', 'Jalón alto agarre supino', 'Espalda', 'Dorsal', true),
  E('jalon-cuerda', 'Jalón con cuerda (brazos rectos)', 'Espalda', 'Dorsal', true),
  E('jalon-unilateral', 'Jalón unilateral en polea', 'Espalda', 'Dorsal', true),
  E('dominadas-asistidas', 'Dominadas asistidas (máquina)', 'Espalda', 'Dorsal', true),
  E('seated-row', 'Remo sentado (Bodytone)', 'Espalda', 'Dorsal', true),
  E('remo-sentado-estrecho', 'Remo sentado agarre estrecho', 'Espalda', 'Dorsal', true),
  E('t-bar', 'Remo en T (Bodytone)', 'Espalda', 'Dorsal', true),
  E('cable-multi', 'Polea (Life Fitness multiestación)', 'Espalda', 'Dorsal', true),
  E('remo-maquina-pecho', 'Remo en máquina con apoyo de pecho', 'Espalda', 'Dorsal', true),
  E('remo-barra-inclinado', 'Remo con barra inclinado', 'Espalda', 'Dorsal', false),
  E('remo-mancuerna', 'Remo con mancuerna a una mano', 'Espalda', 'Dorsal', false),
  E('pullover-polea', 'Pullover en polea', 'Espalda', 'Dorsal', true),
  E('pullover-mancuerna', 'Pullover con mancuerna', 'Espalda', 'Dorsal', false),
  E('pullup', 'Dominadas (barra del half rack)', 'Espalda', 'Dorsal', false),
  E('encogimientos-barra', 'Encogimientos con barra (trapecio)', 'Espalda', 'Trapecio y romboides', false),
  E('encogimientos-mancuernas', 'Encogimientos con mancuernas', 'Espalda', 'Trapecio y romboides', false),
  E('encogimientos-smith', 'Encogimientos en Smith', 'Espalda', 'Trapecio y romboides', true),
  E('face-pull', 'Face pull en polea (cuerda)', 'Espalda', 'Trapecio y romboides', true),
  E('remo-alto', 'Remo al mentón (barra)', 'Espalda', 'Trapecio y romboides', false),
  // ---------- HOMBRO ----------
  E('shoulder-press-fm', 'Press de hombro (Freemotion)', 'Hombro', 'Deltoides anterior', true),
  E('shoulder-press-bt', 'Press de hombro (Bodytone)', 'Hombro', 'Deltoides anterior', true),
  E('press-hombro-maquina', 'Press de hombro en máquina', 'Hombro', 'Deltoides anterior', true),
  E('press-hombro-smith', 'Press de hombro en Smith', 'Hombro', 'Deltoides anterior', true),
  E('press-militar-barra', 'Press militar con barra', 'Hombro', 'Deltoides anterior', false),
  E('press-hombro-mancuernas', 'Press de hombro con mancuernas', 'Hombro', 'Deltoides anterior', false),
  E('elevacion-frontal-mancuerna', 'Elevación frontal con mancuerna', 'Hombro', 'Deltoides anterior', false),
  E('elevacion-frontal-polea', 'Elevación frontal en polea', 'Hombro', 'Deltoides anterior', true),
  E('elevacion-frontal-disco', 'Elevación frontal con disco', 'Hombro', 'Deltoides anterior', false),
  E('elevacion-lateral-maquina', 'Elevación lateral en máquina', 'Hombro', 'Deltoides medio', true),
  E('elevacion-lateral-polea', 'Elevación lateral en polea', 'Hombro', 'Deltoides medio', true),
  E('elevacion-lateral-mancuerna', 'Elevación lateral con mancuernas', 'Hombro', 'Deltoides medio', false),
  E('remo-al-menton-polea', 'Remo al mentón en polea', 'Hombro', 'Deltoides medio', true),
  E('deltoid-fly', 'Deltoid fly / pec deck inverso (Nautilus Impact)', 'Hombro', 'Deltoides posterior', true),
  E('pajaros-mancuerna', 'Pájaros con mancuernas', 'Hombro', 'Deltoides posterior', false),
  E('pajaros-polea', 'Pájaros en polea', 'Hombro', 'Deltoides posterior', true),
  // ---------- BRAZO · Bíceps ----------
  E('biceps-curl', 'Curl de bíceps (Bodytone)', 'Brazo', 'Bíceps', true),
  E('curl-polea-baja', 'Curl de bíceps en polea baja', 'Brazo', 'Bíceps', true),
  E('curl-polea-cuerda', 'Curl de bíceps en polea con cuerda', 'Brazo', 'Bíceps', true),
  E('curl-predicador-maquina', 'Curl predicador en máquina', 'Brazo', 'Bíceps', true),
  E('curl-predicador-barra', 'Curl predicador con barra Z', 'Brazo', 'Bíceps', false),
  E('curl-barra-z', 'Curl con barra Z', 'Brazo', 'Bíceps', false),
  E('curl-barra-recta', 'Curl con barra recta', 'Brazo', 'Bíceps', false),
  E('curl-mancuernas-alterno', 'Curl alterno con mancuernas', 'Brazo', 'Bíceps', false),
  E('curl-martillo', 'Curl martillo', 'Brazo', 'Bíceps', false),
  E('curl-concentrado', 'Curl concentrado', 'Brazo', 'Bíceps', false),
  E('curl-inclinado', 'Curl inclinado con mancuernas', 'Brazo', 'Bíceps', false),
  // ---------- BRAZO · Tríceps ----------
  E('triceps', 'Extensión de tríceps (polea)', 'Brazo', 'Tríceps', true),
  E('triceps-cuerda', 'Extensión de tríceps con cuerda', 'Brazo', 'Tríceps', true),
  E('triceps-sobre-cabeza', 'Extensión de tríceps sobre la cabeza (polea)', 'Brazo', 'Tríceps', true),
  E('triceps-maquina', 'Extensión de tríceps en máquina', 'Brazo', 'Tríceps', true),
  E('fondos-asistidos-triceps', 'Fondos asistidos (máquina) tríceps', 'Brazo', 'Tríceps', true),
  E('press-cerrado-barra', 'Press cerrado con barra', 'Brazo', 'Tríceps', false),
  E('press-frances', 'Press francés con barra Z', 'Brazo', 'Tríceps', false),
  E('triceps-mancuerna-sobre-cabeza', 'Extensión de tríceps con mancuerna sobre la cabeza', 'Brazo', 'Tríceps', false),
  E('patada-triceps', 'Patada de tríceps con mancuerna', 'Brazo', 'Tríceps', false),
  E('fondos-banco', 'Fondos en banco', 'Brazo', 'Tríceps', false),
  // ---------- BRAZO · Antebrazo ----------
  E('curl-muneca-barra', 'Curl de muñeca con barra', 'Brazo', 'Antebrazo', false),
  E('curl-muneca-inverso', 'Curl de muñeca inverso con barra', 'Brazo', 'Antebrazo', false),
  E('curl-muneca-mancuerna', 'Curl de muñeca con mancuerna', 'Brazo', 'Antebrazo', false),
  E('extension-muneca', 'Extensión de muñeca con mancuerna', 'Brazo', 'Antebrazo', false),
  E('pinza-disco', 'Pinza con disco (agarre)', 'Brazo', 'Antebrazo', false),
  E('paseo-granjero', 'Paseo del granjero (agarre)', 'Brazo', 'Antebrazo', false),
  // ---------- CORE ----------
  E('ab-crunch', 'Abdominales (Bodytone)', 'Core', 'Abdominales', true),
  E('crunch-polea-alta', 'Crunch en polea alta', 'Core', 'Abdominales', true),
  E('crunch-maquina', 'Crunch en máquina abdominal', 'Core', 'Abdominales', true),
  E('elevacion-piernas-colgado', 'Elevación de piernas colgado', 'Core', 'Abdominales', false),
  E('elevacion-rodillas-silla', 'Elevación de rodillas en silla romana', 'Core', 'Abdominales', true),
  E('rueda-abdominal', 'Rueda abdominal', 'Core', 'Abdominales', false),
  E('crunch-declinado', 'Crunch declinado', 'Core', 'Abdominales', false),
  E('plancha', 'Plancha frontal', 'Core', 'Abdominales', false),
  E('dead-bug', 'Dead bug', 'Core', 'Abdominales', false),
  E('giro-ruso', 'Giro ruso', 'Core', 'Oblicuos', false),
  E('crunch-oblicuo-polea', 'Crunch oblicuo en polea', 'Core', 'Oblicuos', true),
  E('giro-tronco-maquina', 'Giro de tronco en máquina', 'Core', 'Oblicuos', true),
  E('hacha-polea', 'Hacha en polea (wood chop)', 'Core', 'Oblicuos', true),
  E('inclinacion-lateral', 'Inclinación lateral con mancuerna', 'Core', 'Oblicuos', false),
  E('plancha-lateral', 'Plancha lateral', 'Core', 'Oblicuos', false),
  E('back-ext', 'Extensión lumbar (Bodytone)', 'Core', 'Lumbar', true),
  E('hiperextension-banco', 'Hiperextensión en banco 45°', 'Core', 'Lumbar', false),
  E('superman', 'Superman (peso corporal)', 'Core', 'Lumbar', false),
  // ---------- LIBRES ----------
  E('squat-rack', 'Sentadilla con barra (half rack)', 'Libres', null, false),
  E('smith-press', 'Press con Smith', 'Libres', null, true),
  E('paseo-carga', 'Paseo con carga (libre)', 'Libres', null, false),
  // ---------- CARDIO ----------
  E('cardio-generic', 'Cardio (cualquier máquina)', 'Cardio', null, false),
];

// Secciones desplegables: se derivan del catálogo, en el orden en que aparecen los ejercicios.
export const SECTIONS = (() => {
  const out = [];
  for (const e of EXERCISES) {
    const sub = e.subgroup || undefined;
    if (!out.some((s) => s.group === e.group && s.subgroup === sub)) out.push({ group: e.group, subgroup: sub });
  }
  return out;
})();

export function sectionLabel(s) {
  return s.subgroup ? `${s.group} · ${s.subgroup}` : s.group;
}

export function sectionMatches(exercise, s) {
  return exercise.group === s.group && (!s.subgroup || exercise.subgroup === s.subgroup);
}

export function exercisesByGroup(group) {
  return EXERCISES.filter((e) => e.group === group);
}

export function findExercise(id, customExercises = []) {
  return EXERCISES.find((e) => e.id === id) || customExercises.find((e) => e.id === id);
}
