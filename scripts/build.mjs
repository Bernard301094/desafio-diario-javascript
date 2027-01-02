// Genera dist/: la app lista para Vercel o para Capacitor.
// Copia los archivos, escribe config.js con las variables de entorno y
// empaqueta el SDK de Appwrite.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build, transform } from "esbuild";
import { prepararBash } from "./bash.mjs";
import { prepararJava } from "./java.mjs";
import { prepararPython } from "./python.mjs";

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
  // Sin este valor la app no ofrece el tutor.
  const tutorId = read("APPWRITE_TUTOR_ID");
  // Número del APK, para saber si hay uno más nuevo (ver android.js).
  const buildNumber = Number(read("APP_BUILD"));
  return { endpoint, projectId, databaseId, ...(tutorId && { tutorId }), ...(buildNumber && { build: buildNumber }) };
}

const config = readConfig();
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, "vendor"), { recursive: true });

// Lista cerrada: así .env, scripts y configuración nunca llegan a la app.
prepararJava(); // deja el compilador en vendor/java
await prepararPython(); // deja Python y sus librerías en vendor/python
await prepararBash(); // deja el intérprete de Bash en vendor/bash
const files = ["index.html", "styles.css", "manifest.webmanifest", ...readdirSync(root).filter(f => f.endsWith(".js"))];
for (const name of [...files, "icons", "fuentes", "vendor"]) cpSync(join(root, name), join(dist, name), { recursive: true });

// Sin comentarios ni espacios. Los nombres no cambian: algunos archivos se leen entre sí, y las
// funciones que corren aisladas se pasan como texto.
for (const name of files.filter(f => /\.(?:js|css)$/.test(f))) {
  const css = name.endsWith(".css"), { code } = await transform(readFileSync(join(root, name), "utf8"), { loader: css ? "css" : "js", minifyWhitespace: true, minifySyntax: css, charset: "utf8", target: "es2023", legalComments: "none" });
  writeFileSync(join(dist, name), code);
}

writeFileSync(join(dist, "config.js"), "\"use strict\";\nwindow.APP_CONFIG = " + JSON.stringify(config) + ";\n");
await build({
  stdin: {
    contents: "import { Account, Client, Functions, ID, Permission, Query, Role, TablesDB } from 'appwrite';\n" +
      "window.AppwriteSDK = { Account, Client, Functions, ID, Permission, Query, Role, TablesDB };",
    resolveDir: root
  },
  bundle: true, minify: true, format: "iife", target: "es2020",
  outfile: join(dist, "vendor", "appwrite.js"), logLevel: "warning"
});

// Una clave en la app quedaría a la vista de cualquiera.
for (const name of files.concat("config.js").filter(f => f.endsWith(".js"))) {
  if (/gsk_\w{20}|sk-or-[\w-]{20}|standard_[0-9a-f]{40}/.test(readFileSync(join(dist, name), "utf8"))) {
    rmSync(dist, { recursive: true, force: true });
    console.error("\n✗ Hay una clave secreta en " + name + ": no se publica.\n");
    process.exit(1);
  }
}

console.log(config
  ? "✓ dist/ lista. Appwrite: " + config.endpoint + ", proyecto " + config.projectId + ", base " + config.databaseId
  : "✓ dist/ lista, SIN sincronización: faltan APPWRITE_ENDPOINT y APPWRITE_PROJECT_ID");
