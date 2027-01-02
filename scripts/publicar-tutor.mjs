// Publica en Appwrite la función del tutor (funciones/tutor), con el catálogo de
// ejercicios y las claves de IA como variables secretas. Se puede repetir: hay
// que hacerlo al cambiar la función, los modelos, las claves o los ejercicios
// escritos a mano (los de exercises-ia.js los lee sola).
// Necesita en el entorno o en .env: APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID,
// APPWRITE_API_KEY y al menos una de GROQ_API_KEY y OPENROUTER_API_KEY.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";
import { Client, Functions, ID } from "node-appwrite";
import { InputFile } from "node-appwrite/file";
import { revisar } from "../funciones/tutor/filtro.mjs";
import { armarMensajes } from "../funciones/tutor/prompt.mjs";
import { pedir } from "../funciones/tutor/proveedores.mjs";
import { leerApp, raiz } from "./ia/catalogo.mjs";
import { disponibles } from "./ia/modelos.mjs";

if (existsSync(".env")) process.loadEnvFile(".env");
const leer = nombre => (process.env[nombre] || "").trim();
const salir = mensaje => { console.error("✗ " + mensaje); process.exit(1); };
for (const nombre of ["APPWRITE_ENDPOINT", "APPWRITE_PROJECT_ID", "APPWRITE_API_KEY"]) if (!leer(nombre)) salir("Falta " + nombre);
if (!leer("GROQ_API_KEY") && !leer("OPENROUTER_API_KEY")) salir("Falta GROQ_API_KEY u OPENROUTER_API_KEY");

const functionId = "tutor";
// De aquí lee la función los ejercicios que se aprueben después de publicarla.
const { repository } = JSON.parse(readFileSync(join(raiz, "package.json"), "utf8"));
const CATALOGO_URL = "https://raw.githubusercontent.com/" + repository.replace("github:", "") + "/main/exercises-ia.js";
const functions = new Functions(new Client().setEndpoint(leer("APPWRITE_ENDPOINT").replace(/\/+$/, "")).setProject(leer("APPWRITE_PROJECT_ID")).setKey(leer("APPWRITE_API_KEY")));
const { ejercicios, variantes } = leerApp();
// Las etapas de los proyectos, con el mismo id que en la app (proyecto.js).
const { PROJECTS } = vm.runInNewContext(readFileSync(join(raiz, "proyectos.js"), "utf8") + "\n;({ PROJECTS })");
const etapas = PROJECTS.flatMap(p => p.stages.map((etapa, i) => ({
  ...etapa, id: "proyecto-" + p.id + "-" + (i + 1), lang: p.lang, fn: p.fn || "", html: p.html, example: "", hints: etapa.hints || [],
  description: "Proyecto «" + p.title + "», etapa " + (i + 1) + ": " + etapa.title + ".\n" + etapa.description,
  starter: i ? p.stages[i - 1].solution : p.starter
})));

// ===== Modelos =====
// Se elige entre los que hoy existen y responden bien a un caso real. Con
// MODELOS="groq:…,openrouter:…" se eligen a mano.
const CUANTOS = { groq: 2, openrouter: 2 };
const CASO = {
  ejercicioId: "numero-mayor", estado: "tests", nivel: 2, pistas: 0, mensajes: [], anteriores: [], duda: "",
  codigo: "function numeroMayor(numeros) {\n  let mayor = 0;\n  for (const n of numeros) {\n    if (n > mayor) mayor = n;\n  }\n  return mayor;\n}",
  test: { texto: "numeroMayor([-5,-1,-8])", esperado: "-1", obtenido: "0" }
};
async function probar(modelo) {
  const ejercicio = ejercicios.find(e => e.id === CASO.ejercicioId);
  const inicio = Date.now();
  const r = await pedir(modelo, armarMensajes(ejercicio, CASO), 20000, { sinApuro: true });
  const { ayuda, rechazo } = r.texto ? revisar(r.texto, ejercicio, CASO) : { rechazo: r.motivo };
  console.log((ayuda ? "✓ " : "• ") + modelo + ": " + (ayuda ? ((Date.now() - inicio) / 1000).toFixed(1) + " s. " + ayuda.pregunta : "descartado (" + rechazo + ")"));
  return !!ayuda;
}
async function elegirModelos() {
  if (leer("MODELOS")) return leer("MODELOS").split(",").map(m => m.trim()).filter(Boolean);
  const elegidos = [];
  for (const proveedor of ["groq", "openrouter"]) {
    let buenos = 0;
    for (const modelo of (await disponibles(proveedor)).slice(0, 6)) {
      if (buenos === CUANTOS[proveedor]) break;
      if (await probar(modelo)) { elegidos.push(modelo); buenos++; }
    }
  }
  return elegidos;
}

// ===== Publicación =====
async function paso(nombre, accion) {
  try {
    const resultado = await accion();
    console.log("✓ " + nombre);
    return resultado;
  } catch (e) {
    return salir(nombre + ": " + e.message + (e.code === 401 ? "\n  La API key necesita los permisos functions.read y functions.write." : ""));
  }
}

