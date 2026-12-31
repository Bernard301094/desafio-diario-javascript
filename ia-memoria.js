"use strict";
/* Memoria de la IA: analiza tu progreso real (FSRS, intentos, pistas, errores frecuentes,
   calibración y preferencias) para enviar un perfil compacto (~100 tokens) al Redactor IA,
   al Explicador y al Tutor. Vive en state.aiMemory, se sincroniza en perfil/yo y se puede
   ver, editar o borrar desde Progreso -> Memoria de la IA. */

const AI_GOALS = {
  general: "Práctica general equilibrada",
  entrevistas: "Entrevistas técnicas y lógica",
  frontend: "Frontend (HTML, CSS, React y TypeScript)",
  backend: "Backend (Node.js, Java y APIs)",
  datos: "Consultas y modelado con SQL"
};
const AI_STYLES = {
  conciso: "Directo y breve",
  equilibrado: "Claro y equilibrado",
  analogias: "Paso a paso con analogías cotidianas"
};
const AI_GOAL_LANGS = {
  general: ["js", "ts", "sql", "java", "html", "jsx"],
  entrevistas: ["js", "ts", "java", "sql"],
  frontend: ["jsx", "ts", "html", "css", "js"],
  backend: ["java", "node", "sql", "ts"],
  datos: ["sql", "js"]
};

function defaultAiMemory() {
  return { goal: "general", style: "equilibrado", notes: "", errors: {}, calibration: {}, recent: [], feedback: {} };
}
function cleanAiMemory(raw) {
  const base = defaultAiMemory();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  if (Object.hasOwn(AI_GOALS, raw.goal)) base.goal = raw.goal;
  if (Object.hasOwn(AI_STYLES, raw.style)) base.style = raw.style;
  if (typeof raw.notes === "string") base.notes = raw.notes.trim().slice(0, 160);
  if (raw.errors && typeof raw.errors === "object" && !Array.isArray(raw.errors)) {
    for (const [k, v] of Object.entries(raw.errors).slice(0, 24)) {
      if (typeof k === "string" && k.trim() && v && Number.isInteger(v.count) && v.count > 0) {
        base.errors[k.slice(0, 70)] = { count: Math.min(v.count, 99), last: Number(v.last) || Date.now(), lang: typeof v.lang === "string" ? v.lang.slice(0, 10) : "" };
      }
    }
  }
  if (raw.calibration && typeof raw.calibration === "object" && !Array.isArray(raw.calibration)) {
    for (const [lang, val] of Object.entries(raw.calibration)) {
      if (typeof lang === "string" && [-1, 0, 1].includes(val)) base.calibration[lang] = val;
    }
  }
  if (Array.isArray(raw.recent)) {
    base.recent = raw.recent
      .filter(r => r && typeof r.title === "string" && r.title.trim())
      .slice(0, 16)
      .map(r => ({ title: r.title.slice(0, 80), topic: typeof r.topic === "string" ? r.topic.slice(0, 40) : "", lang: typeof r.lang === "string" ? r.lang.slice(0, 10) : "js" }));
  }
  if (raw.feedback && typeof raw.feedback === "object" && !Array.isArray(raw.feedback)) {
    for (const [id, val] of Object.entries(raw.feedback).slice(0, 40)) {
      if (/^(?:facil|justo|dificil)$/.test(val)) base.feedback[id] = val;
    }
  }
  return base;
}
function ensureAiMemory() {
  state.aiMemory = cleanAiMemory(state.aiMemory);
  return state.aiMemory;
}

// ===== Captura automática de señales =====
function addAiErrorPattern(label, lang = "") {
  const clean = String(label || "").trim().slice(0, 70);
  if (!clean) return;
  const mem = ensureAiMemory();
  const prev = mem.errors[clean];
  mem.errors[clean] = { count: Math.min((prev ? prev.count : 0) + 1, 99), last: Date.now(), lang: lang || (prev ? prev.lang : "") };
  const keys = Object.keys(mem.errors);
  if (keys.length > 20) {
    keys.sort((a, b) => (mem.errors[b].count - mem.errors[a].count) || (mem.errors[b].last - mem.errors[a].last));
    for (const drop of keys.slice(20)) delete mem.errors[drop];
  }
  saveSoon();
}

