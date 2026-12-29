/* Comprueba que la terminal de práctica (git.js) responda igual que Git: ejecuta los
   mismos comandos en una carpeta temporal, con las mismas fechas, y compara cada
   respuesta, los códigos de los commits y cómo quedan los archivos.
   Uso: npm run git   (o con archivos .txt de guiones separados por ===) */
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";
import { leerApp, raiz } from "./ia/catalogo.mjs";

const leer = nombre => readFileSync(join(raiz, nombre), "utf8");
const { createGit, REPOS } = vm.runInNewContext(leer("git.js") + "\n;({ createGit, REPOS })", { TextEncoder });
const { ejercicios, variantes } = leerApp();
const INICIO = Date.UTC(2027, 0, 4, 14, 0) / 1000, SERVIDOR = "https://github.com/equipo/tienda.git";
const lineas = texto => texto.split("\n").map(l => l.trim()).filter(Boolean);

// Las respuestas de Git y las de la práctica. El servidor es una carpeta: su ruta se
// cambia por la dirección que se ve en la app.
function deVerdad(ordenes) {
  const d = mkdtempSync(join(tmpdir(), "git-real-"));
  try {
    mkdirSync(join(d, "proyecto"));
    mkdirSync(join(d, "casa"));
    writeFileSync(join(d, "casa", ".gitconfig"), "[init]\n\tdefaultBranch = main\n[log]\n\tdecorate = short\n[user]\n\tname = Bernard\n\temail = bernard@ejemplo.com\n[color]\n\tui = false\n");
    let guion = "exec 2>&1\ncd proyecto\n";
    ordenes.forEach((orden, i) => {
      const fecha = "\"" + (INICIO + (i + 1) * 60) + " -0500\"", otra = /^@(\w+)\s+(.*)$/.exec(orden);
      guion += "export GIT_AUTHOR_DATE=" + fecha + " GIT_COMMITTER_DATE=" + fecha + "\nprintf '\\n<<<%s>>>\\n' " + i + "\n";
      // followRemoteHEAD: desde la 2.48, fetch crea origin/HEAD y log lo muestra. Las otras no lo conocen.
      if (!otra) guion += orden + "\n";
      else if (otra[1] === "luis") guion += "cd ../luis\n" + otra[2] + "\ncd ../proyecto\n";
      else guion += "git clone -q --bare . ../remoto.git; git remote add origin " + d + "/remoto.git; git config remote.origin.followRemoteHEAD never; git fetch -q; for r in $(git for-each-ref --format='%(refname:short)' refs/heads); do git branch -q -u origin/$r $r; done; git clone -q " + d + "/remoto.git ../luis; git -C ../luis config user.name Luis; git -C ../luis config user.email luis@ejemplo.com\n";
    });
    guion += "printf '\\n<<<fin>>>\\n'\nfind . -path ./.git -prune -o -type f -print | sort | while read f; do echo \"== $f\"; cat \"$f\"; done\n";
    const { stdout } = spawnSync("stdbuf", ["-oL", "bash", "-c", guion], { cwd: d, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], env: { PATH: process.env.PATH, HOME: join(d, "casa"), LC_ALL: "C.UTF-8", GIT_EDITOR: "true", GIT_PAGER: "cat", TERM: "dumb" } });
    const limpiar = texto => texto.replaceAll(d + "/remoto.git", SERVIDOR).replaceAll(d + "/remoto", SERVIDOR.replace(".git", "")).replaceAll(d, "");
    const partes = limpiar(stdout).split(/\n<<<(?:\d+|fin)>>>\n/).slice(1).map(p => p.replace(/^bash: line \d+:/gm, "bash:").replace(/\r[^\n]*?(?=Successfully)|Rebasing \(\d+\/\d+\)\r/g, "").replace(/\s+$/, ""));
    return [partes, dePractica(ordenes, d + "/remoto.git").map(limpiar)];
  } finally { rmSync(d, { recursive: true, force: true }); }
}
function dePractica(ordenes, servidor) {
  const git = createGit("", servidor);
  const partes = ordenes.map(orden => git.run(orden).lines.map(l => l.text + (l.open ? "" : "\n")).join("").replace(/\s+$/, ""));
  const archivos = [...git.people.yo.work].sort((a, b) => (("./" + a[0]) < ("./" + b[0]) ? -1 : 1));
  return [...partes, archivos.map(([ruta, texto]) => "== ./" + ruta + "\n" + texto).join("").replace(/\s+$/, "")];
}

const guiones = [];
const propios = process.argv.slice(2);
if (propios.length) for (const archivo of propios) readFileSync(archivo, "utf8").split(/^===.*$/m).forEach((g, i) => {
  const base = /^base (\w+)$/m.exec(g);
  if (g.trim()) guiones.push([archivo + " " + (i + 1), (base ? REPOS[base[1]] : "") + "\n" + g.replace(/^base \w+$/m, "")]);
});
else {
  for (const [nombre, base] of Object.entries(REPOS)) guiones.push(["base " + nombre, base + "\ngit status\ngit log\ngit branch -a"]);
  for (const archivo of readdirSync(join(raiz, "lecciones"))) {
    let n = 0;
    for (const [, base, codigo] of leer("lecciones/" + archivo).matchAll(/^```git (\w+)\n([^]*?)\n```$/gm)) guiones.push([archivo + " " + ++n, REPOS[base] + "\n" + codigo]);
  }
  for (const e of [...ejercicios, ...variantes]) if (e.lang === "git") guiones.push([e.id, REPOS[e.base] + "\n" + (e.extra || "") + "\n" + e.solution + "\ngit status\ngit log --oneline --all"]);
}
// Los textos son los de esta versión. Con otra se comparan los commits y los archivos.
const version = spawnSync("git", ["--version"], { encoding: "utf8" }).stdout.trim(), exacto = version.includes(" 2.43.");
const importa = orden => exacto || !orden || /^(?:git log --oneline|cat )/.test(orden);
let mal = 0, total = 0;
for (const [nombre, guion] of guiones) {
  const ordenes = lineas(guion).filter(l => l[0] !== "#"), [real, nuestro] = deVerdad(ordenes);
  total += ordenes.length;
  const i = real.findIndex((r, k) => importa(ordenes[k]) && r !== nuestro[k]);
  if (i < 0) continue;
  mal++;
  console.error("✗ " + nombre + ": " + (ordenes[i] || "archivos al final") + "\n--- Git\n" + real[i] + "\n--- práctica\n" + nuestro[i] + "\n");
}
if (mal) { console.error("✗ " + mal + " de " + guiones.length + " guiones no coinciden"); process.exit(1); }
console.log("✓ Git: " + total + " comandos de " + guiones.length + " prácticas " + (exacto ? "responden igual que " : "dejan los mismos commits y archivos que ") + version);
