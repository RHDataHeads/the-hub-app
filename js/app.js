import { GROUPS, EXERCISES, exercisesByGroup, findExercise } from './catalog.js';
import { PRESETS, DEFAULT_PRESET, buildPlan } from './methodology.js';
import { nextTarget } from './progression.js';
import { oneRm, bmr, tdee, calorieTarget, hrMax, fatMaxZone, formatMmSs } from './calc.js';
import { load, save, exportJson, importJson, emptyData } from './store.js';

const view = document.getElementById('view');
let data = load();
let currentTab = 'train';
let draft = JSON.parse(localStorage.getItem('thehub.draft') || 'null');
let catalogGroup = 'Pierna';
let toastMsg = '';

// ---------- utilidades ----------
const today = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => (v === '' || v === null || v === undefined ? NaN : Number(v));
const allExercises = () => [...EXERCISES, ...data.customExercises];
const exName = (id) => findExercise(id, data.customExercises)?.name || id;

function persist() { save(data); }
function saveDraft() {
  if (draft) localStorage.setItem('thehub.draft', JSON.stringify(draft));
  else localStorage.removeItem('thehub.draft');
}
function toast(msg) { toastMsg = msg; render(); setTimeout(() => { toastMsg = ''; render(); }, 2500); }

function defaultExerciseFor(group) {
  const found = allExercises().find((e) => e.group === group);
  return found ? found.id : 'cardio-generic';
}

function ensurePlan() {
  if (!data.plan) {
    data.plan = buildPlan(data.settings.preset, defaultExerciseFor);
    persist();
  }
  return data.plan;
}

function lastSetsFor(exerciseId) {
  for (let i = data.sessions.length - 1; i >= 0; i--) {
    const item = data.sessions[i].items.find((it) => it.exerciseId === exerciseId);
    if (item && item.sets.length) return item.sets;
  }
  return [];
}

function isDeloadWeek() {
  const start = data.settings.startDate;
  const weeks = data.settings.deloadWeeks;
  if (!start || !weeks) return false;
  const days = (Date.now() - new Date(start).getTime()) / 86400000;
  return Math.floor(days / 7) % weeks === weeks - 1;
}

// ---------- temporizador ----------
const timerEl = document.getElementById('timer');
const timerLabel = document.getElementById('timer-label');
const timerCount = document.getElementById('timer-count');
let timerInterval = null;
let audioCtx = null;

function startTimer(seconds, label) {
  const endAt = Date.now() + seconds * 1000;
  localStorage.setItem('thehub.timer', JSON.stringify({ endAt, label }));
  runTimer();
}
function runTimer() {
  clearInterval(timerInterval);
  const t = JSON.parse(localStorage.getItem('thehub.timer') || 'null');
  if (!t) { timerEl.classList.add('hidden'); return; }
  timerEl.classList.remove('hidden');
  timerLabel.textContent = t.label;
  const tick = () => {
    const left = (t.endAt - Date.now()) / 1000;
    if (left <= 0) {
      clearInterval(timerInterval);
      timerCount.textContent = '0:00';
      timerLabel.textContent = '¡Listo!';
      chime();
      localStorage.removeItem('thehub.timer');
      setTimeout(() => timerEl.classList.add('hidden'), 4000);
      return;
    }
    timerCount.textContent = formatMmSs(left);
  };
  tick();
  timerInterval = setInterval(tick, 250);
}
function stopTimer() {
  clearInterval(timerInterval);
  localStorage.removeItem('thehub.timer');
  timerEl.classList.add('hidden');
}
document.getElementById('timer-stop').addEventListener('click', stopTimer);

// Campanada sintetizada (Web Audio): tres parciales con caída lenta.
function chime() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    [1318.5, 1975.5, 2637].forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.35 / (i + 1), now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 2.3);
    });
  } catch { /* audio no disponible */ }
  navigator.vibrate?.([300, 150, 300]);
}

