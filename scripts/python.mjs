/* Prepara vendor/python/: MicroPython 3 compilado a WebAssembly (~550 KB total)
   para ejecutar Python 3 real 100% offline dentro de la app y del APK.
   vendor/python/ no se guarda en el repositorio: la crean npm run build y las pruebas. */
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const paquete = join(raiz, "node_modules", "@micropython", "micropython-webassembly-pyscript");
const destino = join(raiz, "vendor", "python");

export function prepararPython() {
  if (existsSync(join(destino, "listo"))) return destino;
  if (!existsSync(paquete)) throw new Error("Falta @micropython/micropython-webassembly-pyscript: ejecuta npm install");
  mkdirSync(destino, { recursive: true });
  for (const nombre of ["micropython.mjs", "micropython.wasm"]) {
    cpSync(join(paquete, nombre), join(destino, nombre));
  }
  writeFileSync(join(destino, "listo"), "");
  return destino;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  prepararPython();
  console.log("✓ vendor/python/ listo");
}