function classifyErrorPattern(ex, out, broken) {
  const lang = ex.lang || "js";
  const langTag = { js: "JS", ts: "TS", sql: "SQL", java: "Java", html: "HTML", css: "CSS", jsx: "React", tsx: "React TS", node: "Node", dom: "DOM", git: "Git" }[lang] || "JS";
  if (broken && broken.length) {
    if (broken.some(m => /modifiq/i.test(m))) return "No mutar datos originales (" + langTag + ")";
    return "Reglas del enunciado en " + ex.topic;
  }
  if (out.status === "load-error") {
    const msg = String(out.message || "");
    if (/NullPointer/i.test(msg)) return "NullPointerException en Java";
    if (/syntax|sintaxis|esperaba|falta|unclosed|llave/i.test(msg)) return "Sintaxis en " + langTag;
    if (/no such column|no such table/i.test(msg)) return "Nombres de tablas o columnas en SQL";
    if (/GROUP BY|HAVING|aggregate/i.test(msg)) return "Agrupación GROUP BY / HAVING en SQL";
    return "Error al compilar o cargar (" + langTag + ")";
  }
  if (out.status === "timeout") return "Bucle infinito o condición de parada (" + langTag + ")";
  if (out.types && out.types.errors && out.types.errors.length) return "Tipos estrictos en " + langTag;
  const failedRow = (out.rows || []).find(r => r && !r.ok);
  if (failedRow && failedRow.error) {
    if (/NullPointer/i.test(failedRow.error)) return "NullPointerException en Java";
    if (/OutOfBounds/i.test(failedRow.error)) return "Índices fuera de rango en " + langTag;
    if (/undefined|null/i.test(failedRow.error)) return "Manejo de null / undefined en " + langTag;
  }
  if (failedRow && /orden/i.test(failedRow.problem || "")) return "Ordenamiento (ORDER BY) en SQL";
  if (ex.topic) return ex.topic + " (" + langTag + ")";
  return "";
}

function recordAiFailure(ex, out, broken = []) {
  if (!ex || !out) return;
  const pattern = classifyErrorPattern(ex, out, broken);
  if (pattern) addAiErrorPattern(pattern, ex.lang || "js");
}

function recordAiConcept(concept, lang = "") {
  if (typeof concept !== "string" || !concept.trim()) return;
  addAiErrorPattern(concept.trim(), lang || "js");
}

function recordAiSolved(ex) {
  if (!ex || !ex.title) return;
  const mem = ensureAiMemory();
  const lang = ex.lang || "js";
  mem.recent = [
    { title: ex.title.slice(0, 80), topic: (ex.topic || "").slice(0, 40), lang },
    ...mem.recent.filter(r => r.title !== ex.title)
  ].slice(0, 16);
}

function recordAiFeedback(ex, rating) {
  if (!ex || !ex.id || !/^(?:facil|justo|dificil)$/.test(rating)) return;
  const mem = ensureAiMemory();
  const lang = ex.lang || "js";
  mem.feedback[ex.id] = rating;
  mem.calibration[lang] = rating === "facil" ? 1 : rating === "dificil" ? -1 : 0;
  saveState();
  renderAiMemoryPanel();
}

