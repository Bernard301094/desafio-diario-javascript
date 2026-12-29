// Crea la carpeta android/ desde cero: la plantilla de Capacitor con el icono, los
// colores, la versión y la firma de esta app. No se guarda en el repositorio.
// Uso: npm run android   (antes compila dist/)
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = join(root, "android", "app");
const res = join(app, "src", "main", "res");
const fail = message => { console.error("\n✗ " + message + "\n"); process.exit(1); };

const config = existsSync(join(root, "dist", "config.js")) ? readFileSync(join(root, "dist", "config.js"), "utf8") : "";
if (!config.includes("projectId")) fail("dist/ no tiene los datos de Appwrite: el APK no podría iniciar sesión.");

rmSync(join(root, "android"), { recursive: true, force: true });
const cap = spawnSync(process.execPath, [join(root, "node_modules", "@capacitor", "cli", "bin", "capacitor"), "add", "android"], { cwd: root, stdio: "inherit" });
if (cap.status !== 0) fail("Capacitor no pudo crear el proyecto.");

// Un cambio que ya no encaja con la plantilla tiene que avisar, no perderse.
function edit(path, changes) {
  let text = readFileSync(path, "utf8");
  for (const [from, to] of changes) {
    if (text.split(from).length !== 2) fail("La plantilla de Capacitor cambió: no encuentro «" + from.trim() + "» en " + path);
    text = text.replace(from, () => to);
  }
  writeFileSync(path, text);
}

// Imágenes: fuera las de Capacitor, dentro las de la app.
for (const dir of readdirSync(res)) {
  if (/^(mipmap|drawable)/.test(dir)) rmSync(join(res, dir), { recursive: true });
}
rmSync(join(res, "values", "ic_launcher_background.xml"));
cpSync(join(root, "scripts", "android", "res"), res, { recursive: true });
for (const name of ["ic_launcher.png", "ic_launcher_round.png"]) { // Android 7
  cpSync(join(root, "icons", "icon-192.png"), join(res, "mipmap-xxxhdpi", name));
}
for (const name of ["MainActivity.java", "TextoPlugin.java"]) {
  cpSync(join(root, "scripts", "android", name), join(app, "src", "main", "java", "com", "bernard", "desafiodiario", name));
}

// Sin copia automática de Android: contiene la sesión, y el progreso ya está en la nube.
edit(join(app, "src", "main", "AndroidManifest.xml"), [
  ['android:allowBackup="true"', 'android:allowBackup="false"'],
  ['    <uses-permission android:name="android.permission.INTERNET" />\n', '    <uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.VIBRATE" />\n']
]);

const build = Number(process.env.APP_BUILD) || 1;
edit(join(app, "build.gradle"), [
  ["versionCode 1\n", "versionCode " + build + "\n"],
  ['versionName "1.0"', 'versionName "1.' + build + '"'],
  ["    buildTypes {\n        release {\n", `    lint {
        checkReleaseBuilds = false
    }
    signingConfigs {
        release {
            if (System.getenv("APK_CLAVE")) {
                storeFile = file(System.getenv("APK_CLAVE"))
                storeType = "PKCS12"
                storePassword = System.getenv("APK_CONTRASENA")
                keyAlias = "desafio"
                keyPassword = System.getenv("APK_CONTRASENA")
            }
        }
    }
    buildTypes {
        release {
            if (System.getenv("APK_CLAVE")) {
                signingConfig = signingConfigs.release
            }
`]
]);
console.log("✓ android/ lista, versión 1." + build);
