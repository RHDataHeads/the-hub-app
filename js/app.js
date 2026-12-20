import { GROUPS, EXERCISES, SECTIONS, sectionLabel, sectionMatches, exercisesByGroup, findExercise } from './catalog.js';
import { PRESETS, TEMPLATE_DAYS, TEMPLATE_VERSION, DEFAULT_WEEK, WEEKDAYS, buildPlan, weekdayIndex, mondayOf } from './methodology.js';
import { APP_VERSION } from './version.js';
import { nextTarget } from './progression.js';
import { oneRm, bmr, tdee, calorieTarget, hrMax, fatMaxZone, formatMmSs } from './calc.js';
import { load, save, exportJson, importJson, emptyData } from './store.js';

const view = document.getElementById('view');
let data = load();
let tab = 'today';          // today | week | progress | more
let moreSection = null;     // null | catalog | cardio | calc | settings
let catalogGroup = 'Pierna';
let toastMsg = '';
let draft = JSON.parse(localStorage.getItem('thehub.draft') || 'null');
let planKey = null;          // fecha que se planea desde Semana (null = hoy)
let weekOffset = 0;          // 0 = semana actual, -1 = pasada, +1 = siguiente
let addOpen = false;         // panel "+ Más ejercicios" en Hoy
const openSections = new Set(); // secciones desplegadas en el panel

// ---------- utilidades ----------
const dateStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => (v === '' || v === null || v === undefined ? NaN : Number(v));
const allExercises = () => [...EXERCISES, ...data.customExercises];
const exName = (id) => findExercise(id, data.customExercises)?.name || id;
const fmtLong = (d) => d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = (d) => d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
const daysSince = (iso) => (iso ? Math.floor((Date.now() - new Date(iso + 'T00:00:00').getTime()) / 86400000) : Infinity);

function persist() { save(data); }
function saveDraft() {
  if (draft) localStorage.setItem('thehub.draft', JSON.stringify(draft));
  else localStorage.removeItem('thehub.draft');
}
function toast(msg) {
  toastMsg = msg;
  render();
  setTimeout(() => { toastMsg = ''; render(); }, 2500);
}

// slot = { group, subgroup? } de la plantilla; devuelve el primer ejercicio que coincide.
function defaultExerciseFor(slot) {
  const found = allExercises().find((e) => e.group === slot.group && (!slot.subgroup || e.subgroup === slot.subgroup));
  return found ? found.id : 'cardio-generic';
}

