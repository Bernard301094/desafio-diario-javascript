/* Prepara vendor/java/: el compilador de Java que corre dentro de la app. Viene del
   paquete @live-codes/java-wasm (javac de OpenJDK 25 y TeaVM, compilados a WebAssembly);
   sus licencias se copian junto a los archivos. Aquí se le hacen dos cambios:
   - se enciende el modo estricto de TeaVM, que comprueba null, los límites de los arrays
     y los cast, como hace Java;
   - se le suman las clases de scripts/java/, que su biblioteca no trae. Van compiladas en
     scripts/java/extra.bin: "npm run java -- --clases" las vuelve a compilar con javac 21.
   vendor/java/ no se guarda en el repositorio: la crean npm run build y las pruebas. */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";

const raiz = join(dirname(fileURLToPath(import.meta.url)), ".."), paquete = join(raiz, "node_modules", "@live-codes", "java-wasm");
const destino = join(raiz, "vendor", "java"), fuentes = join(raiz, "scripts", "java"), extra = join(fuentes, "extra.bin");
// En generateJavaScript(), "obfuscated = true" (campo 3) se pisa enseguida con false: en su
// lugar se enciende el campo 15, strict.
const LUGAR = 1502797, ANTES = "20144101fb058a1503", DESPUES = "20144101fb058a150f";

const archivos = carpeta => readdirSync(carpeta, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => join(f.parentPath, f.name));
// Cada clase: largo del nombre (2 bytes), nombre, largo (4 bytes) y contenido.
function empacar(carpeta) {
  return Buffer.concat(archivos(carpeta).filter(f => f.endsWith(".class")).sort().flatMap(f => {
    const nombre = Buffer.from(relative(carpeta, f).replaceAll("\\", "/")), datos = readFileSync(f), a = Buffer.alloc(2), b = Buffer.alloc(4);
    a.writeInt16BE(nombre.length);
    b.writeInt32BE(datos.length);
    return [a, nombre, b, datos];
  }));
}
// TeaVM busca java.util.X como org.teavm.classlib.java.util.TX: van las dos versiones.
function compilarClases() {
  const salida = mkdtempSync(join(tmpdir(), "java-")), copia = mkdtempSync(join(tmpdir(), "java-"));
  const lista = archivos(fuentes).filter(f => f.endsWith(".java")), propias = new RegExp("\\b(" + lista.map(f => basename(f, ".java")).join("|") + ")\\b", "g");
  const compilar = (...datos) => execFileSync("javac", [...datos, "-d", salida], { stdio: "inherit" });
  compilar("--patch-module", "java.base=" + fuentes, ...lista);
  const otras = lista.map(f => {
    const ruta = join(copia, "T" + basename(f));
    writeFileSync(ruta, readFileSync(f, "utf8").replace(propias, "T$1").replace(/^package (.*);/m, "package org.teavm.classlib.$1;\n\nimport java.util.concurrent.*;"));
    return ruta;
  });
  compilar(...otras);
  writeFileSync(extra, gzipSync(empacar(salida)));
  for (const carpeta of [salida, copia]) rmSync(carpeta, { recursive: true, force: true });
}
export function prepararJava() {
  if (existsSync(join(destino, "listo"))) return destino;
  if (!existsSync(paquete)) throw new Error("Falta @live-codes/java-wasm: ejecuta npm install");
  mkdirSync(destino, { recursive: true });
  const teavm = join(paquete, "dist", "teavm"), wasm = readFileSync(join(teavm, "compiler.wasm"));
  if (wasm.subarray(LUGAR, LUGAR + 9).toString("hex") !== ANTES) throw new Error("El compilador de Java cambió: revisa scripts/java.mjs");
  Buffer.from(DESPUES, "hex").copy(wasm, LUGAR);
  writeFileSync(join(destino, "compiler.wasm"), wasm);
  const clases = gunzipSync(readFileSync(extra));
  for (const nombre of ["compile-classlib-teavm.bin", "runtime-classlib-teavm.bin"]) writeFileSync(join(destino, nombre), gzipSync(Buffer.concat([gunzipSync(readFileSync(join(teavm, nombre))), clases])));
  cpSync(join(teavm, "compiler.wasm-runtime.js"), join(destino, "runtime.js"));
  for (const nombre of ["LICENSE", "THIRD-PARTY-NOTICES.md"]) cpSync(join(paquete, nombre), join(destino, nombre));
  writeFileSync(join(destino, "listo"), "");
  return destino;
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  if (process.argv.includes("--clases")) compilarClases();
  rmSync(destino, { recursive: true, force: true });
  console.log("✓ " + relative(raiz, prepararJava()) + " lista");
}