// ===== Análisis de dominio y recomendaciones =====
const DIFF_ORDER = ["Fácil", "Media", "Difícil"];
function analyzeLearningProfile(targetLang = "") {
  const mem = ensureAiMemory();
  const topicStats = new Map();
  const langStats = new Map();
  const all = [...EXERCISES, ...(Array.isArray(state.aiExercises) ? state.aiExercises : [])];

  for (const ex of all) {
    const lang = ex.lang || "js";
    const solved = !!state.solved[ex.id];
    const runs = state.runs[ex.id] || 0;
    const first = !!state.firstTry[ex.id];
    const clean = !!state.noHints[ex.id];
    if (!solved && !runs) continue;

    if (!langStats.has(lang)) langStats.set(lang, { solved: 0, easy: 0, med: 0, hard: 0, first: 0, clean: 0, runs: 0 });
    const ls = langStats.get(lang);
    ls.runs += runs;
    if (solved) {
      ls.solved++;
      if (ex.difficulty === "Fácil") ls.easy++;
      else if (ex.difficulty === "Media") ls.med++;
      else ls.hard++;
      if (first) ls.first++;
      if (clean) ls.clean++;
    }

    const topicKey = ex.topic || "General";
    if (!topicStats.has(topicKey)) topicStats.set(topicKey, { topic: topicKey, lang, solved: 0, struggled: 0, clean: 0, score: 0 });
    const ts = topicStats.get(topicKey);
    if (solved) {
      ts.solved++;
      if (first && clean) { ts.clean++; ts.score += 2; }
      else if (runs >= 3 || !clean) { ts.struggled++; ts.score -= 1.5; }
      else ts.score += 0.5;
    } else if (runs >= 2) {
      ts.struggled++;
      ts.score -= 2;
    }
    const memEntry = state.memory && state.memory[ex.id];
    if (memEntry) {
      const parts = String(memEntry).split("|"), difficulty = Number(parts[1]) || 5, stability = Number(parts[0]) || 1;
      if (difficulty >= 7 || stability < 2) ts.score -= 1;
    }
  }

  const topics = [...topicStats.values()].filter(t => !targetLang || t.lang === targetLang);
  const weak = topics.filter(t => t.score < 0 || t.struggled > 0).sort((a, b) => a.score - b.score).slice(0, 3).map(t => t.topic);
  const strong = topics.filter(t => t.solved >= 2 && t.score >= 2).sort((a, b) => b.score - a.score).slice(0, 3).map(t => t.topic);

  // Nivel inferido para targetLang (o global)
  const stat = langStats.get(targetLang || "js") || { solved: 0, med: 0, hard: 0, first: 0 };
  let diffIdx = stat.hard >= 2 || (stat.med >= 4 && stat.first / Math.max(1, stat.solved) >= 0.7) ? 2 : stat.solved >= 3 || stat.med >= 1 ? 1 : 0;
  const shift = mem.calibration[targetLang || "js"] || 0;
  diffIdx = Math.max(0, Math.min(2, diffIdx + shift));

  const errEntries = Object.entries(mem.errors)
    .sort((a, b) => {
      const aMatch = targetLang && a[1].lang === targetLang ? 1 : 0;
      const bMatch = targetLang && b[1].lang === targetLang ? 1 : 0;
      return (bMatch - aMatch) || (b[1].count - a[1].count) || (b[1].last - a[1].last);
    })
    .slice(0, 4);

  return {
    langStats,
    level: DIFF_ORDER[diffIdx],
    strong,
    weak,
    errors: errEntries.map(([name, info]) => ({ name, count: info.count, lang: info.lang })),
    recent: mem.recent.slice(0, 10)
  };
}

function recommendNextAiExercise() {
  const mem = ensureAiMemory();
  const preferred = AI_GOAL_LANGS[mem.goal] || AI_GOAL_LANGS.general;
  const supported = new Set(AI_LANGS.map(l => l.id));
  const topErr = Object.entries(mem.errors).sort((a, b) => (b[1].count - a[1].count) || (b[1].last - a[1].last))[0];
  let lang = topErr && supported.has(topErr[1].lang) ? topErr[1].lang : preferred[0];
  if (!supported.has(lang)) lang = "js";
  const profile = analyzeLearningProfile(lang);
  const focus = (topErr && topErr[1].lang === lang ? topErr[0] : "") || profile.weak[0] || "";
  const reason = focus
    ? "Refuerza «" + focus + "» en " + (AI_LANG_NAMES[lang] || lang) + " (" + profile.level + ")"
    : "Siguiente paso recomendado en " + (AI_LANG_NAMES[lang] || lang) + " (" + profile.level + ") según tu objetivo";
  return { lang, difficulty: profile.level, topic: focus, reason };
}

