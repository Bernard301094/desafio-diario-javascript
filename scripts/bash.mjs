/* Prepara vendor/bash/: el intérprete de Bash de la app. Es just-bash (Vercel, Apache-2.0): Bash y
   unos 80 programas de Linux (grep, sed, awk, find, jq, tar…) sobre archivos en memoria, así que
   funciona sin conexión y nada de lo que se ejecute toca el teléfono.
   vendor/bash/ no se guarda en el repositorio: la crean npm run build y las pruebas. */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const origen = join(raiz, "node_modules", "just-bash"), destino = join(raiz, "vendor", "bash");
const VERSION = "3.6.5-3"; // cambia si cambia algo de aquí: se vuelve a preparar

// Puntos donde la app se mete en el intérprete (bash.js pone las funciones en BASH_HOOKS).
// Si una versión nueva los mueve, mejor que falle aquí y no en el teléfono.
const CAMBIOS = [
  // read: preguntar en la consola. trap: el intérprete no lo trae.
  ['if(e==="read")return lm(f,n,s,a);', 'if(e==="read")return globalThis.BASH_HOOKS?globalThis.BASH_HOOKS.read(lm,tm,f,n,s,a):lm(f,n,s,a);if(e==="trap"&&globalThis.BASH_HOOKS)return globalThis.BASH_HOOKS.trap(f,n);'],
  // Cada guion, para ejecutar al final lo que se dejó en trap.
  ["L=await new Za(_,b).executeScript(O);", "L=await(globalThis.BASH_HOOKS?globalThis.BASH_HOOKS.script(new Za(_,b),O,Dr,Ie,s):new Za(_,b).executeScript(O));"],
  // Cada orden, al empezar y al terminar, para mostrar las respuestas en orden.
  ["let f=await this.executePipeline(c);", "let m=globalThis.BASH_HOOKS?.start(),f=await this.executePipeline(c);globalThis.BASH_HOOKS?.done(m,f,this.ctx);"],
  // */ son solo las carpetas.
  ["n=await this.expandSimple(r)}", 'if(n=await this.expandSimple(r.replace(/(.)\\/+$/,"$1")),/.\\/$/.test(r)){let c=[];for(let d of n)(await this.fs.stat(this.fs.resolvePath(this.cwd,d)).catch(()=>({}))).isDirectory&&c.push(d+"/");n=c}}']
];

export async function prepararBash() {
  const marca = join(destino, "version.txt");
  if (existsSync(marca) && readFileSync(marca, "utf8") === VERSION) return;
  mkdirSync(destino, { recursive: true });
  const { version } = JSON.parse(readFileSync(join(origen, "package.json"), "utf8"));
  if (!VERSION.startsWith(version + "-")) throw new Error("just-bash es " + version + ": revisa CAMBIOS y VERSION en scripts/bash.mjs");
  let codigo = readFileSync(join(origen, "dist", "bundle", "browser.js"), "utf8");
  for (const [antes, despues] of CAMBIOS) {
    if (codigo.split(antes).length !== 2) throw new Error("No encuentro dónde cambiar el intérprete de Bash: " + antes.slice(0, 50));
    codigo = codigo.replace(antes, () => despues);
  }
  await build({
    stdin: { contents: codigo + "\nwindow.JustBash = Fm;", resolveDir: join(origen, "dist", "bundle") },
    bundle: true, minify: true, format: "iife", platform: "browser", target: "es2022", charset: "utf8",
    legalComments: "none", banner: { js: "/* just-bash " + version + ", licencia Apache-2.0: LICENSE.txt */" },
    plugins: [{
      name: "zlib", // el de Node, con fflate
      setup(b) {
        b.onResolve({ filter: /^node:zlib$/ }, () => ({ path: "zlib", namespace: "zlib" }));
        b.onLoad({ filter: /.*/, namespace: "zlib" }, () => ({
          contents: "import { gunzipSync as abrir, gzipSync as cerrar } from 'fflate';\nexport const constants = {}, gunzipSync = d => abrir(d), gzipSync = (d, o = {}) => cerrar(d, { level: o.level ?? 6, mtime: 1 });",
          resolveDir: raiz
        }));
      }
    }],
    outfile: join(destino, "bash.js"), logLevel: "error"
  });
  copyFileSync(join(origen, "LICENSE"), join(destino, "LICENSE.txt"));
  writeFileSync(marca, VERSION);
  console.log("✓ vendor/bash lista: Bash con just-bash " + version);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) await prepararBash();
