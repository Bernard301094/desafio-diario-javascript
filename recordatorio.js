"use strict";
/* Recordatorio diario, solo en la app de Android. Son avisos del propio teléfono,
   programados uno por uno: por eso funcionan sin conexión. El de hoy lleva el título
   del desafío; los siguientes no, porque dependen de lo que estudies. Se vuelven a programar al abrir la app, al salir y al completar el
   desafío, así el de hoy no aparece si ya está hecho. */

const REMINDER_KEY = "desafio-diario-recordatorio";
// Cada día la primera semana; después más espaciados, y al final ninguno.
const REMINDER_DAYS = [0, 1, 2, 3, 4, 5, 6, 7, 10, 13, 17, 21];
let reminder = { on: false, time: "20:00", chosen: false };
try { reminder = Object.assign(reminder, JSON.parse(localStorage.getItem(REMINDER_KEY))); } catch (e) { /* primera vez */ }

const notifier = () => (isNativeApp() && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
function saveReminder() {
  try { localStorage.setItem(REMINDER_KEY, JSON.stringify(reminder)); } catch (e) { /* sin persistencia */ }
}

function reminderList(now = new Date()) {
  const today = todayInSaoPaulo(), [hour, minute] = reminder.time.split(":").map(Number);
  const streak = streakInfo(today).current;
  return REMINDER_DAYS.map((days, i) => {
    const date = shiftDate(today, days);
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour, minute);
    const due = QUESTIONS.filter(q => state.quiz[q.key] && quizRecord(q.key).due <= date).length;
    const extra = due ? " Además, tienes " + (due === 1 ? "una pregunta" : Math.min(due, SESSION_SIZE) + " preguntas") + " para repasar." : "";
    const start = days <= 1 && streak > 1 && !state.completed[date] ? "Llevas " + streak + " días seguidos." : "Con unos minutos alcanza.";
    return {
      id: i + 1, date, title: days ? "Tu desafío de hoy está listo" : "Desafío de hoy: " + exerciseForDate(date).title, body: start + extra,
      channelId: "recordatorio", schedule: { at, allowWhileIdle: true }
    };
  }).filter(n => n.schedule.at > now && !state.completed[n.date]);
}

// De a una: dos programaciones a la vez podrían dejar avisos repetidos.
let planning = Promise.resolve();
function planReminders() {
  const plugin = notifier();
  if (!plugin) return planning;
  return planning = planning.then(async () => {
    await plugin.cancel({ notifications: REMINDER_DAYS.map((_, i) => ({ id: i + 1 })) });
    if (!reminder.on || isLocked()) return;
    if ((await plugin.checkPermissions()).display !== "granted") return;
    await plugin.createChannel({ id: "recordatorio", name: "Recordatorio diario", importance: 3 });
    const notifications = reminderList().map(({ date, ...n }) => n);
    if (notifications.length) await plugin.schedule({ notifications });
  }).catch(error => { $("reminderStatus").textContent = "No se pudo programar el aviso: " + error.message; });
}

async function setReminder(on) {
  const plugin = notifier();
  if (!plugin) return;
  $("reminderStatus").textContent = "";
  if (on) {
    let { display } = await plugin.checkPermissions();
    if (display !== "granted") ({ display } = await plugin.requestPermissions());
    if (display !== "granted") {
      on = false;
      $("reminderStatus").textContent = "Android tiene bloqueados los avisos de esta app. Actívalos en Ajustes, Aplicaciones, Compila, Notificaciones, y vuelve a elegir «Sí».";
    }
  }
  reminder.on = on;
  reminder.chosen = true;
  saveReminder();
  renderReminder();
  await planReminders();
}
function renderReminder() {
  $("reminderPicker").querySelector("[value=" + (reminder.on ? "si" : "no") + "]").checked = true;
  $("reminderTime").querySelector("span").textContent = reminder.time;
  $("reminderTimeRow").hidden = !reminder.on;
}
// Junto al desafío completado, hasta que elijas sí o no.
function offerReminder(box) {
  if (!notifier() || reminder.chosen) return;
  const button = actionButton("Avisarme los días que se me pase", "btn", async () => {
    await setReminder(true);
    location.hash = "historial";
    setTimeout(() => $("reminderCard").scrollIntoView({ block: "center" }), 100);
  });
  box.append(button);
}