// Resumen compacto (~80-120 tokens) que se envía al servidor de IA.
function buildAiMemoryPayload(targetLang = "") {
  const mem = ensureAiMemory();
  const lang = targetLang || "js";
  const profile = analyzeLearningProfile(lang);
  const out = {};
  if (mem.goal && mem.goal !== "general") out.objetivo = AI_GOALS[mem.goal];
  if (mem.style) out.estilo = mem.style;
  if (mem.notes) out.notas = mem.notes;
  if (profile.level) out.nivel = profile.level;
  if (profile.strong.length) out.fuertes = profile.strong;
  if (profile.weak.length) out.debiles = profile.weak;
  if (profile.errors.length) out.errores = profile.errors.map(e => e.name + (e.count > 1 ? " (" + e.count + "x)" : ""));
  if (profile.recent.length) out.recientes = profile.recent.slice(0, 8).map(r => r.title);
  return out;
}

// ===== Panel visible y editable en Progreso =====
function renderAiMemoryPanel() {
  const summary = $("aiMemSummary"), chips = $("aiMemErrors"), goal = $("aiMemGoal"), notes = $("aiMemNotes");
  if (!summary || !chips || !goal || !notes) return;
  const mem = ensureAiMemory();
  const profile = analyzeLearningProfile("");
  goal.value = mem.goal;
  notes.value = mem.notes;
  const styleRadio = document.querySelector('#aiMemStyle input[value="' + mem.style + '"]');
  if (styleRadio) styleRadio.checked = true;

  const facts = [];
  if (profile.strong.length) facts.push("Fuerte en: " + profile.strong.join(", "));
  if (profile.weak.length) facts.push("A reforzar: " + profile.weak.join(", "));
  const cal = Object.entries(mem.calibration).filter(([, v]) => v !== 0).map(([l, v]) => (AI_LANG_NAMES[l] || l) + (v > 0 ? " (+retador)" : " (+suave)"));
  if (cal.length) facts.push("Calibración: " + cal.join(", "));
  if (mem.recent.length) facts.push("Recuerda " + mem.recent.length + (mem.recent.length === 1 ? " ejercicio reciente" : " ejercicios recientes") + " para no repetir");
  summary.textContent = facts.length ? facts.join(" · ") + "." : "A medida que practiques, la IA recordará tus puntos flojos, tus errores frecuentes y lo que ya resolviste.";

  const errList = Object.entries(mem.errors).sort((a, b) => b[1].count - a[1].count).slice(0, 8);
  chips.hidden = !errList.length;
  chips.replaceChildren(...errList.map(([name, info]) => {
    const btn = actionButton(name + " (" + info.count + "×) ×", "ai-mem-chip", () => {
      delete mem.errors[name];
      saveState();
      renderAiMemoryPanel();
      showToast("Patrón olvidado.");
    });
    btn.setAttribute("aria-label", "Olvidar " + name);
    return btn;
  }));
}

function initAiMemoryUi() {
  ensureAiMemory();
  const goal = $("aiMemGoal"), notes = $("aiMemNotes"), style = $("aiMemStyle"), clear = $("aiMemClear");
  if (!goal) return;
  goal.addEventListener("change", () => {
    ensureAiMemory().goal = goal.value;
    saveState();
    renderAiMemoryPanel();
    showToast("Objetivo de IA actualizado.");
  });
  style.addEventListener("change", e => {
    if (!e.target || e.target.name !== "aiMemStyle") return;
    ensureAiMemory().style = e.target.value;
    saveState();
    showToast("Estilo de explicaciones actualizado.");
  });
  notes.addEventListener("input", () => {
    ensureAiMemory().notes = notes.value.trim().slice(0, 160);
    saveSoon();
  });
  clear.addEventListener("click", () => {
    const prev = structuredClone(ensureAiMemory());
    state.aiMemory = defaultAiMemory();
    saveState();
    renderAiMemoryPanel();
    showToast("Memoria de la IA reiniciada.", "Deshacer", () => {
      state.aiMemory = prev;
      saveState();
      renderAiMemoryPanel();
    });
  });
  renderAiMemoryPanel();
}