// ---------- entrenar ----------
function ensureDraft(dayIndex) {
  const plan = ensurePlan();
  if (draft && draft.dayIndex === dayIndex) return draft;
  const deload = isDeloadWeek();
  draft = {
    dayIndex,
    date: today(),
    items: plan[dayIndex].items.map((item) => {
      const sug = nextTarget(lastSetsFor(item.exerciseId), item);
      const weight = sug.weight === null ? '' : deload ? Math.round(sug.weight * 0.6 * 2) / 2 : sug.weight;
      return {
        exerciseId: item.exerciseId,
        rest: item.rest,
        suggestion: { weight, reps: sug.reps },
        sets: Array.from({ length: item.sets }, () => ({ weight, reps: sug.reps, done: false })),
      };
    }),
  };
  saveDraft();
  return draft;
}

function renderTrain() {
  const plan = ensurePlan();
  const dayIndex = draft ? draft.dayIndex : data.sessions.length % plan.length;
  const d = ensureDraft(dayIndex);
  const deload = isDeloadWeek();
  const dayChips = plan.map((p, i) =>
    `<button class="chip ${i === dayIndex ? 'active' : ''}" data-action="pick-day" data-day="${i}" type="button">${esc(p.name)}</button>`).join('');

  const items = d.items.map((it, ei) => `
    <div class="card">
      <strong>${esc(exName(it.exerciseId))}</strong>
      <div class="muted">Sugerido: ${it.suggestion.weight === '' ? 'primera vez, define tu peso' : `${it.suggestion.weight} kg`} × ${it.suggestion.reps} reps${deload ? ' · semana de descarga (60 %)' : ''}</div>
      ${it.sets.map((s, si) => `
        <div class="set-row ${s.done ? 'done' : ''}">
          <span class="idx">${si + 1}</span>
          <input inputmode="decimal" data-field="weight" data-ex="${ei}" data-set="${si}" value="${esc(s.weight)}" placeholder="kg" aria-label="Peso serie ${si + 1}" />
          <input inputmode="numeric" data-field="reps" data-ex="${ei}" data-set="${si}" value="${esc(s.reps)}" placeholder="reps" aria-label="Repeticiones serie ${si + 1}" />
          <button class="small ${s.done ? 'secondary' : ''}" data-action="toggle-set" data-ex="${ei}" data-set="${si}" type="button">${s.done ? '↺' : '✓'}</button>
        </div>`).join('')}
      <button class="ghost small" data-action="rest" data-ex="${ei}" type="button">⏱ Descanso ${formatMmSs(it.rest)}</button>
    </div>`).join('');

  view.innerHTML = `
    ${toastMsg ? `<div class="warn">${esc(toastMsg)}</div>` : ''}
    ${!data.profile ? '<div class="warn">Completa tu perfil en Ajustes para calcular zonas y objetivos.</div>' : ''}
    <div class="chips">${dayChips}</div>
    <h2>${esc(plan[dayIndex].name)}</h2>
    ${items}
    <div class="row2">
      <button class="secondary" data-action="discard" type="button">Descartar</button>
      <button data-action="finish" type="button">Terminar sesión</button>
    </div>
    <p class="muted">Tu progreso se guarda en este teléfono. Respáldalo en Ajustes.</p>`;
}

function setField(ei, si, field, value) {
  if (!draft) return;
  draft.items[ei].sets[si][field] = value;
  saveDraft();
}

function toggleSet(ei, si) {
  const set = draft.items[ei].sets[si];
  if (!set.done) {
    const weight = num(set.weight);
    const reps = num(set.reps);
    if (Number.isNaN(weight) || weight < 0) return toast('Escribe el peso de la serie.');
    if (!Number.isInteger(reps) || reps <= 0) return toast('Escribe las repeticiones de la serie.');
    set.done = true;
    saveDraft();
    startTimer(draft.items[ei].rest, `Descanso · ${exName(draft.items[ei].exerciseId)}`);
  } else {
    set.done = false;
    saveDraft();
  }
  render();
}

