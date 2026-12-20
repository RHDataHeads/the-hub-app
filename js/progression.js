// Progresión doble: primero repeticiones dentro del rango, luego peso.
// lastSets: [{ weight, reps }] de la última sesión del ejercicio.
// rule: { repMin, repMax, increment } (increment en kg).
export function nextTarget(lastSets, rule) {
  if (!lastSets || lastSets.length === 0) {
    return { weight: null, reps: rule.repMin };
  }
  const weight = Math.max(...lastSets.map((s) => s.weight));
  const topReached = lastSets.every((s) => s.reps >= rule.repMax);
  if (topReached) {
    return { weight: round(weight + rule.increment), reps: rule.repMin };
  }
  const bestReps = Math.max(...lastSets.map((s) => s.reps));
  return { weight, reps: Math.min(bestReps + 1, rule.repMax) };
}

function round(n) {
  return Math.round(n * 10) / 10;
}
