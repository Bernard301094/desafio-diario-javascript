"use strict";
/* Color y movimiento. Cada sección y cada etapa tiene su
   papel, y lo que se mueve responde a algo que hiciste. Con "reducir movimiento"
   en el teléfono, todo cambia sin animación. */

const calmMotion = matchMedia("(prefers-reduced-motion: reduce)");
const EASE_OUT = "cubic-bezier(.2,.8,.2,1)";

// ===== Papeles =====
const STAGE_PAPER = { html: "coral", js: "hoja", ts: "cielo", react: "agua", node: "menta", sql: "rosa", oficio: "lima", git: "mandarina", java: "lila" };
const VIEW_PAPER = { hoy: "hoja", practicar: "menta", ruta: "rosa", historial: "lila", entrenar: "menta", cuaderno: "cielo", nota: "cielo", cursos: "rosa" };
const stageOfTopic = topic => RUTA.find(stage => stage.topics.includes(topic));
const paperOfStage = stage => STAGE_PAPER[stage ? stage.id : "js"];
const projectStage = project => RUTA.find(stage => (stage.projects || []).includes(project.id));
function paperOfExercise(exercise) {
  if (exercise.project) return paperOfStage(projectStage(exercise.project));
  const topic = TOPIC_BY_EXERCISE.get(exercise.id) || TOPIC_BY_EXERCISE.get(exercise.varianteDe) || TOPIC_BY_EXERCISE.get(exercise.original);
  return paperOfStage(topic && stageOfTopic(topic));
}

// ===== Vibración =====
const BUZZ_KEY = "desafio-diario-vibrar";
const BUZZ = { tick: 4, tap: 8, right: 18, wrong: [30, 50, 30], win: [20, 60, 20, 60, 60] };
let buzzOn = true;
try { buzzOn = localStorage.getItem(BUZZ_KEY) !== "no"; } catch (e) { /* sin preferencias */ }
function buzz(kind) {
  if (buzzOn && navigator.vibrate) navigator.vibrate(BUZZ[kind]);
}

// ===== Entradas =====
// Las secciones se corren hacia el lado de la pestaña que tocaste; lo que se abre
// (una lección, un ejercicio) entra por la derecha y al volver sale por la izquierda.
const VIEW_ORDER = ["hoy", "practicar", "ruta", "historial"];
const depth = view => (VIEW_ORDER.includes(view) ? 0 : view === "ejercicio" ? 2 : 1);
function direction(from, to) {
  if (depth(from) !== depth(to)) return depth(to) > depth(from) ? 1 : -1;
  return Math.sign(VIEW_ORDER.indexOf(to) - VIEW_ORDER.indexOf(from)) || 1;
}
function slideIn(element, side) {
  if (calmMotion.matches || !element.animate) return;
  element.animate([{ transform: "translateX(" + side * 36 + "px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: EASE_OUT });
}

// ===== La hoja que se arranca =====
// La primera vez que abres cada día, la hoja anterior todavía está encima.
const LEAF_KEY = "desafio-diario-hoja";
function turnLeaf() {
  const today = todayInSaoPaulo();
  let last = null;
  try {
    last = localStorage.getItem(LEAF_KEY);
    localStorage.setItem(LEAF_KEY, today);
  } catch (e) { return; }
  if (!last && state.history.length) last = shiftDate(today, -1); // la primera vez, para quien ya la usaba
  if (last && last < today) tearLeaf(last);
}
function tearLeaf(date) {
  if (calmMotion.matches) return;
  const leaf = $("leaf"), old = leaf.cloneNode(true);
  const set = (id, options, before = "") => {
    old.querySelector("#" + id).textContent = before + new Intl.DateTimeFormat("es", { timeZone: "UTC", ...options }).format(new Date(dayNumber(date) * 86400000));
  };
  set("dayNumber", { day: "numeric" });
  set("dayName", { weekday: "long" });
  set("monthName", { month: "long" }, "de ");
  old.querySelector("#dayStamp").hidden = !state.completed[date];
  renderWeek(old.querySelector("#weekStrip"), date, streakInfo(date));
  for (const element of [old, ...old.querySelectorAll("[id]")]) element.removeAttribute("id");
  const torn = node("div", "torn", old); // la sombra va en otro elemento: así la hoja puede girar sin cortarla
  torn.setAttribute("aria-hidden", "true");
  leaf.after(torn);
  torn.animate([
    { transform: "none", easing: "ease-out" },
    { transform: "rotate(-2.5deg) translateY(8px)", offset: .28, easing: "cubic-bezier(.5,0,.9,.5)" },
    { transform: "translate(-12vw, 115vh) rotate(-34deg)" }
  ], { duration: 1150, delay: 420, fill: "both" }).finished.catch(() => {}).then(() => torn.remove());
}

// ===== Papelitos =====
// Piezas pequeñas de todos los colores, desde el lugar del resultado.
function punchConfetti(origin, amount = 34) {
  if (calmMotion.matches) return;
  const { left, top, width } = origin.getBoundingClientRect();
  const layer = node("div", "chads");
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < amount; i++) {
    const chad = node("i", "paper-" + ["hoja", "coral", "cielo", "agua", "menta", "lila", "rosa", "lima", "mandarina"][i % 9]);
    const x = left + width * (.1 + .8 * Math.random()), size = 9 + Math.random() * 9;
    Object.assign(chad.style, { left: x + "px", top: Math.min(top, innerHeight * .7) + "px", width: size + "px", height: size + "px" });
    layer.append(chad);
    const drift = (Math.random() - .5) * 180, up = 90 + Math.random() * 190;
    chad.animate([
      { transform: "translate(0,0) scale(.3)", easing: "cubic-bezier(.1,.7,.4,1)" },
      { transform: `translate(${drift * .6}px,${-up}px) rotateX(${Math.random() * 360}deg)`, offset: .32, easing: "cubic-bezier(.5,0,.8,.6)" },
      { transform: `translate(${drift}px,${innerHeight * .75}px) rotateX(${540 + Math.random() * 720}deg)`, opacity: 1 }
    ], { duration: 1500 + Math.random() * 900, delay: Math.random() * 120, fill: "both" });
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 2700);
}

// Un panel se cierra con su botón, tocando fuera o arrastrando la cabecera hacia abajo.
function initSheet(sheet) {
  sheet.querySelector(".sheet-close").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });
  let from = null;
  const head = sheet.querySelector("header");
  head.addEventListener("pointerdown", e => { if (!e.target.closest("button")) { from = e.clientY; head.setPointerCapture(e.pointerId); } });
  head.addEventListener("pointermove", e => { if (from !== null) sheet.style.translate = "0 " + Math.max(0, e.clientY - from) + "px"; });
  const drop = e => {
    if (from === null) return;
    const far = e.clientY - from > 90;
    from = null;
    sheet.style.translate = "";
    if (far) sheet.close();
  };
  head.addEventListener("pointerup", drop);
  head.addEventListener("pointercancel", drop);
}