function finishSession() {
  if (!draft) return;
  const items = draft.items
    .map((it) => ({
      exerciseId: it.exerciseId,
      sets: it.sets.filter((s) => s.done).map((s) => ({ weight: num(s.weight), reps: num(s.reps) })),
    }))
    .filter((it) => it.sets.length);
  if (!items.length) return toast('Marca al menos una serie antes de terminar.');
  if (!data.settings.startDate) data.settings.startDate = today();
  data.sessions.push({ id: uid(), date: today(), dayIndex: draft.dayIndex, items });
  draft = null;
  saveDraft();
  persist();
  toast('Sesión guardada.');
}

// ---------- cardio ----------
function renderCardio() {
  const p = data.profile;
  const max = p?.hrMax || (p?.age ? hrMax(p.age) : null);
  const zone = p?.hrRest && max ? fatMaxZone({ hrRest: p.hrRest, hrMax: max }) : null;
  const history = data.cardio.slice(-10).reverse().map((c) =>
    `<tr><td>${esc(c.date)}</td><td>${esc(c.minutes)} min</td><td>${esc(c.avgHr)} lpm</td><td>${c.inZone ? 'En zona' : 'Fuera'}</td></tr>`).join('');
  view.innerHTML = `
    ${toastMsg ? `<div class="warn">${esc(toastMsg)}</div>` : ''}
    <div class="card">
      <h2 style="margin-top:0">Zona FATmax</h2>
      ${zone
        ? `<div class="big">${zone.low}–${zone.high} lpm</div><p class="muted">Zona aproximada (Karvonen, 60–70 % de la FC de reserva). Es una estimación.</p>${p.labFatMax ? `<p>Referencia de laboratorio: <strong>${esc(p.labFatMax)} lpm</strong></p>` : ''}`
        : '<div class="warn">Necesitas tu FC en reposo y tu edad o FC máxima en Ajustes.</div>'}
    </div>
    <div class="card">
      <label>Duración (min)</label>
      <input id="cardio-min" inputmode="numeric" />
      <label>FC promedio (lpm)</label>
      <input id="cardio-hr" inputmode="numeric" />
      <div class="row2" style="margin-top:12px">
        <button data-action="save-cardio" type="button" ${zone ? '' : 'disabled'}>Guardar sesión</button>
      </div>
    </div>
    <h2>Historial reciente</h2>
    <div class="card"><table><tr><th>Fecha</th><th>Duración</th><th>FC</th><th>Zona</th></tr>${history || '<tr><td colspan="4" class="muted">Sin sesiones aún</td></tr>'}</table></div>`;
}

function saveCardio() {
  const minutes = num(document.getElementById('cardio-min').value);
  const avgHr = num(document.getElementById('cardio-hr').value);
  if (!(minutes > 0)) return toast('Escribe la duración en minutos.');
  if (!(avgHr > 0)) return toast('Escribe la FC promedio.');
  const p = data.profile;
  const max = p.hrMax || hrMax(p.age);
  const z = fatMaxZone({ hrRest: p.hrRest, hrMax: max });
  data.cardio.push({ id: uid(), date: today(), minutes, avgHr, inZone: avgHr >= z.low && avgHr <= z.high });
  persist();
  toast('Sesión de cardio guardada.');
}

