// Verifica los ejercicios con el motor de tests de la propia app, en un navegador
// sin red. Uso: npm run verificar [-- id-1 id-2 …]
// Necesita: npm install --no-save playwright-core, y Chrome instalado (o su ruta
// en CHROME_PATH).
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";
import { leerApp, raiz } from "./catalogo.mjs";

const { ejercicios } = leerApp();
const pedidos = process.argv.slice(2);
const lista = pedidos.length ? ejercicios.filter(e => pedidos.includes(e.id)) : ejercicios;
const problemas = [], avisos = [];
const mal = (e, texto) => problemas.push(e.id + ": " + texto);

// ===== Formato =====
const CAMPOS = new Set("id title topic difficulty fn description example starter hints explanation solution tests async rules since lang html typeTests preview previewSetup retirado varianteDe origen".split(" "));
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const ids = new Set();
for (const e of ejercicios) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id) || e.id.length > 64) mal(e, "id no válido");
  if (ids.has(e.id)) mal(e, "id repetido");
  ids.add(e.id);
  for (const campo of Object.keys(e)) if (!CAMPOS.has(campo)) mal(e, "campo desconocido " + campo);
  // Los del DOM actúan sobre una página: no tienen función ni ejemplo de llamada.
  for (const campo of ["title", "topic", "description", "starter", "explanation", "solution"].concat(e.lang === "dom" ? [] : ["fn", "example"])) {
    if (typeof e[campo] !== "string" || !e[campo].trim()) mal(e, "falta " + campo);
  }
  if (!["Fácil", "Media", "Difícil"].includes(e.difficulty)) mal(e, "dificultad no válida");
  if (!Array.isArray(e.hints) || e.hints.length !== 3) mal(e, "tiene que haber 3 pistas");
  if (!Array.isArray(e.tests) || !e.tests.length) mal(e, "no tiene tests");
  for (const campo of ["since", "retirado"]) if (e[campo] !== undefined && !FECHA.test(e[campo])) mal(e, campo + " no es una fecha");
  for (const regla of e.rules || []) if (!["forbid", "require", "loop", "no-mutate"].includes(regla.type) || !regla.message) mal(e, "regla no válida");
}

// ===== Ejecución =====
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/json" };
const navegador = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
const contexto = await navegador.newContext({ serviceWorkers: "block" });
// Solo existen los archivos del repositorio: el código no puede salir a internet.
await contexto.route("**/*", async ruta => {
  const url = new URL(ruta.request().url());
  if (url.hostname !== "app.test") return ruta.abort();
  const nombre = normalize(decodeURIComponent(url.pathname)).replace(/^\/$/, "/index.html");
  try {
    await ruta.fulfill({ body: await readFile(join(raiz, nombre)), contentType: TIPOS[extname(nombre)] || "application/octet-stream" });
  } catch { await ruta.fulfill({ status: 404 }); }
});
const pagina = await contexto.newPage();
await pagina.goto("http://app.test/");

// Corre dentro de la app: usa runExercise() y brokenRules() de app.js.
await pagina.evaluate(() => {
  window.aprueba = async (id, code) => {
    const ex = EXERCISE_BY_ID.get(id);
    const out = await runExercise(code, ex);
    const malos = ex.tests.flatMap((t, i) => (out.rows && out.rows[i] && out.rows[i].ok ? [] : [i + 1]));
    const reglas = out.status === "done" ? brokenRules(code, ex, out.mutated) : [];
    const tipos = out.types ? out.types.errors.concat(out.types.checks.filter(c => !c.ok).map(c => c.text)) : [];
    return { ok: out.status === "done" && !malos.length && !reglas.length && !tipos.length, estado: out.status, malos, reglas, tipos, mensaje: out.message };
  };
  const CAMBIOS = [[/<=/g, "<"], [/>=/g, ">"], [/(?<![=<>!])<(?!=)/g, "<="], [/(?<![=<>!])>(?!=)/g, ">="], [/===/g, "!=="], [/!==/g, "==="],
    [/\+\+/g, "--"], [/&&/g, "||"], [/\|\|/g, "&&"], [/\+ 1\b/g, "+ 2"], [/- 1\b/g, "- 0"], [/\b0\b/g, "1"], [/\b1\b/g, "2"], [/ \+ /g, " - "], [/ \* /g, " + "]];
  // Introduce errores de a uno en la solución: los tests tendrían que notarlos.
  window.mutar = async id => {
    const { solution } = EXERCISE_BY_ID.get(id);
    const vivos = [];
    let total = 0;
    for (const [patron, cambio] of CAMBIOS) {
      for (const m of [...solution.matchAll(patron)].slice(0, 4)) {
        total++;
        const code = solution.slice(0, m.index) + cambio + solution.slice(m.index + m[0].length);
        if ((await window.aprueba(id, code)).ok) vivos.push(m[0].trim() + " → " + cambio.trim());
      }
    }
    return { total, vivos };
  };
});

let cambios = 0, notados = 0;
for (const e of lista) {
  const r = await pagina.evaluate(id => window.aprueba(id, EXERCISE_BY_ID.get(id).solution), e.id);
  if (!r.ok) mal(e, "la solución no pasa (" + [r.estado, r.malos.length && "tests " + r.malos, ...r.reglas, ...r.tipos, r.mensaje].filter(Boolean).join("; ") + ")");
  if ((await pagina.evaluate(id => window.aprueba(id, EXERCISE_BY_ID.get(id).starter), e.id)).ok) mal(e, "el código inicial ya pasa los tests");
  if (e.lang) continue; // los de tipos y los de React se revisan a mano
  const { total, vivos } = await pagina.evaluate(id => window.mutar(id), e.id);
  cambios += total;
  notados += total - vivos.length;
  if (total && vivos.length / total > 0.2) avisos.push(e.id + ": los tests no notan " + vivos.length + " de " + total + " errores (" + vivos.slice(0, 4).join(", ") + ")");
}
await navegador.close();

if (avisos.length) console.log("• Tests por reforzar (algunos cambios no alteran el resultado):\n  - " + avisos.join("\n  - "));
if (problemas.length) {
  console.error("✗ Problemas:\n  - " + problemas.join("\n  - "));
  process.exit(1);
}
console.log("✓ " + lista.length + " ejercicios correctos" + (cambios ? "; los tests notan el " + Math.round(100 * notados / cambios) + " % de " + cambios + " errores introducidos" : ""));
