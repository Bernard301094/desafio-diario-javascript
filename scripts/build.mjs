// Genera dist/: la app lista para Vercel o para Capacitor.
// Copia los archivos, escribe config.js con las variables de entorno y
// empaqueta el SDK de Appwrite.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
// En Vercel las variables vienen del panel; en tu equipo, de .env. Las que ya
// existen en el entorno tienen prioridad.
if (existsSync(join(root, ".env"))) process.loadEnvFile(join(root, ".env"));

function readConfig() {
  const read = name => (process.env[name] || "").trim();
  const endpoint = read("APPWRITE_ENDPOINT").replace(/\/+$/, "");
  const projectId = read("APPWRITE_PROJECT_ID");
  const databaseId = read("APPWRITE_DATABASE_ID") || "desafio";
  if (!endpoint && !projectId) return null;
  const problems = [];
  if (!/^https?:\/\/[^/]+\/v1$/.test(endpoint)) problems.push("APPWRITE_ENDPOINT debe ser como https://fra.cloud.appwrite.io/v1");
  if (/REGION/.test(endpoint)) problems.push("APPWRITE_ENDPOINT todavía dice REGION: copia el de tu consola de Appwrite");
  if (!/^[a-zA-Z0-9][\w.-]{0,35}$/.test(projectId)) problems.push("APPWRITE_PROJECT_ID falta o no es válido");
  if (problems.length) {
    console.error("\n✗ Configuración de Appwrite incompleta:\n  - " + problems.join("\n  - ") + "\n");
    process.exit(1);
  }
  return { endpoint, projectId, databaseId };
}

const config = readConfig();
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, "vendor"), { recursive: true });

// Lista cerrada: así .env, scripts y configuración nunca llegan a la app.
const files = ["index.html", "styles.css", "manifest.webmanifest", ...readdirSync(root).filter(f => f.endsWith(".js"))];
for (const name of [...files, "icons", "fuentes", "vendor"]) cpSync(join(root, name), join(dist, name), { recursive: true });

writeFileSync(join(dist, "config.js"), "\"use strict\";\nwindow.APP_CONFIG = " + JSON.stringify(config) + ";\n");
await build({
  stdin: {
    contents: "import { Account, Client, ID, Permission, Query, Role, TablesDB } from 'appwrite';\n" +
      "window.AppwriteSDK = { Account, Client, ID, Permission, Query, Role, TablesDB };",
    resolveDir: root
  },
  bundle: true, minify: true, format: "iife", target: "es2020",
  outfile: join(dist, "vendor", "appwrite.js"), logLevel: "warning"
});

console.log(config
  ? "✓ dist/ lista. Appwrite: " + config.endpoint + ", proyecto " + config.projectId + ", base " + config.databaseId
  : "✓ dist/ lista, SIN sincronización: faltan APPWRITE_ENDPOINT y APPWRITE_PROJECT_ID");
