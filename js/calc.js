// Funciones puras de cálculo. Sin DOM, probadas con node --test.

export function oneRmEpley(weight, reps) {
  if (reps <= 1) return weight;
  return weight * (1 + reps / 30);
}

export function oneRmBrzycki(weight, reps) {
  if (reps <= 1) return weight;
  if (reps >= 37) return NaN;
  return weight * (36 / (37 - reps));
}

// Promedio de Epley y Brzycki; marca precisión baja con más de 10 reps.
export function oneRm(weight, reps) {
  const e = oneRmEpley(weight, reps);
  const b = oneRmBrzycki(weight, reps);
  const value = Number.isFinite(b) ? (e + b) / 2 : e;
  return { value: Math.round(value * 10) / 10, lowAccuracy: reps > 10 };
}

// Mifflin-St Jeor
export function bmr({ sex, weightKg, heightCm, age }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'M' ? base + 5 : base - 161;
}

export function tdee(bmrValue, activityFactor) {
  return bmrValue * activityFactor;
}

// deficit en fracción (0.2 = 20 %)
export function calorieTarget(tdeeValue, deficit) {
  return Math.round(tdeeValue * (1 - deficit));
}

// Tanaka: 208 - 0.7 × edad
export function hrMax(age) {
  return 208 - 0.7 * age;
}

// Karvonen (FC de reserva) al 60–70 % para zona FATmax aproximada
export function fatMaxZone({ hrRest, hrMax: max }) {
  const reserve = max - hrRest;
  return {
    low: Math.round(hrRest + 0.6 * reserve),
    high: Math.round(hrRest + 0.7 * reserve),
  };
}

export function formatMmSs(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
}