// Si la plantilla cambió (o no hay plan), regenera el plan y la semana por defecto.
function ensurePlan() {
  if (!data.plan || data.settings.templateVersion !== TEMPLATE_VERSION) {
    data.plan = buildPlan(data.settings.preset, defaultExerciseFor);
    data.settings.weekSchedule = [...DEFAULT_WEEK];
    data.settings.templateVersion = TEMPLATE_VERSION;
    data.overrides = {};
    draft = null;
    saveDraft();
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

// Lunes de la semana mostrada (weekOffset semanas desde la actual).
function shownMonday() {
  const mon = mondayOf(new Date());
  mon.setDate(mon.getDate() + 7 * weekOffset);
  return mon;
}

// Sesiones guardadas dentro de la semana mostrada (lunes a domingo).
function sessionsThisWeek() {
  const mon = shownMonday();
  const sun = new Date(mon); sun.setDate(sun.getDate() + 7);
  return data.sessions.filter((s) => {
    const d = new Date(s.date + 'T00:00:00');
    return d >= mon && d < sun;
  });
}

// ---------- temporizador ----------
const timerEl = document.getElementById('timer');
const timerLabel = document.getElementById('timer-label');
const timerCount = document.getElementById('timer-count');
let timerInterval = null;
let audioCtx = null;

function startTimer(seconds, label) {
  localStorage.setItem('thehub.timer', JSON.stringify({ endAt: Date.now() + seconds * 1000, label }));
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

// ---------- hoy (entrenamiento) ----------
// Fecha YYYY-MM-DD → Date local.
const dateFromKey = (k) => new Date(k + 'T00:00:00');
// Fecha que se está viendo o planeando: la del planeador, o hoy.
const activeKey = () => planKey || dateStr();

// Rutina de una fecha: la personalizada si existe; si no, la plantilla de su día de la semana.
function workoutFor(key) {
  const ov = data.overrides[key];
  if (ov) return { dayIndex: ov.dayIndex, items: ov.items, custom: true };
  const idx = data.settings.weekSchedule[weekdayIndex(dateFromKey(key))];
  if (idx === null || idx === undefined) return { dayIndex: null, items: [], custom: false };
  return { dayIndex: idx, items: ensurePlan()[idx].items, custom: false };
}

// Items editables de una fecha. Si no tiene rutina propia, crea una copia de la plantilla.
// Devuelve null en días de descanso.
function editableItems(key) {
  if (!data.overrides[key]) {
    const w = workoutFor(key);
    if (w.dayIndex === null) return null;
    data.overrides[key] = { dayIndex: w.dayIndex, items: w.items.map((it) => ({ ...it })) };
  }
  return data.overrides[key].items;
}

// Convierte un día de descanso en un día de entrenamiento elegido.
function startDay(key, dayIndex) {
  const plan = ensurePlan();
  data.overrides[key] = { dayIndex, items: plan[dayIndex].items.map((it) => ({ ...it })) };
  if (draft && draft.date === key) draft = null;
  saveDraft();
  persist();
  toast(`${plan[dayIndex].name} agregado.`);
}

function draftItemFor(item, deload) {
  const sug = nextTarget(lastSetsFor(item.exerciseId), item);
  const weight = sug.weight === null ? '' : deload ? Math.round(sug.weight * 0.6 * 2) / 2 : sug.weight;
  return {
    exerciseId: item.exerciseId,
    group: item.group,
    rest: item.rest,
    suggestion: { weight, reps: sug.reps },
    sets: Array.from({ length: item.sets }, () => ({ weight, reps: sug.reps, done: false })),
  };
}

function ensureDraft() {
  const key = dateStr();
  const w = workoutFor(key);
  if (draft && draft.date === key && draft.dayIndex === w.dayIndex) return draft;
  const deload = isDeloadWeek();
  draft = { dayIndex: w.dayIndex, date: key, items: w.items.map((item) => draftItemFor(item, deload)) };
  saveDraft();
  return draft;
}

function backupBanner() {
  const withData = data.sessions.length > 0;
  if (!withData || daysSince(data.settings.lastBackup) < 7) return '';
  return `<div class="notice"><div><strong>Respalda tus datos</strong><div class="muted">Están guardados en este teléfono. Un respaldo semanal te protege si cambias de teléfono o borras el navegador.</div></div><button class="small" data-action="go-export" type="button">Exportar</button></div>`;
}

function renderToday() {
  const key = dateStr();
  const plan = ensurePlan();
  const w = workoutFor(key);
  const header = `<div class="hero"><div class="muted">${esc(fmtLong(new Date()))}</div>
    <h2>${w.dayIndex === null ? 'Día de descanso' : esc(plan[w.dayIndex].name) + ' · ' + esc(TEMPLATE_DAYS[w.dayIndex].focus)}</h2></div>`;

  if (w.dayIndex === null) {
    view.innerHTML = `
      ${toastMsg ? `<div class="notice">${esc(toastMsg)}</div>` : ''}
      ${backupBanner()}
      ${header}
      <div class="card"><p>Hoy descansas, según tu semana. Si quieres entrenar hoy de todos modos:</p>
        <div class="row2">${plan.map((p, i) => `<button class="secondary" data-action="start-day" data-day="${i}" type="button">Entrenar ${esc(p.name)}</button>`).join('')}</div>
      </div>`;
    return;
  }

  const d = ensureDraft();
  const items = d.items.map((it, ei) => `
    <div class="card exercise">
      <div class="ex-head"><strong>${esc(exName(it.exerciseId))}</strong>
        <button class="ghost small" data-action="rest" data-ex="${ei}" type="button">⏱ ${formatMmSs(it.rest)}</button></div>
      <div class="muted">Sugerido: ${it.suggestion.weight === '' ? 'define tu peso la primera vez' : `${it.suggestion.weight} kg`} × ${it.suggestion.reps} reps</div>
      <div class="set-head"><span></span><span>Peso (kg)</span><span>Reps</span><span></span></div>
      ${it.sets.map((s, si) => `
        <div class="set-row ${s.done ? 'done' : ''}">
          <span class="idx">${si + 1}</span>
          <input inputmode="decimal" data-field="weight" data-ex="${ei}" data-set="${si}" value="${esc(s.weight)}" aria-label="Peso serie ${si + 1}" />
          <input inputmode="numeric" data-field="reps" data-ex="${ei}" data-set="${si}" value="${esc(s.reps)}" aria-label="Repeticiones serie ${si + 1}" />
          <button class="check ${s.done ? 'on' : ''}" data-action="toggle-set" data-ex="${ei}" data-set="${si}" type="button" aria-label="Marcar serie">✓</button>
        </div>`).join('')}
      <details class="ex-item" data-key="item-${ei}" ${openSections.has('item-' + ei) ? 'open' : ''}>
        <summary>Modificar ejercicio</summary>
        ${editFormHtml(ei, w.items[ei])}
      </details>
    </div>`).join('');

  view.innerHTML = `
    ${toastMsg ? `<div class="notice">${esc(toastMsg)}</div>` : ''}
    ${!data.profile ? '<div class="notice">Completa tu perfil en Más → Ajustes para ver zonas y objetivos.</div>' : ''}
    ${isDeloadWeek() ? '<div class="notice">Semana de descarga: usa cerca del 60 % del peso sugerido.</div>' : ''}
    ${backupBanner()}
    ${header}
    ${items}
    ${addOpen ? addPanelHtml(key) : '<button class="secondary wide" data-action="toggle-add" type="button">+ Más ejercicios</button>'}
    <div class="row2 sticky-actions">
      <button class="secondary" data-action="discard" type="button">Descartar</button>
      <button data-action="finish" type="button">Terminar sesión</button>
    </div>
    <p class="muted center">Se guarda automáticamente en este teléfono.</p>`;
}

function addPanelHtml(key) {
  const all = allExercises();
  const w = workoutFor(key);
  const dayName = w.dayIndex === null ? '' : ensurePlan()[w.dayIndex].name;
  const sections = SECTIONS.map((s) => {
    const list = all.filter((e) => sectionMatches(e, s));
    const label = sectionLabel(s);
    return `<details class="section" data-key="${esc(label)}" ${openSections.has(label) ? 'open' : ''}>
      <summary>${esc(label)} <span class="muted">(${list.length})</span></summary>
      ${list.map((e) => `<div class="pick"><span>${esc(e.name)}</span><button class="small" data-action="add-to-day" data-ex-id="${esc(e.id)}" type="button">Agregar</button></div>`).join('') || '<p class="muted">Sin ejercicios todavía. Crea uno abajo.</p>'}
    </details>`;
  }).join('');
  return `
    <div class="card add-panel">
      <div class="ex-head"><strong>Agregar a ${esc(dayName)}</strong>
        <button class="ghost small" data-action="toggle-add" type="button">Cerrar</button></div>
      ${sections}
      <h3>Crear ejercicio nuevo</h3>
      <label>Nombre</label><input id="pick-name" placeholder="Ej. Abducción de cadera" />
      <label>Sección</label>
      <select id="pick-section">${SECTIONS.map((s, i) => `<option value="${i}">${esc(sectionLabel(s))}</option>`).join('')}</select>
      <div style="margin-top:12px"><button data-action="add-custom-to-day" type="button">Crear y agregar</button></div>
    </div>`;
}

function addToDay(exerciseId) {
  const key = activeKey();
  const items = editableItems(key);
  if (!items) return toast('Este día no tiene entrenamiento. Elige un tipo de entrenamiento primero.');
  const ex = findExercise(exerciseId, data.customExercises);
  if (!ex) return toast('Ejercicio no encontrado.');
  const p = PRESETS[data.settings.preset] || PRESETS[DEFAULT_PRESET];
  const item = {
    exerciseId: ex.id, group: ex.group, subgroup: ex.subgroup,
    sets: p.sets, repMin: p.repMin, repMax: p.repMax, increment: p.increment, rest: p.rest,
  };
  items.push(item);
  if (draft && draft.date === key) {
    draft.items.push(draftItemFor(item, isDeloadWeek()));
    saveDraft();
  }
  persist();
  toast(`Agregado: ${ex.name}`);
}

function addCustomToDay() {
  const name = document.getElementById('pick-name').value.trim();
  if (!name) return toast('Escribe el nombre del ejercicio.');
  const s = SECTIONS[Number(document.getElementById('pick-section').value)];
  const ex = { id: 'c-' + uid(), name, group: s.group, subgroup: s.subgroup, machine: false };
  data.customExercises.push(ex);
  addToDay(ex.id);
}

function editFormHtml(ei, pi) {
  return `
    <label>Ejercicio</label>
    <select id="ed-${ei}-ex">${allExercises().map((e) => `<option value="${esc(e.id)}" ${e.id === pi.exerciseId ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select>
    <div class="row4">
      <div><label>Series</label><input id="ed-${ei}-sets" inputmode="numeric" value="${esc(pi.sets)}" /></div>
      <div><label>Reps mín</label><input id="ed-${ei}-min" inputmode="numeric" value="${esc(pi.repMin)}" /></div>
      <div><label>Reps máx</label><input id="ed-${ei}-max" inputmode="numeric" value="${esc(pi.repMax)}" /></div>
      <div><label>Descanso (s)</label><input id="ed-${ei}-rest" inputmode="numeric" value="${esc(pi.rest)}" /></div>
    </div>
    <label>Incremento (kg)</label><input id="ed-${ei}-inc" inputmode="decimal" value="${esc(pi.increment)}" />
    <div class="row2" style="margin-top:12px">
      <button data-action="save-item" data-ei="${ei}" type="button">Guardar cambios</button>
      <button class="danger" data-action="remove-item" data-ei="${ei}" type="button">Quitar del día</button>
    </div>`;
}

function saveItem(ei) {
  const key = activeKey();
  const items = editableItems(key);
  if (!items || !items[ei]) return toast('No encontré ese ejercicio.');
  const pi = items[ei];
  const ex = findExercise(document.getElementById(`ed-${ei}-ex`).value, data.customExercises);
  if (!ex) return toast('Elige un ejercicio válido.');
  const sets = num(document.getElementById(`ed-${ei}-sets`).value);
  const repMin = num(document.getElementById(`ed-${ei}-min`).value);
  const repMax = num(document.getElementById(`ed-${ei}-max`).value);
  const rest = num(document.getElementById(`ed-${ei}-rest`).value);
  const increment = num(document.getElementById(`ed-${ei}-inc`).value);
  if (!(Number.isInteger(sets) && sets >= 1 && sets <= 10)) return toast('Series: un número entre 1 y 10.');
  if (!(Number.isInteger(repMin) && repMin >= 1)) return toast('Reps mínimas: un entero mayor que 0.');
  if (!(Number.isInteger(repMax) && repMax >= repMin)) return toast('Reps máximas: un entero igual o mayor que las mínimas.');
  if (!(Number.isInteger(rest) && rest >= 10)) return toast('Descanso: al menos 10 segundos.');
  if (!(increment >= 0)) return toast('Incremento: un número mayor o igual a 0.');
  Object.assign(pi, { exerciseId: ex.id, group: ex.group, subgroup: ex.subgroup, sets, repMin, repMax, rest, increment });
  // Si el ejercicio ya está en la sesión de hoy, se reinicia con la nueva configuración.
  if (draft && draft.date === key && draft.items[ei]) {
    draft.items[ei] = draftItemFor(pi, isDeloadWeek());
    saveDraft();
  }
  persist();
  toast('Ejercicio actualizado.');
}

function removeItem(ei) {
  const key = activeKey();
  const items = editableItems(key);
  if (!items || !items[ei]) return;
  const pi = items[ei];
  const inToday = draft && draft.date === key ? draft.items[ei] : null;
  if (inToday && inToday.sets.some((s) => s.done) && !confirm('Este ejercicio tiene series marcadas hoy. ¿Quitarlo de la sesión?')) return;
  items.splice(ei, 1);
  if (inToday) {
    draft.items.splice(ei, 1);
    saveDraft();
  }
  // Las claves de tarjetas abiertas dependen del índice: se cierran al quitar.
  [...openSections].filter((k) => k.startsWith('item-')).forEach((k) => openSections.delete(k));
  persist();
  toast(`Quitado: ${exName(pi.exerciseId)}`);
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
    .map((it) => ({ exerciseId: it.exerciseId, sets: it.sets.filter((s) => s.done).map((s) => ({ weight: num(s.weight), reps: num(s.reps) })) }))
    .filter((it) => it.sets.length);
  if (!items.length) return toast('Marca al menos una serie antes de terminar.');
  if (!data.settings.startDate) data.settings.startDate = dateStr();
  data.sessions.push({ id: uid(), date: draft.date, dayIndex: draft.dayIndex, items });
  draft = null;
  saveDraft();
  persist();
  toast('Sesión guardada.');
}

function renderWeek() {
  const plan = ensurePlan();
  const mon = shownMonday();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const label = weekOffset === 0 ? 'Semana actual' : weekOffset === -1 ? 'Semana pasada' : weekOffset === 1 ? 'Semana siguiente' : `Semana del ${fmtShort(mon)}`;
  const sunday = new Date(mon); sunday.setDate(mon.getDate() + 6);
  const done = sessionsThisWeek();
  const doneDates = new Set(done.map((s) => s.date));
  const planned = data.settings.weekSchedule.filter((x) => x !== null && x !== undefined).length;

  const rows = WEEKDAYS.map((name, i) => {
    const d = new Date(mon); d.setDate(mon.getDate() + i);
    const key = dateStr(d);
    const w = workoutFor(key);
    const isToday = d.getTime() === today.getTime();
    const plannable = d >= today;
    let status;
    if (w.dayIndex === null) status = '<span class="muted">Descanso</span>';
    else if (doneDates.has(key)) status = `<span class="ok">${esc(plan[w.dayIndex].name)} · ✓ Hecho</span>`;
    else if (!plannable) status = `<span class="warnText">${esc(plan[w.dayIndex].name)} · Pendiente</span>`;
    else status = `<span class="${w.custom ? 'custom' : 'muted'}">${esc(plan[w.dayIndex].name)} · ${w.custom ? 'Personalizado' : 'Programado'}</span>`;
    const attrs = plannable ? `data-action="open-planner" data-date="${key}" role="button"` : '';
    return `<div class="week-row ${isToday ? 'today' : ''} ${plannable ? 'tap' : ''}" ${attrs}>
      <div><strong>${esc(name)}</strong> <span class="muted">${fmtShort(d)}</span>${isToday ? ' <span class="tag">Hoy</span>' : ''}</div>
      <div class="week-status">${status}${plannable ? ' <span class="muted">›</span>' : ''}</div>
    </div>`;
  }).join('');

  // Frecuencia por sección (grupo o subgrupo): cuántas veces por semana se entrena cada una.
  const freqMap = new Map();
  data.settings.weekSchedule.forEach((di) => {
    if (di === null || di === undefined) return;
    plan[di].items.forEach((it) => {
      const key = it.subgroup ? `${it.group} · ${it.subgroup}` : it.group;
      const row = freqMap.get(key) || { key, group: it.group, subgroup: it.subgroup, n: 0 };
      row.n += 1;
      freqMap.set(key, row);
    });
  });
  const freqRows = [...freqMap.values()].map((row) => {
    const doneN = done.filter((s) => s.items.some((it) => {
      const ex = findExercise(it.exerciseId, data.customExercises);
      return ex && sectionMatches(ex, { group: row.group, subgroup: row.subgroup });
    })).length;
    return `<tr><td>${esc(row.key)}</td><td>${row.n} ${row.n === 1 ? 'vez' : 'veces'}</td><td>${doneN}</td></tr>`;
  }).join('');

  view.innerHTML = `
    ${backupBanner()}
    <div class="week-nav">
      <button class="secondary small" data-action="week-shift" data-delta="-1" type="button">← Anterior</button>
      <strong>${label}</strong>
      <button class="secondary small" data-action="week-shift" data-delta="1" type="button">Siguiente →</button>
    </div>
    <div class="hero"><div class="muted">${fmtShort(mon)} – ${fmtShort(sunday)}</div>
      <h2>${done.length} de ${planned} sesiones</h2>
      <div class="bar"><span style="width:${planned ? Math.min(100, Math.round(done.length / planned * 100)) : 0}%"></span></div>
    </div>
    <div class="card">${rows}</div>
    <p class="muted center">Toca un día de hoy en adelante para planear sus ejercicios.</p>
    <h2>Frecuencia por grupo</h2>
    <div class="card"><table><tr><th>Grupo</th><th>Por semana</th><th>Hechas</th></tr>${freqRows}</table></div>
    <p class="muted center">Cambia el orden de la semana en Más → Ajustes.</p>`;
}

// Planeador de un día (hoy o futuro): edita solo esa fecha.
function planCardHtml(it, ei) {
  return `<div class="card exercise">
    <div class="ex-head"><strong>${esc(exName(it.exerciseId))}</strong></div>
    <div class="muted">${it.sets} series × ${it.repMin}–${it.repMax} reps · descanso ${it.rest} s · incremento ${it.increment} kg</div>
    <details class="ex-item" data-key="item-${ei}" ${openSections.has('item-' + ei) ? 'open' : ''}>
      <summary>Modificar ejercicio</summary>
      ${editFormHtml(ei, it)}
    </details>
  </div>`;
}

function renderPlanner() {
  const key = planKey;
  const plan = ensurePlan();
  const date = dateFromKey(key);
  const w = workoutFor(key);
  const back = `<button class="ghost small back" data-action="close-planner" type="button">← Semana</button>`;
  const head = `<div class="hero"><div class="muted">${esc(fmtLong(date))}${key === dateStr() ? ' · hoy' : ''}</div>`;

  if (w.dayIndex === null) {
    view.innerHTML = `${back}${head}<h2>Día de descanso</h2></div>
      <div class="card"><p>Si quieres entrenar este día, elige el tipo de entrenamiento:</p>
        <div class="row2">${plan.map((p, i) => `<button class="secondary" data-action="start-day" data-day="${i}" type="button">${esc(p.name)}</button>`).join('')}</div>
      </div>`;
    return;
  }

  view.innerHTML = `
    ${back}
    ${toastMsg ? `<div class="notice">${esc(toastMsg)}</div>` : ''}
    ${head}<h2>${esc(plan[w.dayIndex].name)} · ${esc(TEMPLATE_DAYS[w.dayIndex].focus)}</h2>
      ${w.custom ? '<p class="muted">Rutina personalizada para este día.</p>' : '<p class="muted">Rutina de la plantilla. Si la cambias, solo cambia este día.</p>'}
    </div>
    ${w.items.map((it, ei) => planCardHtml(it, ei)).join('')}
    ${addOpen ? addPanelHtml(key) : '<button class="secondary wide" data-action="toggle-add" type="button">+ Más ejercicios</button>'}`;
}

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
    `<tr><td>${esc(exName(id))}</td><td>${b.weight} × ${b.reps}</td><td><strong>${b.value} kg</strong>${b.lowAccuracy ? '<div class="muted small-text">baja precisión</div>' : ''}</td></tr>`).join('');
  const recent = data.sessions.slice(-6).reverse().map((s) => `
    <div class="card"><strong>${esc(fmtShort(new Date(s.date + 'T00:00:00')))}</strong>
      ${s.items.map((it) => `<div class="muted">${esc(exName(it.exerciseId))}: ${it.sets.map((x) => `${x.weight}×${x.reps}`).join(', ')}</div>`).join('')}
    </div>`).join('');
  view.innerHTML = `
    ${backupBanner()}
    <h2 style="margin-top:0">Mejor 1RM estimado</h2>
    <div class="card"><table><tr><th>Ejercicio</th><th>Mejor serie</th><th>1RM</th></tr>${rows || '<tr><td colspan="3" class="muted">Registra series para ver tu progreso.</td></tr>'}</table></div>
    <h2>Últimas sesiones</h2>
    ${recent || '<p class="muted">Sin sesiones aún.</p>'}`;
}

// ---------- más ----------
function renderMore() {
  if (!moreSection) {
    view.innerHTML = `
      <div class="menu">
        <button class="menu-item" data-action="more-open" data-section="catalog" type="button"><strong>Catálogo</strong><span class="muted">Máquinas y ejercicios</span></button>
        <button class="menu-item" data-action="more-open" data-section="cardio" type="button"><strong>Cardio</strong><span class="muted">Zona FATmax y sesiones</span></button>
        <button class="menu-item" data-action="more-open" data-section="calc" type="button"><strong>Calcular</strong><span class="muted">1RM, calorías y FATmax</span></button>
        <button class="menu-item" data-action="more-open" data-section="settings" type="button"><strong>Ajustes</strong><span class="muted">Perfil, semana, plan y respaldo</span></button>
      </div>`;
    return;
  }
  const back = `<button class="ghost small back" data-action="more-open" data-section="" type="button">← Más</button>`;
  if (moreSection === 'catalog') return renderCatalog(back);
  if (moreSection === 'cardio') return renderCardio(back);
  if (moreSection === 'calc') return renderCalc(back);
  return renderSettings(back);
}

function renderCardio(back) {
  const p = data.profile;
  const max = p?.hrMax || (p?.age ? hrMax(p.age) : null);
  const zone = p?.hrRest && max ? fatMaxZone({ hrRest: p.hrRest, hrMax: max }) : null;
  const history = data.cardio.slice(-10).reverse().map((c) =>
    `<tr><td>${esc(c.date)}</td><td>${esc(c.minutes)} min</td><td>${esc(c.avgHr)} lpm</td><td>${c.inZone ? 'En zona' : 'Fuera'}</td></tr>`).join('');
  view.innerHTML = `
    ${back}
    ${toastMsg ? `<div class="notice">${esc(toastMsg)}</div>` : ''}
    <div class="card">
      <h2 style="margin-top:0">Zona FATmax</h2>
      ${zone
        ? `<div class="big">${zone.low}–${zone.high} lpm</div><p class="muted">Estimación (Karvonen, 60–70 % de la FC de reserva).</p>${p.labFatMax ? `<p>Referencia de laboratorio: <strong>${esc(p.labFatMax)} lpm</strong></p>` : ''}`
        : '<div class="notice">Necesitas tu FC en reposo y tu edad en Ajustes.</div>'}
    </div>
    <div class="card">
      <label>Duración (min)</label><input id="cardio-min" inputmode="numeric" />
      <label>FC promedio (lpm)</label><input id="cardio-hr" inputmode="numeric" />
      <div style="margin-top:12px"><button data-action="save-cardio" type="button" ${zone ? '' : 'disabled'}>Guardar sesión</button></div>
    </div>
    <h2>Historial</h2>
    <div class="card"><table><tr><th>Fecha</th><th>Duración</th><th>FC</th><th>Zona</th></tr>${history || '<tr><td colspan="4" class="muted">Sin sesiones aún</td></tr>'}</table></div>`;
}

function saveCardio() {
  const minutes = num(document.getElementById('cardio-min').value);
  const avgHr = num(document.getElementById('cardio-hr').value);
  if (!(minutes > 0)) return toast('Escribe la duración en minutos.');
  if (!(avgHr > 0)) return toast('Escribe la FC promedio.');
  const p = data.profile;
  const z = fatMaxZone({ hrRest: p.hrRest, hrMax: p.hrMax || hrMax(p.age) });
  data.cardio.push({ id: uid(), date: dateStr(), minutes, avgHr, inZone: avgHr >= z.low && avgHr <= z.high });
  persist();
  toast('Sesión de cardio guardada.');
}

function renderCatalog(back) {
  const list = [...exercisesByGroup(catalogGroup), ...data.customExercises.filter((e) => e.group === catalogGroup)];
  const chips = GROUPS.map((g) =>
    `<button class="chip ${g === catalogGroup ? 'active' : ''}" data-action="pick-group" data-group="${esc(g)}" type="button">${esc(g)}</button>`).join('');
  view.innerHTML = `
    ${back}
    <div class="chips">${chips}</div>
    <h2>${esc(catalogGroup)}</h2>
    ${list.map((e) => `
      <div class="card">
        <strong>${esc(e.name)}</strong>
        <div class="muted">${e.subgroup ? esc(e.subgroup) + ' · ' : ''}${e.machine ? 'Máquina' : 'Libre / cardio'}${e.confirm ? ' · por confirmar' : ''}</div>
      </div>`).join('') || '<p class="muted">Sin ejercicios en este grupo.</p>'}
    <h2>Agregar ejercicio o subgrupo</h2>
    <div class="card">
      <label>Nombre</label><input id="new-name" placeholder="Ej. Curl martillo" />
      <label>Grupo</label>
      <select id="new-group">${GROUPS.map((g) => `<option ${g === catalogGroup ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>
      <label>Subgrupo (opcional, ej. Antebrazo)</label><input id="new-sub" placeholder="Antebrazo" />
      <label class="check-label"><input id="new-machine" type="checkbox" /> Es una máquina del gimnasio</label>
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

function renderCalc(back) {
  const p = data.profile;
  let energy = '<p class="muted">Completa tu perfil en Ajustes para ver el objetivo calórico.</p>';
  if (p && p.age && p.weightKg && p.heightCm && p.sex) {
    const base = bmr(p);
    const maint = tdee(base, data.settings.activity);
    const target = calorieTarget(maint, data.settings.deficit);
    energy = `
      <p>TMB (Mifflin-St Jeor): <strong>${Math.round(base)} kcal</strong></p>
      <p>Gasto diario: <strong>${Math.round(maint)} kcal</strong></p>
      <p>Objetivo con ${Math.round(data.settings.deficit * 100)} % de déficit: <span class="big">${target} kcal</span></p>
      <p class="muted">Proteína sugerida en déficit: ${Math.round(p.weightKg * 1.8)}–${Math.round(p.weightKg * 2.2)} g/día. Son estimaciones; ajústalas con tu progreso de peso.</p>`;
  }
  view.innerHTML = `
    ${back}
    <div class="card">
      <h2 style="margin-top:0">1RM</h2>
      <p class="muted">Estimación a partir de una serie submáxima. Promedia Epley y Brzycki. Con más de 10 repeticiones pierde precisión.</p>
      <div class="row2"><div><label>Peso (kg)</label><input id="rm-w" inputmode="decimal" /></div><div><label>Repeticiones</label><input id="rm-r" inputmode="numeric" /></div></div>
      <div style="margin-top:12px"><button data-action="calc-1rm" type="button">Calcular</button></div>
      <div id="rm-out" class="big" style="margin-top:12px"></div>
    </div>
    <div class="card"><h2 style="margin-top:0">Objetivo calórico</h2>${energy}</div>
    <div class="card">
      <h2 style="margin-top:0">FATmax de laboratorio</h2>
      <p class="muted">Si tienes calorimetría indirecta, captura el valor aquí para usarlo como referencia.</p>
      <label>FATmax (lpm)</label><input id="lab-fatmax" inputmode="numeric" value="${esc(p?.labFatMax ?? '')}" />
      <div style="margin-top:12px"><button data-action="save-lab" type="button">Guardar valor</button></div>
    </div>`;
}

function calc1rm() {
  const w = num(document.getElementById('rm-w').value);
  const r = num(document.getElementById('rm-r').value);
  const out = document.getElementById('rm-out');
  if (!(w > 0) || !(r > 0)) { out.textContent = 'Escribe peso y repeticiones.'; return; }
  const res = oneRm(w, r);
  out.innerHTML = `${res.value} kg${res.lowAccuracy ? '<div class="notice">Con más de 10 repeticiones la estimación es menos precisa.</div>' : ''}`;
}

function renderSettings(back) {
  const p = data.profile || {};
  const s = data.settings;
  const plan = ensurePlan();
  const presetOptions = Object.entries(PRESETS).map(([k, v]) => `<option value="${k}" ${k === s.preset ? 'selected' : ''}>${v.label}</option>`).join('');
  const weekOptions = (sel) => [['', 'Descanso'], ...plan.map((d, i) => [String(i), d.name])]
    .map(([v, t]) => `<option value="${v}" ${String(sel ?? '') === v ? 'selected' : ''}>${esc(t)}</option>`).join('');
  const weekHtml = WEEKDAYS.map((name, i) => `
    <div class="week-edit"><span>${esc(name)}</span><select data-week="${i}">${weekOptions(s.weekSchedule[i])}</select></div>`).join('');
  const planHtml = plan.map((day, di) => `
    <h3>${esc(day.name)}</h3>
    ${day.items.map((it, ii) => `
      <div class="card">
        <label>${esc(it.subgroup ? it.group + ' · ' + it.subgroup : it.group)}</label>
        <select data-plan="exercise" data-day="${di}" data-item="${ii}">
          ${allExercises().map((e) => `<option value="${e.id}" ${e.id === it.exerciseId ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}
        </select>
        <div class="row4">
          <div><label>Series</label><input data-plan="sets" data-day="${di}" data-item="${ii}" value="${it.sets}" inputmode="numeric" /></div>
          <div><label>Reps mín</label><input data-plan="repMin" data-day="${di}" data-item="${ii}" value="${it.repMin}" inputmode="numeric" /></div>
          <div><label>Reps máx</label><input data-plan="repMax" data-day="${di}" data-item="${ii}" value="${it.repMax}" inputmode="numeric" /></div>
          <div><label>Descanso (s)</label><input data-plan="rest" data-day="${di}" data-item="${ii}" value="${it.rest}" inputmode="numeric" /></div>
        </div>
        <label>Incremento (kg)</label><input data-plan="increment" data-day="${di}" data-item="${ii}" value="${it.increment}" inputmode="decimal" />
      </div>`).join('')}`).join('');

  view.innerHTML = `
    ${back}
    ${toastMsg ? `<div class="notice">${esc(toastMsg)}</div>` : ''}
    <h2 style="margin-top:0">Perfil</h2>
    <div class="card">
      <div class="row2">
        <div><label>Sexo</label><select id="p-sex"><option value="M" ${p.sex === 'M' ? 'selected' : ''}>Hombre</option><option value="F" ${p.sex === 'F' ? 'selected' : ''}>Mujer</option></select></div>
        <div><label>Edad</label><input id="p-age" inputmode="numeric" value="${esc(p.age ?? '')}" /></div>
        <div><label>Altura (cm)</label><input id="p-height" inputmode="numeric" value="${esc(p.heightCm ?? '')}" /></div>
        <div><label>Peso (kg)</label><input id="p-weight" inputmode="decimal" value="${esc(p.weightKg ?? '')}" /></div>
        <div><label>FC reposo</label><input id="p-rest" inputmode="numeric" value="${esc(p.hrRest ?? '')}" /></div>
        <div><label>FC máx (opcional)</label><input id="p-max" inputmode="numeric" value="${esc(p.hrMax ?? '')}" /></div>
      </div>
      <div style="margin-top:12px"><button data-action="save-profile" type="button">Guardar perfil</button></div>
    </div>

    <h2>Mi semana</h2>
    <div class="card">${weekHtml}<div style="margin-top:12px"><button data-action="save-week" type="button">Guardar semana</button></div></div>

    <h2>Metodología</h2>
    <div class="card">
      <label>Preset</label><select id="s-preset">${presetOptions}</select>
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
        <button class="secondary" data-action="reset-plan" type="button">Regenerar plan</button>
      </div>
    </div>

    <h2>Editar ejercicios del plan</h2>
    ${planHtml}
    <div class="card"><button data-action="save-plan" type="button">Guardar plan</button></div>

    <h2>Música</h2>
    <div class="card">
      <a href="https://open.spotify.com/" target="_blank" rel="noopener" class="button-link">Abrir Spotify</a>
      <p class="muted">El control de reproducción requiere Spotify Premium y un Client ID de Spotify Developer (pendiente).</p>
    </div>

    <h2>Respaldo</h2>
    <div class="card" id="backup-card">
      <p class="muted">Versión instalada: ${esc(APP_VERSION)}</p>
      <p class="muted">Último respaldo: ${s.lastBackup ? esc(s.lastBackup) : 'nunca'}</p>
      <div class="row2">
        <button data-action="export" type="button">Exportar JSON</button>
        <label class="button-link file-label">Importar<input id="import-file" type="file" accept="application/json" hidden /></label>
      </div>
      <p class="muted">Guarda el archivo en OneDrive. Importar reemplaza tus datos actuales después de confirmar.</p>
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

function saveWeek() {
  const sched = [...document.querySelectorAll('[data-week]')].map((el) => (el.value === '' ? null : Number(el.value)));
  data.settings.weekSchedule = sched;
  draft = null; saveDraft();
  persist();
  toast('Semana guardada.');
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
    const item = data.plan[el.dataset.day].items[el.dataset.item];
    const key = el.dataset.plan;
    if (key === 'exercise') item.exerciseId = el.value;
    else item[key] = num(el.value);
  });
  draft = null; saveDraft();
  persist();
  toast('Plan guardado.');
}

function exportData() {
  const blob = new Blob([exportJson(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `thehub-respaldo-${dateStr()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  data.settings.lastBackup = dateStr();
  persist();
  toast('Respaldo descargado. Guárdalo en OneDrive.');
}

async function importFile(file) {
  try {
    const text = await file.text();
    const next = importJson(text);
    if (!confirm('¿Reemplazar tus datos actuales con este respaldo?')) return;
    data = next;
    draft = null; saveDraft();
    persist();
    toast('Respaldo importado.');
  } catch (err) {
    toast(err.message);
  }
}

// ---------- navegación ----------
const TABS = ['today', 'week', 'progress', 'more'];

function setTab(t) {
  tab = t;
  planKey = null;
  if (t !== 'more') moreSection = null;
  location.hash = t;
  render();
  window.scrollTo(0, 0);
}

function render() {
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  if (planKey) renderPlanner();
  else if (tab === 'today') renderToday();
  else if (tab === 'week') renderWeek();
  else if (tab === 'progress') renderProgress();
  else renderMore();
}

document.querySelector('.tabs').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-tab]');
  if (btn) setTab(btn.dataset.tab);
});

view.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  if (a === 'toggle-set') return toggleSet(Number(el.dataset.ex), Number(el.dataset.set));
  if (a === 'rest') {
    const it = draft && draft.items[Number(el.dataset.ex)];
    if (it) startTimer(it.rest, `Descanso · ${exName(it.exerciseId)}`);
  }
  else if (a === 'discard') { draft = null; saveDraft(); toast('Sesión descartada.'); }
  else if (a === 'finish') { finishSession(); }
  else if (a === 'go-export') { setTab('more'); moreSection = 'settings'; }
  else if (a === 'more-open') { moreSection = el.dataset.section || null; window.scrollTo(0, 0); }
  else if (a === 'open-planner') { planKey = el.dataset.date; addOpen = false; window.scrollTo(0, 0); }
  else if (a === 'close-planner') { planKey = null; addOpen = false; }
  else if (a === 'start-day') { startDay(activeKey(), Number(el.dataset.day)); }
  else if (a === 'week-shift') { weekOffset += Number(el.dataset.delta); }
  else if (a === 'toggle-add') { addOpen = !addOpen; }
  else if (a === 'add-to-day') addToDay(el.dataset.exId);
  else if (a === 'add-custom-to-day') addCustomToDay();
  else if (a === 'save-item') saveItem(Number(el.dataset.ei));
  else if (a === 'remove-item') removeItem(Number(el.dataset.ei));
  else if (a === 'save-cardio') saveCardio();
  else if (a === 'pick-group') { catalogGroup = el.dataset.group; }
  else if (a === 'add-exercise') addExercise();
  else if (a === 'calc-1rm') calc1rm();
  else if (a === 'save-lab') {
    const v = num(document.getElementById('lab-fatmax').value);
    if (!(v > 0)) return toast('Escribe un valor válido.');
    data.profile = { ...(data.profile || {}), labFatMax: v };
    persist();
    toast('Valor de laboratorio guardado.');
  }
  else if (a === 'save-profile') saveProfile();
  else if (a === 'save-week') saveWeek();
  else if (a === 'save-settings') saveSettings();
  else if (a === 'save-plan') savePlan();
  else if (a === 'reset-plan') { data.plan = buildPlan(document.getElementById('s-preset').value, defaultExerciseFor); data.overrides = {}; draft = null; saveDraft(); persist(); toast('Plan regenerado.'); }
  else if (a === 'export') exportData();
  else if (a === 'reset-all') {
    if (confirm('Se borrarán todos tus datos en este teléfono. ¿Continuar?')) {
      data = emptyData(); draft = null; saveDraft(); persist(); stopTimer(); toast('Datos borrados.');
    }
  }
  render();
});

view.addEventListener('input', (e) => {
  const f = e.target.dataset.field;
  if (f && draft) {
    draft.items[Number(e.target.dataset.ex)].sets[Number(e.target.dataset.set)][f] = e.target.value;
    saveDraft();
  }
});

// Recordar qué secciones quedaron abiertas (el toggle no burbujea, por eso captura).
view.addEventListener('toggle', (e) => {
  const d = e.target;
  if (!d.matches || !d.matches('details[data-key]')) return;
  if (d.open) openSections.add(d.dataset.key); else openSections.delete(d.dataset.key);
}, true);

view.addEventListener('change', (e) => {
  if (e.target.id === 'import-file' && e.target.files[0]) importFile(e.target.files[0]);
});

// Ruta inicial desde el hash (#today, #week, #progress, #more).
const initial = location.hash.replace('#', '');
if (TABS.includes(initial)) tab = initial;

runTimer();
render();

// Actualizaciones: el service worker nuevo toma control solo; si ya había uno,
// recargamos una vez para mostrar la versión nueva. Revisamos al volver a la app.
if ('serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update();
    });
  }).catch(() => {});
}
