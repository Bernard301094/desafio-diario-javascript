/* Comprueba que Java dentro de la app se porte como el de verdad: ejecuta con el JDK
   instalado cada ejemplo de las lecciones y cada test de los ejercicios, y compara lo que
   imprimen. Uso: npm run java:real   (o con archivos .java para probar algo suelto)
   Necesita Java 21 o más nuevo. */
import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";
import { Worker } from "node:worker_threads";
import { raiz } from "./ia/catalogo.mjs";
import { prepararJava } from "./java.mjs";

const leer = nombre => readFileSync(join(raiz, nombre), "utf8");
const app = vm.runInNewContext("const EXERCISES = [];\n" + leer("java.js") + "\n" + (existsSync(join(raiz, "exercises-java.js")) ? leer("exercises-java.js") : "")
  + "\n;({ EXERCISES, javaProgram, javaDetours, javaStarter, javaScriptFor, javaProblems, JAVA_IMPORTS })", { TextEncoder });

// ===== El de la app, en Node =====
const java = prepararJava();
const { load } = await import(pathToFileURL(join(java, "runtime.js")).href);
const bytes = nombre => new Int8Array(readFileSync(join(java, nombre)));
const compilador = (await load(bytes("compiler.wasm"), { nodejs: true })).exports.createCompiler();
compilador.setSdk(bytes("compile-classlib-teavm.bin"));
compilador.setTeaVMClasslib(bytes("runtime-classlib-teavm.bin"));
let avisos = [];
compilador.onDiagnostic(({ severity, fileName, lineNumber, message }) => { if (severity === "error") avisos.push({ file: fileName, line: lineNumber, message }); });
const carpeta = mkdtempSync(join(tmpdir(), "java-real-"));
let cuenta = 0;
export async function enLaApp(code, tests, stdin = "") {
  const program = app.javaProgram(code);
  avisos = [];
  compilador.clearSourceFiles();
  for (const [nombre, texto] of Object.entries(program.files)) compilador.addSourceFile(nombre, app.javaDetours(texto));
  compilador.addSourceFile("Arranque.java", app.javaStarter(tests ? program.owner : program.main, tests));
  if (!compilador.compile()) return { errores: app.javaProblems({ errors: avisos, program }), crudos: avisos };
  try {
    if (!compilador.generateJavaScript({ outputName: "a.js", mainClass: "Arranque", moduleType: "ES2015", optimizationLevel: "SIMPLE", sourceMap: true })) return { errores: avisos.map(a => a.message), crudos: avisos };
  } catch (e) { return { errores: ["el compilador falló: " + e.message], crudos: [] }; }
  const archivo = join(carpeta, "p" + ++cuenta + ".cjs");
  writeFileSync(archivo, "const { parentPort } = require('node:worker_threads'); globalThis.self = globalThis; self.postMessage = m => parentPort.postMessage(m);\n" + app.javaScriptFor(new TextDecoder().decode(compilador.getJavaScriptOutputFile("a.js")), stdin));
  return new Promise(resolve => {
    const hilo = new Worker(archivo), r = { salida: "", error: "", otros: [] };
    const fin = () => { clearTimeout(reloj); hilo.terminate(); resolve(r); };
    const reloj = setTimeout(() => { r.error = "no terminó"; fin(); }, 6000);
    hilo.on("error", e => { r.error = "se rompió: " + e.message; fin(); });
    hilo.on("message", m => {
      if (m.out !== undefined) r.salida += m.out;
      else if (m.err !== undefined) r.otros.push(m.err);
      else if (m.error !== undefined) r.error = m.error;
      else if (m.done) { if (m.problem) r.error ||= m.problem; fin(); }
    });
  });
}
// ===== El instalado =====
const entorno = { ...process.env, JAVA_TOOL_OPTIONS: "", _JAVA_OPTIONS: "" };
delete entorno.JAVA_TOOL_OPTIONS;
delete entorno._JAVA_OPTIONS;
function deVerdad(code, tests, stdin = "") {
  const d = mkdtempSync(join(carpeta, "r")), program = app.javaProgram(code);
  for (const [nombre, texto] of Object.entries(program.files)) writeFileSync(join(d, nombre), texto);
  writeFileSync(join(d, "Arranque.java"), app.javaStarter(tests ? program.owner : program.main, tests));
  return new Promise(resolve => execFile("javac", ["-nowarn", "-encoding", "UTF-8", "-d", d, ...readdirSync(d).filter(f => f.endsWith(".java")).map(f => join(d, f))], { env: entorno }, (mal, _, avisos) => {
    if (mal) return resolve({ errores: [avisos] });
    const p = execFile("java", ["-XX:TieredStopAtLevel=1", "-Xshare:auto", "-Duser.language=en", "-Dstdout.encoding=UTF-8", "-Dstderr.encoding=UTF-8", "-cp", d, "Arranque"], { env: entorno, cwd: d, timeout: 20000 }, (_, salida, errores) => {
      const lineas = errores.split("\n").filter(Boolean), final = lineas.find(l => l[0] === "\u0001");
      resolve({ salida, error: final ? final.slice(1) : "", otros: lineas.filter(l => l[0] !== "\u0001") });
    });
    p.stdin.on("error", () => {});
    p.stdin.end(stdin);
  }));
}
export { app, deVerdad, compilador };

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const casos = [], sueltos = process.argv.slice(2);
  if (sueltos.length) for (const f of sueltos) casos.push([f, readFileSync(f, "utf8")]);
  else {
    for (const f of readdirSync(join(raiz, "lecciones"))) {
      let n = 0;
      for (const [, code] of leer("lecciones/" + f).matchAll(/^```java\n([^]*?)\n```$/gm)) casos.push([f + " " + ++n, code.replace("____", "0")]);
    }
    for (const e of app.EXERCISES) casos.push([e.id, e.solution, e.tests.map(t => t.run), e.stdin]);
  }
  let version = 0;
  try { version = Number(/version "(\d+)/.exec(execFileSync("java", ["--version"], { env: entorno, encoding: "utf8" }).replace(/^\w+ (\d+)/, "version \"$1"))[1]); } catch { /* no hay Java */ }
  if (version < 21) { console.log("• Java: hace falta el JDK 21 para comparar (hay " + (version || "ninguno") + ")"); process.exit(0); }
  // El de la app va de a uno; el JDK, en paralelo.
  const reales = new Array(casos.length);
  let siguiente = 0, mal = 0;
  const trabajar = async () => { while (siguiente < casos.length) { const i = siguiente++, [, code, tests, stdin] = casos[i]; reales[i] = await deVerdad(code, tests, stdin); } };
  const equipo = Array.from({ length: Math.max(1, cpus().length - 1) }, trabajar);
  const nuestros = [];
  for (const [, code, tests, stdin] of casos) nuestros.push(await enLaApp(code, tests, stdin));
  await Promise.all(equipo);
  // El JDK explica qué valía null; el de la app, no.
  const sinDetalle = r => ({ ...r, ...(r.salida !== undefined && { salida: r.salida.replace(/(NullPointerException): .*/g, "$1"), error: r.error.replace(/(NullPointerException): .*/, "$1") }) });
  casos.forEach(([nombre], i) => {
    const a = sinDetalle(reales[i]), b = sinDetalle(nuestros[i]), igual = a.errores ? !!b.errores : !b.errores && a.salida === b.salida && a.error === b.error;
    if (igual) return;
    mal++;
    console.error("✗ " + nombre + "\n--- JDK\n" + JSON.stringify(a, null, 1) + "\n--- app\n" + JSON.stringify(b, null, 1));
  });
  rmSync(carpeta, { recursive: true, force: true });
  if (mal) { console.error("✗ " + mal + " de " + casos.length + " no coinciden"); process.exit(1); }
  console.log("✓ Java: " + casos.length + " programas dan lo mismo con el JDK " + version);
  process.exit(0);
}