console.log("Probando modelos gratuitos…");
const modelos = await elegirModelos();
if (!modelos.length) salir("Ningún modelo respondió bien. Revisa las claves o vuelve a intentarlo más tarde.");

await paso("Función " + functionId, async () => {
  const datos = {
    functionId, name: "Tutor", runtime: "node-22", execute: ["users"], timeout: 30, enabled: true, logging: true,
    entrypoint: "index.mjs", commands: "npm install", scopes: ["rows.read", "rows.write"]
  };
  // Se busca antes de crear: con el plan gratuito al límite, crear falla aunque ya exista.
  const existe = await functions.get({ functionId }).then(() => true, e => { if (e.code !== 404) throw e; return false; });
  await (existe ? functions.update(datos) : functions.create(datos));
});
await paso("Variables (las claves quedan ocultas)", async () => {
  const valores = {
    GROQ_API_KEY: leer("GROQ_API_KEY"), OPENROUTER_API_KEY: leer("OPENROUTER_API_KEY"), MODELOS: modelos.join(","),
    BASE_DATOS: leer("APPWRITE_DATABASE_ID") || "desafio", CATALOGO_URL: leer("CATALOGO_URL") || CATALOGO_URL
  };
  const { variables } = await functions.listVariables({ functionId });
  for (const [key, value] of Object.entries(valores)) {
    const anterior = variables.find(v => v.key === key);
    if (!value) continue; // sin clave nueva, queda la que hubiera
    if (anterior) await functions.updateVariable({ functionId, variableId: anterior.$id, key, value });
    else await functions.createVariable({ functionId, variableId: ID.unique(), key, value, secret: key.endsWith("_KEY") });
  }
});
const despliegue = await paso("Código y " + (ejercicios.length + variantes.length + etapas.length) + " ejercicios subidos", async () => {
  const carpeta = mkdtempSync(join(tmpdir(), "tutor-"));
  cpSync(join(raiz, "funciones", "tutor"), join(carpeta, "tutor"), { recursive: true });
  // En los de SQL, el tutor necesita saber qué tablas hay.
  const { BASES } = vm.runInNewContext(readFileSync(join(raiz, "bases.js"), "utf8") + "\n;({ BASES })");
  const { REPOS } = vm.runInNewContext(readFileSync(join(raiz, "git.js"), "utf8") + "\n;({ REPOS })", { TextEncoder });
  // Y en los de Git, qué había antes de empezar.
  const punto = e => "\nCommands already run (\"@luis\" is a teammate on another computer, \"@origin\" shares the project with the server):\n" + REPOS[e.base] + "\n" + (e.extra || "");
  const tablas = base => "\nTables:\n" + Object.entries(BASES[base]).map(([nombre, { columnas }]) => nombre + "(" + columnas + ")").join("\n");
  const extraBase = e => (e.lang === "git" ? punto(e) : e.lang === "sql" && BASES[e.base] ? tablas(e.base) : e.lang === "bash" && e.base === "proyecto" ? "\nInitial files in /proyecto: README.md, notas.txt, src/app.js, src/utils.js, datos/ventas.csv (producto,categoria,monto), logs/app.log (INFO, WARN and ERROR lines)" : "");
  writeFileSync(join(carpeta, "tutor", "catalogo.json"), JSON.stringify([...ejercicios, ...variantes, ...etapas].map(e => (e.base ? { ...e, description: e.description + extraBase(e) } : e)).map(
    ({ id, title, lang, fn, description, example, starter, hints, explanation, solution, rules, html }) => ({ id, title, lang, fn, description, example, starter, hints, explanation, solution, rules, html }))));
  // Los nuevos de cada semana llegan sin las tablas: la función se las agrega.
  writeFileSync(join(carpeta, "tutor", "tablas.json"), JSON.stringify(Object.fromEntries(Object.keys(BASES).map(base => [base, tablas(base)]))));
  execFileSync("tar", ["-czf", join(carpeta, "tutor.tar.gz"), "-C", join(carpeta, "tutor"), "."]);
  const code = InputFile.fromBuffer(readFileSync(join(carpeta, "tutor.tar.gz")), "tutor.tar.gz");
  return functions.createDeployment({ functionId, code, activate: true, entrypoint: "index.mjs", commands: "npm install" });
});
await paso("Función compilada y activa", async () => {
  for (let i = 0; i < 90; i++) {
    const { status, buildLogs } = await functions.getDeployment({ functionId, deploymentId: despliegue.$id });
    if (status === "ready") return;
    if (status === "failed") throw new Error("falló la compilación.\n" + (buildLogs || "").slice(-600));
    await new Promise(r => setTimeout(r, 2000));
  }
  throw new Error("sigue compilando. Mira su estado en la consola, en Functions > Tutor > Deployments.");
});
if (process.env.GITHUB_ACTIONS) console.log("\nListo: el tutor ya conoce todos los ejercicios.");
else console.log("\nListo. Falta una cosa: agrega en Vercel la variable APPWRITE_TUTOR_ID con el valor " + functionId + " y vuelve a publicar.\nDespués elimina la API key en la consola de Appwrite.");
