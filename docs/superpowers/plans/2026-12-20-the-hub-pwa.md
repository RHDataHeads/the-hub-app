# The Hub — PWA v1 Implementation Plan

> **For agentic workers:** Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PWA instalable en Android para registrar entrenamientos de fuerza y cardio en The Hub (Querétaro), con catálogo de máquinas, metodología general editable, cálculos (1RM, objetivo calórico, FATmax) y temporizador de descanso.

**Architecture:** App estática sin build (HTML + JS vanilla ES modules). Lógica pura en `js/calc.js` y `js/progression.js` (probada con `node --test`). Persistencia en `localStorage` con exportar/importar JSON. Service worker para uso offline.

**Tech Stack:** HTML5, CSS, JavaScript ES modules, Web Audio API (campana), Service Worker, Web App Manifest, `node:test` para pruebas.

**Spec:** Conversación del 2026-12-20 (aprobada por el usuario).

## Global Constraints

- Solo teléfono Android; sin app de reloj en v1.
- Sin fotos de progreso en v1 (opcional futuro).
- Metodología general; no se reproduce el protocolo de Hany Rambod.
- Todos los datos en el teléfono; respaldo por archivo JSON.
- Spotify: en v1 solo enlace para abrir la app; control de reproducción requiere Client ID de Spotify Developer (pendiente).

## Review Focus

1. Perfil incompleto (sin edad o peso) → los cálculos no deben romperse; muestran aviso.
2. Importar un JSON inválido → no borra datos existentes.
3. Reps = 0 o peso vacío al registrar → no se guarda la serie.
4. Reps > 10 en 1RM → se muestra la advertencia de precisión.
5. Cerrar la app con temporizador activo → al volver muestra el tiempo restante correcto.

### Tareas

- [ ] **Tarea 1: Cálculos puros** — `js/calc.js`: `oneRmEpley`, `oneRmBrzycki`, `oneRm`, `bmr`, `tdee`, `calorieTarget`, `hrMax`, `fatMaxZone`, `formatMmSs`. Pruebas en `tests/calc.test.js`.
- [ ] **Tarea 2: Progresión doble** — `js/progression.js`: `nextTarget(lastSets, rule)` devuelve peso y reps sugeridos. Pruebas en `tests/progression.test.js`.
- [ ] **Tarea 3: Catálogo** — `js/catalog.js`: ejercicios genéricos y máquinas de The Hub, con grupo y subgrupo.
- [ ] **Tarea 4: Metodología y plan** — `js/methodology.js`: presets (fuerza, masa, definición) y plantilla de 2 días por semana.
- [ ] **Tarea 5: Almacenamiento** — `js/store.js`: cargar, guardar, exportar, importar con validación (Review Focus 2).
- [ ] **Tarea 6: Interfaz** — `index.html`, `styles.css`, `js/app.js`: pestañas Entrenar, Catálogo, Progreso, Calculadoras, Ajustes; temporizador con campana.
- [ ] **Tarea 7: PWA** — `manifest.webmanifest`, `sw.js`, íconos.
- [ ] **Tarea 8: Verificación** — `node --test`, validar sintaxis con `node --check`, revisar Review Focus.
