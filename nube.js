"use strict";
/* Cuenta y sincronización con Appwrite. Con Appwrite configurado hay que iniciar
   sesión para ver la app; después también funciona sin conexión. Sin configurar
   (al abrir el código sin compilar) no hay cuenta y se guarda solo en este
   dispositivo.

   El progreso se reparte en filas pequeñas (ver scripts/tablas.mjs): una de
   perfil, una por desafío diario y una por ejercicio. De cada fila se recuerda la
   última versión sincronizada ("base"). Al comparar base, dispositivo y nube se
   sabe quién cambió qué, y se combinan los cambios sin perder progreso. */

const CLOUD = window.APP_CONFIG;
const CLOUD_KEY = "desafio-diario-nube";
const STATE_KEY = "desafio-diario-javascript-v1"; // el progreso, ver app.js
const PUSH_DELAY_MS = 4000;     // espera tras el último cambio antes de subir
const PULL_EVERY_MS = 60000;    // al volver a la app, no consultar más seguido
const RETRY_MS = 60000;
const MAX_CODE = 100000;        // un código más largo no se sube
const TABLE_IDS = ["perfil", "desafios", "ejercicios"];

// ===== Lo que se recuerda entre visitas =====
// base: fila -> texto de la última versión sincronizada; edits: fila -> cuándo
// cambió aquí; cursor: tabla -> fecha del último cambio recibido; expired: la
// sesión venció, pero el progreso de esa cuenta sigue en el dispositivo; known:
// cuántos ejercicios conocía la app.
const emptyCloud = () => ({ userId: "", email: "", expired: false, known: 0, base: {}, edits: {}, cursor: {}, syncedAt: 0 });
let cloud = emptyCloud();
try { cloud = Object.assign(cloud, JSON.parse(localStorage.getItem(CLOUD_KEY))); } catch (e) { /* se empieza de cero */ }
// La base describe el progreso guardado aquí. Si ese progreso ya no está, no sirve:
// compararla con uno vacío haría creer que se borró todo.
try { if (localStorage.getItem(STATE_KEY) === null) Object.assign(cloud, { base: {}, edits: {}, cursor: {} }); } catch (e) { /* sin almacenamiento */ }
// Lo que llega de un ejercicio que la app todavía no conoce se ignora. Al recibir
// ejercicios nuevos hay que volver a pedir todo, o ese progreso no aparecería.
const KNOWN = EXERCISES.length + PROJECT_STAGES.length;
if (cloud.known !== KNOWN) Object.assign(cloud, { known: KNOWN, cursor: {} });
let outdated = false; // otra pestaña cambió la sesión: esta ya no guarda nada
function saveCloud() {
  if (outdated) return;
  try { localStorage.setItem(CLOUD_KEY, JSON.stringify(cloud)); } catch (e) { /* sin persistencia */ }
}

// ===== Conversión entre el estado de la app y las filas =====
// La clave de una fila es "tabla/identificador".
const EMPTY = {
  perfil: { ejecuciones: 0, temas: "[]", logros: "{}" },
  desafios: { fecha: "", ejercicioId: null, completado: false, titulo: null, codigo: null, pistas: 0 },
  ejercicios: {
    ejercicioId: "", resueltoEl: null, sinPistas: false, primerIntento: false, dominado: false, ejecuciones: 0,
    codigo: null, pistas: 0, repasoEl: null, repasoPaso: 0, repasoCodigo: null, repasoPistas: 0, repasoEjecuciones: 0
  }
};
const sorted = object => Object.fromEntries(Object.keys(object).sort().map(k => [k, object[k]]));