// ---------- catálogo ----------
function renderCatalog() {
  const list = [...exercisesByGroup(catalogGroup), ...data.customExercises.filter((e) => e.group === catalogGroup)];
  const chips = GROUPS.map((g) =>
    `<button class="chip ${g === catalogGroup ? 'active' : ''}" data-action="pick-group" data-group="${esc(g)}" type="button">${esc(g)}</button>`).join('');
  view.innerHTML = `
    <div class="chips">${chips}</div>
    <h2>${esc(catalogGroup)}</h2>
    ${list.map((e) => `
      <div class="card">
        <strong>${esc(e.name)}</strong>
        <div class="muted">${e.subgroup ? esc(e.subgroup) + ' · ' : ''}${e.machine ? 'Máquina' : 'Libre / cardio'}${e.confirm ? ' · por confirmar' : ''}${e.id.startsWith('c-') ? ' · personalizado' : ''}</div>
      </div>`).join('') || '<p class="muted">Sin ejercicios en este grupo.</p>'}
    <h2>Agregar ejercicio o subgrupo</h2>
    <div class="card">
      <label>Nombre</label>
      <input id="new-name" placeholder="Ej. Curl martillo" />
      <label>Grupo</label>
      <select id="new-group">${GROUPS.map((g) => `<option ${g === catalogGroup ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>
      <label>Subgrupo (opcional, ej. Antebrazo)</label>
      <input id="new-sub" placeholder="Antebrazo" />
      <label><input id="new-machine" type="checkbox" style="width:auto;min-height:0" /> Es una máquina del gimnasio</label>
      <div style="margin-top:12px"><button data-action="add-exercise" type="button">Agregar</button></div>
    </div>`;
}

function addExercise() {
  const name = document.getElementById('new-name').value.trim();
  if (!name) return toast('Escribe un nombre.');
  data.customExercises.push({
    id: 'c-' + uid(),
    name,
    group: document.getElementById('new-group').value,
    subgroup: document.getElementById('new-sub').value.trim() || undefined,
    machine: document.getElementById('new-machine').checked,
  });
  persist();
  toast('Ejercicio agregado.');
}

// ---------- progreso ----------
function renderProgress() {
  const best = {};
  for (const s of data.sessions) {
    for (const it of s.items) {
      for (const set of it.sets) {
        const r = oneRm(set.weight, set.reps);
        if (!best[it.exerciseId] || r.value > best[it.exerciseId].value) best[it.exerciseId] = { ...r, weight: set.weight, reps: set.reps };
      }
    }
  }
  const rows = Object.entries(best).map(([id, b]) =>
    `<tr><td>${esc(exName(id))}</td><td>${b.weight} × ${b.reps}</td><td>${b.value} kg${b.lowAccuracy ? ' <span class="muted">(baja precisión)</span>' : ''}</td></tr>`).join('');
  const recent = data.sessions.slice(-6).reverse().map((s) => `
    <div class="card"><strong>${esc(s.date)}</strong>
      ${s.items.map((it) => `<div class="muted">${esc(exName(it.exerciseId))}: ${it.sets.map((x) => `${x.weight}×${x.reps}`).join(', ')}</div>`).join('')}
    </div>`).join('');
  view.innerHTML = `
    <h2 style="margin-top:0">Mejor 1RM estimado</h2>
    <div class="card"><table><tr><th>Ejercicio</th><th>Mejor serie</th><th>1RM</th></tr>${rows || '<tr><td colspan="3" class="muted">Registra series para ver tu progreso.</td></tr>'}</table></div>
    <h2>Últimas sesiones</h2>
    ${recent || '<p class="muted">Sin sesiones aún.</p>'}`;
}

// ---------- calcular ----------
function renderCalc() {
  const p = data.profile;
  let energy = '<p class="muted">Completa tu perfil en Ajustes para ver el objetivo calórico.</p>';
  if (p && p.age && p.weightKg && p.heightCm && p.sex) {
    const base = bmr(p);
    const maint = tdee(base, data.settings.activity);
    const target = calorieTarget(maint, data.settings.deficit);
    energy = `
      <p>TMB (Mifflin-St Jeor): <strong>${Math.round(base)} kcal</strong></p>
      <p>Gasto diario estimado: <strong>${Math.round(maint)} kcal</strong></p>
      <p>Objetivo con déficit del ${Math.round(data.settings.deficit * 100)} %: <strong class="big">${target} kcal</strong></p>
      <p class="muted">Proteína sugerida durante déficit: ${Math.round(p.weightKg * 1.8)}–${Math.round(p.weightKg * 2.2)} g/día (1.8–2.2 g/kg). Son estimaciones; ajústalas con tu progreso de peso.</p>`;
  }
  view.innerHTML = `
    <div class="card">
      <h2 style="margin-top:0">1RM</h2>
      <p class="muted">Estima el peso máximo de una repetición a partir de una serie submáxima. Promedia Epley (peso × (1 + reps/30)) y Brzycki (peso × 36/(37 − reps)). Con más de 10 repeticiones la estimación pierde precisión.</p>
      <div class="row2"><div><label>Peso (kg)</label><input id="rm-w" inputmode="decimal" /></div><div><label>Repeticiones</label><input id="rm-r" inputmode="numeric" /></div></div>
      <div style="margin-top:12px"><button data-action="calc-1rm" type="button">Calcular</button></div>
      <div id="rm-out" class="big" style="margin-top:12px"></div>
    </div>
    <div class="card"><h2 style="margin-top:0">Objetivo calórico</h2>${energy}</div>
    <div class="card">
      <h2 style="margin-top:0">FATmax (cardio)</h2>
      <p class="muted">Si tienes un valor de laboratorio (calorimetría indirecta), captúralo aquí para usarlo como referencia en vez de la estimación.</p>
      <label>FATmax de laboratorio (lpm, opcional)</label>
      <input id="lab-fatmax" inputmode="numeric" value="${esc(data.profile?.labFatMax ?? '')}" />
      <div style="margin-top:12px"><button data-action="save-lab" type="button">Guardar valor</button></div>
    </div>`;
}

function calc1rm() {
  const w = num(document.getElementById('rm-w').value);
  const r = num(document.getElementById('rm-r').value);
  const out = document.getElementById('rm-out');
  if (!(w > 0) || !(r > 0)) { out.textContent = 'Escribe peso y repeticiones.'; return; }
  const res = oneRm(w, r);
  out.innerHTML = `${res.value} kg${res.lowAccuracy ? '<div class="warn">Con más de 10 repeticiones la estimación es menos precisa.</div>' : ''}`;
}

// ---------- ajustes ----------
function renderSettings() {
  const p = data.profile || {};
  const s = data.settings;
  const presetOptions = Object.entries(PRESETS).map(([k, v]) => `<option value="${k}" ${k === s.preset ? 'selected' : ''}>${v.label}</option>`).join('');
  const planHtml = ensurePlan().map((day, di) => `
    <h2>${esc(day.name)}</h2>
    ${day.items.map((it, ii) => `
      <div class="card">
        <label>Grupo: ${esc(findExercise(it.exerciseId, data.customExercises)?.group || '')}</label>
        <select data-plan="exercise" data-day="${di}" data-item="${ii}">
          ${allExercises().map((e) => `<option value="${e.id}" ${e.id === it.exerciseId ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}
        </select>
        <div class="row" style="grid-template-columns:1fr 1fr 1fr 1fr">
          <div><label>Series</label><input data-plan="sets" data-day="${di}" data-item="${ii}" value="${it.sets}" inputmode="numeric" /></div>
          <div><label>Reps mín</label><input data-plan="repMin" data-day="${di}" data-item="${ii}" value="${it.repMin}" inputmode="numeric" /></div>
          <div><label>Reps máx</label><input data-plan="repMax" data-day="${di}" data-item="${ii}" value="${it.repMax}" inputmode="numeric" /></div>
          <div><label>Descanso (s)</label><input data-plan="rest" data-day="${di}" data-item="${ii}" value="${it.rest}" inputmode="numeric" /></div>
        </div>
        <label>Incremento de peso (kg)</label>
        <input data-plan="increment" data-day="${di}" data-item="${ii}" value="${it.increment}" inputmode="decimal" />
      </div>`).join('')}`).join('');

  view.innerHTML = `
    ${toastMsg ? `<div class="warn">${esc(toastMsg)}</div>` : ''}
    <h2 style="margin-top:0">Perfil</h2>
    <div class="card">
      <div class="row2">
        <div><label>Sexo</label><select id="p-sex"><option value="M" ${p.sex === 'M' ? 'selected' : ''}>Hombre</option><option value="F" ${p.sex === 'F' ? 'selected' : ''}>Mujer</option></select></div>
        <div><label>Edad</label><input id="p-age" inputmode="numeric" value="${esc(p.age ?? '')}" /></div>
        <div><label>Altura (cm)</label><input id="p-height" inputmode="numeric" value="${esc(p.heightCm ?? '')}" /></div>
        <div><label>Peso (kg)</label><input id="p-weight" inputmode="decimal" value="${esc(p.weightKg ?? '')}" /></div>
        <div><label>FC reposo (lpm)</label><input id="p-rest" inputmode="numeric" value="${esc(p.hrRest ?? '')}" /></div>
        <div><label>FC máx medida (opcional)</label><input id="p-max" inputmode="numeric" value="${esc(p.hrMax ?? '')}" /></div>
      </div>
      <div style="margin-top:12px"><button data-action="save-profile" type="button">Guardar perfil</button></div>
    </div>

    <h2>Metodología</h2>
    <div class="card">
      <label>Preset inicial</label>
      <select id="s-preset">${presetOptions}</select>
      <div class="row2">
        <div><label>Semanas por descarga</label><input id="s-deload" inputmode="numeric" value="${s.deloadWeeks}" /></div>
        <div><label>Déficit (%)</label><input id="s-deficit" inputmode="numeric" value="${Math.round(s.deficit * 100)}" /></div>
      </div>
      <label>Actividad diaria</label>
      <select id="s-activity">
        ${[[1.2, 'Sedentario'], [1.375, 'Ligera (1–3 días/sem)'], [1.55, 'Moderada (3–5 días)'], [1.725, 'Alta (6–7 días)']].map(([v, t]) => `<option value="${v}" ${v === s.activity ? 'selected' : ''}>${t}</option>`).join('')}
      </select>
      <div class="row2" style="margin-top:12px">
        <button data-action="save-settings" type="button">Guardar</button>
        <button class="secondary" data-action="reset-plan" type="button">Regenerar plan con preset</button>
      </div>
    </div>

    <h2>Editar plan</h2>
    ${planHtml}
    <div class="card"><button data-action="save-plan" type="button">Guardar plan</button></div>

    <h2>Música</h2>
    <div class="card">
      <a href="https://open.spotify.com/" target="_blank" rel="noopener"><button type="button">Abrir Spotify</button></a>
      <p class="muted">Control de reproducción desde la app requiere Spotify Premium y un Client ID de Spotify Developer (pendiente).</p>
    </div>

    <h2>Respaldo</h2>
    <div class="card">
      <div class="row2">
        <button data-action="export" type="button">Exportar JSON</button>
        <label class="ghost small" style="display:flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:12px;cursor:pointer;color:var(--ink)">
          Importar<input id="import-file" type="file" accept="application/json" style="display:none" />
        </label>
      </div>
      <p class="muted">Guarda el JSON en OneDrive. Importar reemplaza tus datos actuales después de confirmar.</p>
      <div style="margin-top:12px"><button class="danger" data-action="reset-all" type="button">Borrar todos los datos</button></div>
    </div>`;
}

function saveProfile() {
  const p = {
    sex: document.getElementById('p-sex').value,
    age: num(document.getElementById('p-age').value),
    heightCm: num(document.getElementById('p-height').value),
    weightKg: num(document.getElementById('p-weight').value),
    hrRest: num(document.getElementById('p-rest').value),
    hrMax: num(document.getElementById('p-max').value) || undefined,
  };
  if (!(p.age > 0) || !(p.weightKg > 0) || !(p.heightCm > 0)) return toast('Edad, altura y peso son obligatorios.');
  data.profile = { ...(data.profile || {}), ...p };
  persist();
  toast('Perfil guardado.');
}

function saveSettings() {
  data.settings.preset = document.getElementById('s-preset').value;
  data.settings.deloadWeeks = num(document.getElementById('s-deload').value) || 0;
  const def = num(document.getElementById('s-deficit').value);
  if (def >= 0 && def <= 40) data.settings.deficit = def / 100;
  data.settings.activity = Number(document.getElementById('s-activity').value);
  persist();
  toast('Ajustes guardados.');
}

function savePlan() {
  document.querySelectorAll('[data-plan]').forEach((el) => {
    const day = data.plan[el.dataset.day];
    const item = day.items[el.dataset.item];
    const key = el.dataset.plan;
    if (key === 'exercise') item.exerciseId = el.value;
    else item[key] = num(el.value);
  });
  draft = null;
  saveDraft();
  persist();
  toast('Plan guardado.');
}

function exportData() {
  const blob = new Blob([exportJson(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `thehub-respaldo-${today()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

async function importFile(file) {
  try {
    const text = await file.text();
    const next = importJson(text);
    if (!confirm('¿Reemplazar tus datos actuales con este respaldo?')) return;
    data = next;
    draft = null;
    saveDraft();
    persist();
    toast('Respaldo importado.');
  } catch (err) {
    toast(err.message);
  }
}

// ---------- navegación y eventos ----------
function render() {
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === currentTab));
  const map = { train: renderTrain, cardio: renderCardio, catalog: renderCatalog, progress: renderProgress, calc: renderCalc, settings: renderSettings };
  map[currentTab]();
}

document.querySelector('.tabs').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-tab]');
  if (!btn) return;
  currentTab = btn.dataset.tab;
  render();
  window.scrollTo(0, 0);
});

view.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  if (a === 'pick-day') { draft = null; saveDraft(); ensureDraft(Number(el.dataset.day)); render(); }
  else if (a === 'toggle-set') toggleSet(Number(el.dataset.ex), Number(el.dataset.set));
  else if (a === 'rest') startTimer(draft.items[Number(el.dataset.ex)].rest, `Descanso · ${exName(draft.items[Number(el.dataset.ex)].exerciseId)}`);
  else if (a === 'discard') { draft = null; saveDraft(); toast('Sesión descartada.'); }
  else if (a === 'finish') { finishSession(); render(); }
  else if (a === 'save-cardio') saveCardio();
  else if (a === 'pick-group') { catalogGroup = el.dataset.group; render(); }
  else if (a === 'add-exercise') { addExercise(); render(); }
  else if (a === 'calc-1rm') calc1rm();
  else if (a === 'save-lab') {
    const v = num(document.getElementById('lab-fatmax').value);
    if (!(v > 0)) return toast('Escribe un valor válido.');
    data.profile = { ...(data.profile || {}), labFatMax: v };
    persist();
    toast('Valor de laboratorio guardado.');
  }
  else if (a === 'save-profile') saveProfile();
  else if (a === 'save-settings') saveSettings();
  else if (a === 'save-plan') savePlan();
  else if (a === 'reset-plan') { data.plan = buildPlan(document.getElementById('s-preset').value, defaultExerciseFor); draft = null; saveDraft(); persist(); toast('Plan regenerado.'); }
  else if (a === 'export') exportData();
  else if (a === 'reset-all') {
    if (confirm('Se borrarán todos tus datos en este teléfono. ¿Continuar?')) {
      data = emptyData(); draft = null; saveDraft(); persist(); stopTimer(); toast('Datos borrados.');
    }
  }
  if (a === 'pick-day' || a === 'toggle-set' || a === 'rest') render();
});

view.addEventListener('input', (e) => {
  const f = e.target.dataset.field;
  if (f) setField(Number(e.target.dataset.ex), Number(e.target.dataset.set), f, e.target.value);
});

view.addEventListener('change', (e) => {
  if (e.target.id === 'import-file' && e.target.files[0]) importFile(e.target.files[0]);
});

// Restaura el temporizador si la app se cerró con uno activo.
runTimer();
render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