// ===== Selector de temas =====
// Reemplaza la lista del sistema. El <select> sigue siendo quien guarda el valor.
function initTopicSheet() {
  const select = $("filterTopic"), sheet = $("topicSheet");
  let shown = null; // etapa que se ve
  const paint = () => {
    const option = select.selectedOptions[0], value = select.value;
    const stage = value.startsWith("etapa-") ? RUTA[value.slice(6)] : stageOfTopic(TOPICS.find(t => t.id === value));
    $("topicButton").querySelector("span").textContent = option.textContent;
    $("topicButton").dataset.paper = stage ? paperOfStage(stage) : "menta";
    return stage;
  };
  const choose = value => {
    buzz("tap");
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    sheet.close();
  };
  function row(title, value, ids) {
    const done = solvedCount(ids);
    const ring = node("i", "ring");
    ring.style.setProperty("--part", (done / ids.length) * 100 + "%");
    if (done === ids.length) ring.classList.add("is-full");
    ring.innerHTML = CHECK_ICON;
    const button = actionButton("", "", () => choose(value));
    button.append(ring, node("span", "", title), node("small", "", done + " de " + ids.length));
    if (select.value === value) button.setAttribute("aria-current", "true");
    return node("li", "", button);
  }
  function show(stage) {
    shown = stage;
    for (const tab of $("topicStages").children) tab.setAttribute("aria-pressed", String(tab.stage === stage));
    sheet.dataset.paper = paperOfStage(stage);
    const topics = stage.topics.filter(t => (t.exercises || []).length);
    $("topicList").replaceChildren(
      row("Todo " + stage.stage.split(" · ")[1], "etapa-" + RUTA.indexOf(stage), topics.flatMap(t => t.exercises)),
      ...topics.map(t => row(t.title, t.id, t.exercises)));
    $("topicList").scrollTop = 0;
  }
  $("topicStages").replaceChildren(...RUTA.map(stage => {
    const tab = actionButton(stage.stage.split(" · ")[1], "", () => {
      const side = Math.sign(RUTA.indexOf(stage) - RUTA.indexOf(shown));
      if (!side) return;
      show(stage);
      slideIn($("topicList"), side);
      tab.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    });
    tab.stage = stage;
    tab.dataset.paper = paperOfStage(stage);
    return tab;
  }));
  $("topicButton").addEventListener("click", () => {
    show(paint() || firstStage());
    $("topicNew").hidden = !newTopic().exercises.length;
    sheet.showModal();
    const tab = [...$("topicStages").children].find(t => t.stage === shown);
    tab.scrollIntoView({ inline: "center", block: "nearest" });
  });
  $("topicAll").addEventListener("click", () => choose(""));
  $("topicNew").addEventListener("click", () => choose("nuevos"));
  initSheet(sheet);
  select.addEventListener("change", paint);
  paint();
}

function initLife() {
  initTopicSheet();
  const picker = $("buzzPicker");
  picker.hidden = !navigator.vibrate;
  picker.querySelector("[value=" + (buzzOn ? "si" : "no") + "]").checked = true;
  picker.addEventListener("change", e => {
    buzzOn = e.target.value === "si";
    try { localStorage.setItem(BUZZ_KEY, buzzOn ? "si" : "no"); } catch (err) { /* sin persistencia */ }
    buzz("right");
  });
}