// El entrenador (respuestas y pruebas de nivel) viaja en la columna de logros, con
// "q:", "m:" (la memoria), "u:" (la última vez) y "n:" delante de la clave: así no hizo falta otra tabla.
const withPrefix = (prefix, values) => Object.fromEntries(Object.entries(values).map(([k, v]) => [prefix + k, v]));
function splitAchievements(all) {
  const parts = { achievements: {}, quiz: {}, memory: {}, last: {}, levels: {} };
  for (const [key, value] of Object.entries(all)) {
    if (key === "ia:mem" && typeof value === "string" && typeof cleanAiMemory === "function") {
      try { parts.aiMemory = cleanAiMemory(JSON.parse(value)); } catch (e) { /* memoria ignorada */ }
    } else if (key.startsWith("q:")) { if (QUIZ_VALUE.test(value)) parts.quiz[key.slice(2)] = value; }
    else if (key.startsWith("m:")) { if (MEMORY_VALUE.test(value)) parts.memory[key.slice(2)] = value; }
    else if (key.startsWith("u:")) { if (/^\d{4}-\d{2}-\d{2}$/.test(value)) parts.last[key.slice(2)] = value; }
    else if (key.startsWith("n:")) { if (LEVEL_VALUE.test(value)) parts.levels[key.slice(2)] = value; }
    else parts.achievements[key] = value;
  }
  return parts;
}

function rowsFromState() {
  const rows = {};
  const aiPack = state.aiMemory && typeof cleanAiMemory === "function" ? { "ia:mem": JSON.stringify(cleanAiMemory(state.aiMemory)) } : {};
  rows["perfil/yo"] = {
    ejecuciones: state.attempts,
    temas: JSON.stringify(Object.keys(state.topics).sort()),
    logros: JSON.stringify(sorted({ ...state.achievements, ...withPrefix("q:", state.quiz), ...withPrefix("m:", state.memory), ...withPrefix("u:", state.last), ...withPrefix("n:", state.levels), ...aiPack }))
  };
  for (const date of new Set([...Object.keys(state.completed), ...Object.keys(state.drafts), ...Object.keys(state.hintsUsed), ...Object.keys(state.daily)])) {
    const done = state.completed[date];
    const draft = state.drafts[date] ?? null;
    rows["desafios/" + date] = {
      fecha: date,
      ejercicioId: (done && done.exerciseId) || state.draftIds[date] || state.daily[date] || exerciseForDate(date).id,
      completado: !!done, titulo: done ? done.title : null, codigo: draft, pistas: state.hintsUsed[date] || 0
    };
  }
  const ids = new Set(["solved", "practice", "review", "runs", "mastered"].flatMap(name => Object.keys(state[name])));
  for (const id of ids) {
    if (!EXERCISE_BY_ID.has(id) || id.startsWith("ia-")) continue;
    const practice = state.practice[id] || {}, review = state.review[id];
    rows["ejercicios/" + id] = {
      ejercicioId: id, resueltoEl: state.solved[id] || null,
      sinPistas: !!state.noHints[id], primerIntento: !!state.firstTry[id], dominado: !!state.mastered[id],
      ejecuciones: state.runs[id] || 0, codigo: practice.draft ?? null, pistas: practice.hints || 0,
      repasoEl: review ? review.due : null, repasoPaso: review ? review.step : 0, repasoCodigo: review ? review.draft : null,
      repasoPistas: review ? review.hints : 0, repasoEjecuciones: review ? review.runs : 0
    };
  }
  // Las notas del cuaderno usan la misma tabla: solo llevan el código.
  for (const [id, note] of Object.entries(state.notes)) rows["ejercicios/" + id] = { ...EMPTY.ejercicios, ejercicioId: id, codigo: noteRow(note) };
  return rows;
}
function applyRow(key, row) {
  const [table, id] = key.split("/");
  if (table === "perfil") {
    state.attempts = row.ejecuciones;
    // Lo que esta versión no conoce se conserva: si no, parecería borrado aquí y se
    // borraría de la nube.
    state.topics = Object.fromEntries(JSON.parse(row.temas).filter(t => typeof t === "string").map(t => [t, true]));
    Object.assign(state, splitAchievements(JSON.parse(row.logros)));
    return;
  }
  const put = (name, value) => {
    if (value === null || value === false || value === 0) delete state[name][id];
    else state[name][id] = value;
  };
  if (table === "desafios") {
    put("completed", row.completado ? { exerciseId: row.ejercicioId, title: row.titulo || "" } : null);
    put("daily", row.ejercicioId);
    put("drafts", row.codigo);
    put("draftIds", row.codigo !== null || row.pistas ? row.ejercicioId : null);
    put("hintsUsed", row.pistas);
    return;
  }
  if (NOTE_ID.test(id)) {
    const note = row.codigo === null ? null : noteFromRow(row.codigo);
    if (note === null) delete state.notes[id]; else state.notes[id] = note;
    return;
  }
  put("solved", row.resueltoEl);
  put("noHints", row.sinPistas);
  put("firstTry", row.primerIntento);
  put("mastered", row.dominado);
  put("runs", row.ejecuciones);
  put("practice", row.codigo !== null || row.pistas ? { draft: row.codigo, hints: row.pistas } : null);
  put("review", row.repasoEl
    ? { due: row.repasoEl, step: row.repasoPaso, draft: row.repasoCodigo, hints: row.repasoPistas, runs: row.repasoEjecuciones } : null);
}
// Deja solo los datos de la fila, con valores válidos; null si no sirve.
function cleanRemote(table, raw) {
  const row = {};
  for (const [name, fallback] of Object.entries(EMPTY[table])) {
    const value = raw[name];
    const kind = fallback === null ? "string" : typeof fallback;
    row[name] = typeof value === kind ? value : fallback;
  }
  const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v);
  if (table === "perfil") {
    try {
      const temas = JSON.parse(row.temas), logros = JSON.parse(row.logros);
      if (!Array.isArray(temas) || !logros || typeof logros !== "object") return null;
    } catch (e) { return null; }
    return ["perfil/yo", row];
  }
  if (table === "desafios") return isDate(row.fecha) && EXERCISE_BY_ID.has(row.ejercicioId) ? ["desafios/" + row.fecha, row] : null;
  if (NOTE_ID.test(row.ejercicioId)) return row.codigo !== null && noteFromRow(row.codigo) !== null ? ["ejercicios/" + row.ejercicioId, { ...EMPTY.ejercicios, ejercicioId: row.ejercicioId, codigo: row.codigo }] : null;
  if (!EXERCISE_BY_ID.has(row.ejercicioId)) return null; // de una versión más nueva: se ignora
  if (row.repasoEl && (!isDate(row.repasoEl) || row.repasoPaso < 0 || row.repasoPaso > 2)) row.repasoEl = null;
  return ["ejercicios/" + row.ejercicioId, row];
}

