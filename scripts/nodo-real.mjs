/* Comprueba que el Node de práctica (nodo.js) se porta como el de verdad: ejecuta con
   Node, en carpetas temporales, los ejemplos y preguntas de las lecciones de Node y las
   soluciones de sus ejercicios. Uso: npm run nodo */
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { isDeepStrictEqual, promisify } from "node:util";
import { pathToFileURL } from "node:url";
import { leerApp, raiz } from "./ia/catalogo.mjs";

const ejecutar = promisify(execFile), problemas = [];
const nueva = () => mkdtempSync(join(tmpdir(), "nodo-"));

// ===== Lecciones =====
const sinComillas = texto => /^`(.*)`$/.exec(texto)?.[1] ?? texto;
async function correr(code) {
  const carpeta = nueva();
  writeFileSync(join(carpeta, "ejemplo.mjs"), code);
  try {
    const { stdout } = await ejecutar(process.execPath, ["ejemplo.mjs"], { cwd: carpeta, timeout: 15000 });
    return stdout.trimEnd();
  } catch (e) { return "✗ " + (e.stderr || e.message); } finally { rmSync(carpeta, { recursive: true, force: true }); }
}
let ejemplos = 0;
for (const archivo of readdirSync(join(raiz, "lecciones")).filter(a => a.endsWith(".md"))) {
  const texto = readFileSync(join(raiz, "lecciones", archivo), "utf8");
  for (const [, code, salida] of texto.matchAll(/^```node\n((?:(?!\n```)[^])*)\n```\n((?:> .*\n)+)/gm)) {
    const esperado = salida.trimEnd().split("\n").map(l => l.slice(2)).join("\n"), dio = await correr(code);
    ejemplos++;
    if (dio !== esperado) problemas.push(archivo + ": Node da\n" + dio + "\ny la lección dice\n" + esperado);
  }
  for (const [, code, bien] of texto.matchAll(/^\? ¿Qué imprime.*\n```node\n((?:(?!\n```)[^])*)\n```\n\+ (.*)$/gm)) {
    const dio = (await correr(code)).split("\n").join(", ");
    ejemplos++;
    if (dio !== sinComillas(bien)) problemas.push(archivo + ": Node da " + dio + ", no " + bien);
  }
}

// ===== Ejercicios =====
// El mismo «nodo» que usan los tests, con archivos y pedidos de verdad.
const casa = process.cwd(), usadas = [];
const nodo = {
  archivos(arbol = {}) {
    const carpeta = nueva();
    usadas.push(carpeta);
    process.chdir(carpeta);
    for (const [ruta, contenido] of Object.entries(arbol)) {
      mkdirSync(contenido === null ? ruta : dirname(ruta), { recursive: true });
      if (contenido !== null) writeFileSync(ruta, contenido);
    }
  },
  leer: ruta => (existsSync(ruta) ? readFileSync(ruta, "utf8") : null),
  lista: () => readdirSync(".", { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => join(e.parentPath, e.name)).sort(),
  async pedir(servidor, method, path, cuerpo = "", headers = {}) {
    await new Promise(listo => servidor.listen(0, listo));
    try {
      return await new Promise((bien, mal) => {
        const pedido = http.request({ port: servidor.address().port, method, path, headers: { ...headers, "content-length": Buffer.byteLength(cuerpo) }, agent: false }, async respuesta => {
          let texto = "";
          for await (const trozo of respuesta) texto += trozo;
          bien({ estado: respuesta.statusCode, tipo: respuesta.headers["content-type"] ?? null, cuerpo: texto });
        });
        pedido.on("error", mal);
        pedido.end(cuerpo);
      });
    } finally { await new Promise(listo => servidor.close(listo)); }
  }
};
const AsyncFunction = (async () => {}).constructor;
let tests = 0;
const modulos = nueva();
const { ejercicios, variantes } = leerApp();
for (const e of [...ejercicios, ...variantes].filter(e => e.lang === "node")) {
  const archivo = join(modulos, e.id + ".mjs");
  writeFileSync(archivo, e.solution + "\nexport { " + e.fn + " as resuelto };\n");
  const { resuelto } = await import(pathToFileURL(archivo));
  for (const [i, t] of e.tests.entries()) {
    tests++;
    let dio;
    try { dio = t.run ? await new AsyncFunction(e.fn, "nodo", t.run)(resuelto, nodo) : await resuelto(...structuredClone(t.args)); } catch (error) { dio = String(error); }
    if (!isDeepStrictEqual(dio, t.expected)) problemas.push(e.id + ", test " + (i + 1) + ": Node da " + JSON.stringify(dio) + ", no " + JSON.stringify(t.expected));
  }
}
process.chdir(casa);
for (const carpeta of [...usadas, modulos]) rmSync(carpeta, { recursive: true, force: true });
if (problemas.length) {
  console.error("✗ Node de verdad no coincide:\n  - " + problemas.join("\n  - "));
  process.exit(1);
}
console.log("✓ " + ejemplos + " ejemplos y " + tests + " tests dan lo mismo en Node " + process.version);