// ===== Elegir la hora =====
/* Dos ruedas, una de horas y otra de minutos (de 5 en 5). Los valores se repiten varias
   veces y, cuando la rueda se detiene, vuelve a la vuelta del medio: parece no terminar. */
const WHEEL_ROW = 52, WHEEL_TURNS = 7;
function makeWheel(wheel, values, onPick) {
  const middle = values.length * Math.floor(WHEEL_TURNS / 2);
  let current = -1, settle = 0;
  const position = () => Math.round(wheel.scrollTop / WHEEL_ROW);
  wheel.replaceChildren(...Array.from({ length: values.length * WHEEL_TURNS }, (_, i) => {
    const row = node("span", "", values[i % values.length]);
    row.addEventListener("click", () => wheel.scrollTo({ top: i * WHEEL_ROW, behavior: calmMotion.matches ? "auto" : "smooth" }));
    return row;
  }));
  const mark = () => {
    const at = position();
    if (at === current) return;
    if (wheel.children[current]) wheel.children[current].classList.remove("is-on");
    const changed = current >= 0 && at % values.length !== current % values.length;
    current = at;
    if (!wheel.children[at]) return;
    wheel.children[at].classList.add("is-on");
    wheel.setAttribute("aria-valuenow", Number(values[at % values.length]));
    wheel.setAttribute("aria-valuetext", values[at % values.length]);
    if (changed) buzz("tick");
    onPick();
  };
  wheel.addEventListener("scroll", () => {
    mark();
    clearTimeout(settle);
    settle = setTimeout(() => {
      const home = middle + position() % values.length;
      if (position() !== home) wheel.scrollTop = home * WHEEL_ROW;
    }, 180);
  });
  wheel.addEventListener("keydown", e => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    wheel.scrollTop = (position() + step) * WHEEL_ROW;
  });
  return {
    value: () => values[position() % values.length],
    set(value) {
      wheel.scrollTop = (middle + values.indexOf(value)) * WHEEL_ROW;
      mark();
    }
  };
}
function initTimeSheet() {
  const sheet = $("timeSheet"), two = n => String(n).padStart(2, "0");
  let hours = null, minutes = null;
  const picked = () => hours.value() + ":" + minutes.value();
  const paint = () => { if (hours && minutes) $("timeSave").textContent = "Avisarme a las " + picked(); };
  hours = makeWheel($("hourWheel"), Array.from({ length: 24 }, (_, i) => two(i)), paint);
  minutes = makeWheel($("minuteWheel"), Array.from({ length: 12 }, (_, i) => two(i * 5)), paint);
  initSheet(sheet);
  $("reminderTime").addEventListener("click", () => {
    const [hour, minute] = reminder.time.split(":");
    sheet.showModal();
    hours.set(hour);
    minutes.set(two(Math.min(55, Math.round(minute / 5) * 5)));
    paint();
  });
  $("timeSave").addEventListener("click", () => {
    reminder.time = picked();
    saveReminder();
    renderReminder();
    planReminders();
    buzz("tap");
    sheet.close();
  });
}

function initReminder() {
  const plugin = notifier();
  $("reminderCard").hidden = !plugin;
  if (!plugin) return;
  renderReminder();
  $("reminderPicker").addEventListener("change", e => setReminder(e.target.value === "si"));
  initTimeSheet();
  plugin.addListener("localNotificationActionPerformed", () => { location.hash = "hoy"; });
  document.addEventListener("visibilitychange", planReminders);
  planReminders();
}