// ===== Combinar los cambios de dos dispositivos =====
function mergeRows(key, base, local, remote, localTime, remoteTime) {
  const table = key.split("/")[0];
  const old = base || EMPTY[table];
  const merged = { ...remote };
  // Un grupo de campos que va junto (código y pistas, o el repaso): si cambió en
  // un solo lado, vale ese; si cambió en los dos, el más reciente.
  const newest = fields => {
    const same = (a, b) => fields.every(f => a[f] === b[f]);
    const useLocal = same(remote, old) || (!same(local, old) && localTime > remoteTime);
    for (const f of fields) merged[f] = useLocal ? local[f] : remote[f];
  };
  if (table === "perfil") {
    merged.ejecuciones = base
      ? base.ejecuciones + Math.max(0, local.ejecuciones - base.ejecuciones) + Math.max(0, remote.ejecuciones - base.ejecuciones)
      : Math.max(local.ejecuciones, remote.ejecuciones);
    const [was, here, there] = [old, local, remote].map(r => new Set(JSON.parse(r.temas)));
    merged.temas = JSON.stringify([...new Set([...here, ...there])]
      .filter(t => (here.has(t) && there.has(t)) || !was.has(t)).sort()); // lo que uno desmarcó, se desmarca
    const a = JSON.parse(local.logros), b = JSON.parse(remote.logros);
    const both = { ...a, ...b };
    for (const id of Object.keys(a)) {
      if (!b[id]) continue;
      if (id.startsWith("q:")) both[id] = newerAnswer(a[id], b[id]);
      else if (id.startsWith("m:")) both[id] = newerMemory(a[id], b[id]);
      else if (/^[nu]:/.test(id)) both[id] = a[id] > b[id] ? a[id] : b[id]; // la última prueba y la última vez
      else if (a[id] < b[id]) both[id] = a[id];
    }
    merged.logros = JSON.stringify(sorted(both));
    return merged;
  }
  if (table !== "desafios") newest(["codigo", "pistas"]);
  else {
    // Dos dispositivos pueden elegir un desafío distinto antes de hablarse: vale el que
    // ya se empezó y, si no se empezó ninguno, el que ya estaba en la nube.
    const day = ["ejercicioId", "codigo", "pistas"], begun = r => r.codigo !== null || r.pistas > 0;
    if (base || begun(local) === begun(remote) && begun(local)) newest(day);
    else if (begun(local)) for (const f of day) merged[f] = local[f];
    // Un desafío completado sigue completado.
    const done = remote.completado ? remote : local.completado ? local : null;
    merged.completado = !!done;
    merged.titulo = done ? done.titulo : null;
    if (done) merged.ejercicioId = done.ejercicioId;
    return merged;
  }
  newest(["repasoEl", "repasoPaso", "repasoCodigo", "repasoPistas", "repasoEjecuciones"]);
  merged.resueltoEl = [local.resueltoEl, remote.resueltoEl].filter(Boolean).sort()[0] || null;
  for (const f of ["sinPistas", "primerIntento", "dominado"]) merged[f] = local[f] || remote[f];
  merged.ejecuciones = Math.max(local.ejecuciones, remote.ejecuciones);
  if (merged.dominado) Object.assign(merged, { repasoEl: null, repasoPaso: 0, repasoCodigo: null, repasoPistas: 0, repasoEjecuciones: 0 });
  return merged;
}

