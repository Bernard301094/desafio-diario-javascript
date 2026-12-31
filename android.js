"use strict";
/* Lo propio de la app de Android (el APK, hecho con Capacitor). En la web solo se
   usa isNativeApp(). El APK lleva la app dentro, así que funciona sin conexión,
   pero no se renueva solo como la página. Por eso aquí se piden a GitHub:
   - los desafíos nuevos ya aprobados, que se ven al abrir la app la próxima vez;
   - si hay un APK más nuevo, para avisar.
   Este archivo se carga justo después de exercises-ia.js. */

const isNativeApp = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

const ANDROID_KEY = "desafio-diario-android";
const REPO = "Bernard301094/desafio-diario-javascript";
const NEWS_URL = "https://raw.githubusercontent.com/" + REPO + "/main/exercises-ia.js";
const RELEASE_URL = "https://api.github.com/repos/" + REPO + "/releases/latest";
// El archivo lleva su versión en el nombre: compila-1.35.apk (.github/workflows/apk.yml).
const apkUrl = build => "https://github.com/" + REPO + "/releases/download/apk-" + build + "/compila-1." + build + ".apk";
const APP_BUILD = (window.APP_CONFIG && window.APP_CONFIG.build) || 0;
const NEWS_EVERY_MS = 12 * 3600000;

// build: APK que guardó los datos; items: ejercicios recibidos; latest: último APK
// publicado; told: el último del que se avisó.
let news = { build: APP_BUILD, items: null, checkedAt: 0, latest: 0, told: 0 };
if (isNativeApp()) {
  try { news = Object.assign(news, JSON.parse(localStorage.getItem(ANDROID_KEY))); } catch (e) { /* primera vez */ }
  // Al instalar otro APK manda lo que trae dentro, hasta la próxima consulta.
  if (news.build !== APP_BUILD) Object.assign(news, { build: APP_BUILD, items: null, checkedAt: 0 });
  if (news.items && validNews(news.items)) applyNews(news.items);
}
function saveNews() {
  try { localStorage.setItem(ANDROID_KEY, JSON.stringify(news)); } catch (e) { /* sin espacio: se pedirá otra vez */ }
}

// ===== Desafíos nuevos =====
// El archivo se lee como datos: nunca se ejecuta.
function parseNews(text) {
  const start = text.indexOf("EXERCISES.push(...[");
  return JSON.parse(text.slice(start + "EXERCISES.push(...".length, text.lastIndexOf("]") + 1));
}
// Los ejercicios solo se agregan al final: si falta o cambia de lugar alguno de los
// que ya hay, el calendario sería otro y se descarta todo.
function validNews(items) {
  const text = (e, fields) => fields.every(f => typeof e[f] === "string" && e[f]);
  const own = new Set(EXERCISES.filter(e => e.origen !== "ia").map(e => e.id));
  const current = EXERCISES.filter(e => e.origen === "ia");
  return Array.isArray(items)
    && current.every((e, i) => items[i] && items[i].id === e.id)
    && new Set(items.map(e => e && e.id)).size === items.length
    && items.every(e => e && e.origen === "ia" && !own.has(e.id) && /^[a-z0-9-]+$/.test(e.id)
      && text(e, ["title", "topic", "description", "starter", "explanation", "solution"])
      // Los que no son de JavaScript o TypeScript no tienen función ni ejemplo.
      && (/^(?:sql|java|html|css)$/.test(e.lang) ? e.fn === "" && e.example === "" : text(e, ["fn", "example"]))
      && (!e.varianteDe || own.has(e.varianteDe))
      && ["Fácil", "Media", "Difícil"].includes(e.difficulty) && /^\d{4}-\d\d-\d\d$/.test(e.since)
      && Array.isArray(e.hints) && Array.isArray(e.tests) && e.tests.length > 0);
}
function applyNews(items) {
  const first = EXERCISES.findIndex(e => e.origen === "ia");
  const count = EXERCISES.filter(e => e.origen === "ia").length;
  EXERCISES.splice(first < 0 ? EXERCISES.length : first, count, ...items);
}

let checkingNews = false;
async function checkNews() {
  if (checkingNews || document.hidden || Math.abs(Date.now() - news.checkedAt) < NEWS_EVERY_MS) return;
  checkingNews = true;
  try {
    const [file, release] = await Promise.all([fetch(NEWS_URL, { cache: "no-store" }), fetch(RELEASE_URL, { cache: "no-store" })]);
    if (file.ok) {
      let items = null;
      try { items = parseNews(await file.text()); } catch (e) { /* formato desconocido: queda lo que había */ }
      if (validNews(items)) news.items = items;
    }
    if (release.ok) {
      const match = /^apk-(\d+)$/.exec((await release.json()).tag_name);
      if (match) news.latest = Number(match[1]);
    }
    news.checkedAt = Date.now();
    saveNews();
    showUpdate();
  } catch (e) { /* sin conexión: se intenta al volver a la app */ }
  checkingNews = false;
}

// ===== Versión nueva de la app =====
function showUpdate() {
  const available = news.latest > APP_BUILD;
  $("updateCard").hidden = !available;
  if (available) {
    $("updateLink").href = apkUrl(news.latest);
    $("updateVersion").textContent = "1." + news.latest;
  }
  if (!available || news.told === news.latest || isLocked()) return;
  news.told = news.latest;
  saveNews();
  showToast("Hay una versión nueva de la app: 1." + news.latest + ".", "Ver", () => {
    location.hash = "historial";
    setTimeout(() => $("updateCard").scrollIntoView({ block: "center" }), 100);
  });
}

// ===== Barras del sistema =====
// La hora y los iconos van en oscuro sobre fondo claro, y al revés, según el tema
// elegido en la app, que puede no ser el del teléfono.
function updateSystemBars(top, bottom) {
  const bars = isNativeApp() && window.Capacitor.Plugins && window.Capacitor.Plugins.SystemBars;
  if (!bars) return;
  const style = hex => {
    const n = parseInt(hex.slice(1), 16);
    return (n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114 > 128000 ? "LIGHT" : "DARK";
  };
  bars.setStyle({ bar: "StatusBar", style: style(top) });
  bars.setStyle({ bar: "NavigationBar", style: style(bottom) });
}

function initAndroid() {
  if (!isNativeApp()) return;
  const app = window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  // El botón "atrás" recorre las secciones; en la primera, deja la app en segundo plano.
  if (app) app.addListener("backButton", ({ canGoBack }) => {
    const open = document.querySelector("dialog[open]");
    if (open) open.close();
    else if (document.body.classList.contains("is-console") && typeof closeConsole === "function") closeConsole();
    else if (document.body.classList.contains("is-ide") && typeof closeIde === "function") closeIde();
    else if (canGoBack) history.back();
    else app.minimizeApp();
  });
  document.addEventListener("visibilitychange", checkNews);
  showUpdate();
  checkNews();
}