// ===== Conexión =====
let api = null;      // { account, tables, functions } cuando el SDK está listo
let signedIn = false;
let entering = false;    // con sesión, pero todavía trayendo el progreso
let verified = false;    // Appwrite ya confirmó la sesión en esta visita
let pendingToken = null; // { id, email } mientras se espera el código

async function connect() {
  if (api) return api;
  if (!window.AppwriteSDK) await loadScript("vendor/appwrite.js");
  const { Client, Account, Functions, TablesDB } = window.AppwriteSDK;
  const client = new Client().setEndpoint(CLOUD.endpoint).setProject(CLOUD.projectId);
  api = { account: new Account(client), tables: new TablesDB(client), functions: new Functions(client) };
  return api;
}
// Los identificadores de fila admiten 36 caracteres: el del usuario usa 20 y el
// nombre del ejercicio se resume. Así dos dispositivos generan la misma fila.
function rowId(key) {
  const [table, id] = key.split("/");
  if (table === "perfil") return cloud.userId;
  if (table === "desafios") return cloud.userId + "_" + id;
  let a = 0x811c9dc5, b = 0x1000193;
  for (const c of id) {
    a = Math.imul(a ^ c.charCodeAt(0), 0x01000193) >>> 0;
    b = Math.imul(b + c.charCodeAt(0), 0x5bd1e995) >>> 0;
  }
  return cloud.userId + "_" + a.toString(36) + b.toString(36);
}
function explainError(error) {
  if (error.own) return error.message;
  const type = error.type || "";
  if (!navigator.onLine) return "Sin conexión. Se sincronizará cuando vuelva.";
  if (type === "general_unknown_origin" || /origin/i.test(error.message || "")) {
    return "Appwrite no reconoce esta dirección. Registra «" + location.hostname + "» como plataforma web en su consola.";
  }
  if (error instanceof TypeError) {
    return "No se pudo conectar con Appwrite. Revisa tu conexión y que «" + location.hostname + "» esté registrado como plataforma web en su consola.";
  }
  if (error.code === 429) return "Demasiados pedidos seguidos. Se reintentará en un minuto.";
  if (error.code === 404) return "Falta crear en Appwrite la base de datos o alguna tabla (" + error.message + ")";
  return "Appwrite respondió: " + (error.message || "error desconocido");
}

// ===== Sincronizar =====
let syncing = null, pushTimer = 0, seen = null, syncError = "";

// Filas que faltan subir. Un código demasiado largo se queda en el dispositivo.
const fits = row => (row.codigo || "").length <= MAX_CODE && (row.repasoCodigo || "").length <= MAX_CODE;
const pendingKeys = rows => changedKeys(rows).filter(k => fits(rows[k]));
const changedKeys = rows => Object.keys(rows).filter(k => JSON.stringify(rows[k]) !== (cloud.base[k] ?? JSON.stringify(EMPTY[k.split("/")[0]])));

// La llama saveState() cada vez que la app guarda algo.
function cloudChanged() {
  if (!cloud.userId) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    noteEdits();
    if (changedKeys(rowsFromState()).length) sync();
  }, PUSH_DELAY_MS);
}
// Anota cuándo cambió cada fila en este dispositivo, para decidir en un conflicto.
function noteEdits() {
  const rows = rowsFromState();
  const now = {};
  for (const [key, row] of Object.entries(rows)) now[key] = JSON.stringify(row);
  if (seen) for (const key of Object.keys(now)) if (now[key] !== seen[key]) cloud.edits[key] = Date.now();
  seen = now;
  saveCloud();
}

async function pull({ tables }) {
  const { Query } = window.AppwriteSDK;
  let changed = false;
  for (const tableId of TABLE_IDS) {
    let after = null;
    for (;;) {
      const queries = [Query.equal("userId", [cloud.userId]), Query.orderAsc("$updatedAt"), Query.limit(100)];
      if (cloud.cursor[tableId]) queries.push(Query.greaterThanEqual("$updatedAt", cloud.cursor[tableId]));
      if (after) queries.push(Query.cursorAfter(after));
      const { rows } = await tables.listRows({ databaseId: CLOUD.databaseId, tableId, queries });
      if (!cloud.userId) return changed; // cerró la sesión mientras tanto
      const localRows = rowsFromState();
      for (const raw of rows) {
        const cleaned = cleanRemote(tableId, raw);
        if (!cleaned) continue;
        const [key, remote] = cleaned;
        const text = JSON.stringify(remote);
        if (text === cloud.base[key]) continue; // es lo que subió este mismo dispositivo
        const base = cloud.base[key] ? JSON.parse(cloud.base[key]) : null;
        const local = localRows[key] || { ...EMPTY[tableId], ...(tableId === "desafios" ? { fecha: remote.fecha, ejercicioId: remote.ejercicioId } : tableId === "ejercicios" ? { ejercicioId: remote.ejercicioId } : {}) };
        const merged = mergeRows(key, base, local, remote, cloud.edits[key] || 0, Date.parse(raw.editadoEn) || 0);
        if (JSON.stringify(merged) !== JSON.stringify(local)) {
          applyRow(key, merged);
          changed = true;
        }
        cloud.base[key] = text;
      }
      if (rows.length < 100) {
        if (rows.length) cloud.cursor[tableId] = rows[rows.length - 1].$updatedAt;
        break;
      }
      after = rows[rows.length - 1].$id;
    }
  }
  return changed;
}
async function push({ tables }) {
  const { Permission, Role } = window.AppwriteSDK;
  const owner = Role.user(cloud.userId);
  const permissions = [Permission.read(owner), Permission.update(owner), Permission.delete(owner)];
  const rows = rowsFromState();
  const queue = pendingKeys(rows);
  const worker = async () => {
    for (let key = queue.shift(); key; key = queue.shift()) {
      const userId = cloud.userId;
      if (!userId) return;
      await tables.upsertRow({
        databaseId: CLOUD.databaseId, tableId: key.split("/")[0], rowId: rowId(key), permissions,
        data: { ...rows[key], userId, editadoEn: new Date(cloud.edits[key] || Date.now()).toISOString() }
      });
      if (cloud.userId === userId) cloud.base[key] = JSON.stringify(rows[key]);
    }
  };
  // Si algo falla, lo ya subido queda anotado y el resto se reintenta después.
  try { await Promise.all([worker(), worker(), worker()]); } finally { queue.length = 0; saveCloud(); }
}

// Un 401 también puede ser un permiso mal puesto en una tabla: se le pregunta a
// Appwrite si la sesión sigue viva antes de pedir que se entre de nuevo.
async function sessionIsOver() {
  try {
    await api.account.get();
    return false;
  } catch (error) {
    return error.code === 401;
  }
}

function sync() {
  if (!CLOUD || !signedIn) return Promise.resolve();
  if (!syncing) {
    syncing = (async () => {
      clearTimeout(pushTimer);
      syncError = "";
      try {
        const connection = await connect();
        if (!verified) {
          await connection.account.get();
          verified = true;
        }
        noteEdits();
        const changed = await pull(connection);
        if (!cloud.userId) return;
        if (changed) afterPull();
        await push(connection);
        cloud.syncedAt = Date.now();
        saveCloud();
      } catch (error) {
        if (error.code === 401 && await sessionIsOver()) {
          signedIn = verified = false;
          cloud.expired = true;
          saveCloud();
          syncError = "Tu sesión venció. Entra de nuevo: tu progreso sigue en este dispositivo.";
        } else {
          syncError = explainError(error);
          pushTimer = setTimeout(sync, RETRY_MS);
        }
      }
    })().finally(() => {
      syncing = null;
      renderAccount();
      // Si se cambió algo mientras se subía, queda para la próxima vuelta.
      if (signedIn && !syncError && changedKeys(rowsFromState()).length) cloudChanged();
    });
    renderAccount();
  }
  return syncing;
}

// Muestra lo que llegó de la nube sin interrumpir a quien está escribiendo.
function afterPull() {
  rebuildHistory();
  checkAchievements(true);
  writeState();
  noteEdits();
  const { review, reviewed, exercise } = session;
  const reviewGone = review && !reviewed && !(state.review[exercise.id] && state.review[exercise.id].due <= todayInSaoPaulo());
  if (reviewGone) { // ese repaso ya se hizo en otro dispositivo
    session = dailySession();
    renderSession();
    if (currentView === "ejercicio") location.hash = "practicar";
  } else if (!session.practice && session.date === todayInSaoPaulo() && !running && document.activeElement !== editor && exerciseForDate(session.date) !== exercise) {
    session = dailySession(); // en otro dispositivo ya se había elegido el de hoy
    renderSession();
  } else if (!reviewed && !running && document.activeElement !== editor && loadDraft() !== editor.value) {
    renderSession();
  }
  renderHeader();
  if (currentView === "practicar") renderLibrary();
  else if (currentView === "ruta") renderRuta();
  else if (currentView === "proyecto") renderProject(location.hash.split("/")[1]);
  else if (currentView === "historial") renderHistory();
}

// ===== Cuenta =====
const ownError = message => Object.assign(new Error(message), { own: true });
const sameEmail = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

async function sendCode(email) {
  // La sesión venció con cambios sin subir: entrar con otra cuenta los perdería.
  if (cloud.userId && !sameEmail(email, cloud.email) && pendingKeys(rowsFromState()).length) {
    throw ownError("Aquí hay progreso sin subir de " + cloud.email + ". Entra primero con ese correo.");
  }
  const { account } = await connect();
  const token = await account.createEmailToken({ userId: window.AppwriteSDK.ID.unique(), email });
  pendingToken = { id: token.$id, email };
}
async function enterCode(code) {
  const { account } = await connect();
  await account.createSession({ tokenId: pendingToken.id, secret: code });
  const user = await account.get();
  const email = user.email || pendingToken.email;
  if (cloud.userId && !sameEmail(cloud.email, email)) { // lo que hay aquí es de otra persona
    Object.assign(state, defaultState());
    writeState();
    session = dailySession();
    renderSession();
  }
  if (cloud.userId !== user.$id) cloud = Object.assign(emptyCloud(), { known: KNOWN });
  Object.assign(cloud, { userId: user.$id, email, expired: false });
  pendingToken = null;
  signedIn = verified = entering = true;
  seen = null;
  saveCloud();
  await sync();
  entering = false;
  if (signedIn && syncError) showToast(syncError);
}
// Al salir no queda nada en el dispositivo, así que antes tiene que estar todo
// en la nube. Si no se puede subir, la sesión sigue abierta.
async function signOut() {
  $("signOutBtn").disabled = true;
  try {
    await sync();
    if (signedIn && !syncError && pendingKeys(rowsFromState()).length) await sync(); // cambios durante la subida
    if (!signedIn) return;
    if (syncError) throw ownError(syncError);
    try {
      await api.account.deleteSession({ sessionId: "current" });
    } catch (error) {
      if (!await sessionIsOver()) throw error; // lo que importa es que haya terminado
    }
  } catch (error) {
    syncError = "No se cerró la sesión, para no perder tu progreso. " + explainError(error);
    renderAccount();
    return;
  } finally {
    $("signOutBtn").disabled = false;
  }
  clearTimeout(pushTimer);
  signedIn = false;
  cloud = emptyCloud();
  try {
    for (const key of ["cookieFallback", CLOUD_KEY, STATE_KEY, TUTOR_KEY]) localStorage.removeItem(key);
  } catch (e) { /* nada guardado */ }
  history.replaceState(null, "", location.pathname);
  location.reload();
}

// ===== Acceso =====
const isLocked = () => document.documentElement.classList.contains("is-locked");
function updateLock() {
  const lock = !signedIn || entering;
  if (lock === isLocked()) return;
  document.documentElement.classList.toggle("is-locked", lock);
  if (lock) {
    editor.blur();
    updateThemeColor();
  } else {
    route(); // la sección que pedía la dirección
    refreshEditor();
  }
  window.scrollTo(0, 0);
}

function renderAccount() {
  if (!CLOUD) return;
  showTutorButton();
  $("accountForm").hidden = signedIn || !!pendingToken;
  $("codeForm").hidden = signedIn || !pendingToken;
  if (pendingToken) $("codeText").textContent = "Escribe el código de 6 números que enviamos a " + pendingToken.email + ". Vence en 15 minutos; si no lo ves, revisa el correo no deseado.";
  $("accountEmail").textContent = cloud.email;
  $("syncBtn").disabled = !!syncing;
  let text = syncError;
  if (!text && syncing) text = entering ? "Cargando tu progreso…" : "Sincronizando…";
  if (!text && signedIn && cloud.syncedAt) {
    text = "Sincronizado a las " + new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit" }).format(new Date(cloud.syncedAt)) + ".";
  }
  for (const id of ["accountStatus", "gateStatus"]) {
    $(id).textContent = text;
    $(id).classList.toggle("is-error", !!syncError);
  }
  updateLock();
}
// Ejecuta la acción de un formulario con el botón bloqueado y muestra el error.
async function submitForm(form, action, explain) {
  const button = form.querySelector("[type=submit]");
  if (button.disabled) return;
  button.disabled = true;
  syncError = "";
  renderAccount();
  try {
    await action();
  } catch (error) {
    syncError = explain(error);
  }
  button.disabled = false;
  renderAccount();
}

function initCloud() {
  $("accountCard").hidden = !CLOUD;
  if (!CLOUD) return;
  $("accountForm").addEventListener("submit", e => {
    e.preventDefault();
    submitForm(e.target, async () => {
      await sendCode($("emailInput").value.trim());
      renderAccount();
      $("codeInput").focus();
    }, explainError);
  });
  $("codeForm").addEventListener("submit", e => {
    e.preventDefault();
    submitForm(e.target, async () => {
      await enterCode($("codeInput").value.replace(/\D/g, ""));
      $("codeInput").value = "";
    }, error => (error.code === 401 || error.code === 400 ? "El código no es correcto o ya venció. Revísalo o pide otro." : explainError(error)));
  });
  $("codeCancel").addEventListener("click", () => {
    pendingToken = null;
    syncError = "";
    renderAccount();
  });
  $("syncBtn").addEventListener("click", sync);
  $("signOutBtn").addEventListener("click", signOut);

  // Con sesión guardada, se sincroniza al abrir, al volver y al recuperar la red.
  signedIn = !!cloud.userId && !cloud.expired;
  $("emailInput").value = cloud.email;
  noteEdits();
  renderAccount();
  sync();
  window.addEventListener("online", sync);
  // Se entró o se salió en otra pestaña: esta empieza de nuevo.
  window.addEventListener("storage", e => {
    if (e.key !== null && e.key !== CLOUD_KEY) return;
    let other = null;
    try { other = JSON.parse(e.newValue); } catch (err) { /* sin sesión */ }
    const { userId, expired } = other || emptyCloud();
    if (userId === cloud.userId && !!expired === !!cloud.expired) return;
    outdated = true;
    signedIn = false;
    location.reload();
  });
  document.addEventListener("visibilitychange", () => {
    if (!signedIn) return;
    if (!document.hidden) {
      if (Date.now() - cloud.syncedAt > PULL_EVERY_MS) sync();
    } else {
      noteEdits();
      if (changedKeys(rowsFromState()).length) sync(); // antes de que se cierre
    }
  });
}
