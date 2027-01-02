"use strict";
/* Cuaderno libre: notas con código propio, para probar lo que quieras sin enunciado ni
   tests. Usa los mismos ejemplos ejecutables de las lecciones (leccion.js) y la
   terminal de Git (terminal.js). Se guardan en state.notes y van en la copia de
   seguridad y en la nube, como una fila más de la tabla de ejercicios (nube.js). */

const NOTE_ID = /^cuaderno-[a-z0-9]{6,40}$/;
const NOTE_KINDS = {
  js: { name: "JavaScript", file: "codigo.js", icon: "braces", paper: "hoja", code: "const nombre = \"mundo\";\nconsole.log(`Hola, ${nombre}`);\n" },
  ts: { name: "TypeScript", file: "codigo.ts", icon: "shapes", paper: "cielo", lang: "ts", code: "type Persona = { nombre: string; edad: number };\n\nconst ana: Persona = { nombre: \"Ana\", edad: 30 };\nconsole.log(ana.nombre);\n" },
  web: { name: "Página web", file: "index.html", icon: "app-window", paper: "coral", lang: "html", code: "<h1>Hola</h1>\n<button>Contar</button>\n\n<style>\n  body { font-family: sans-serif; padding: 16px; }\n</style>\n\n<script>\n  const boton = document.querySelector(\"button\");\n  let veces = 0;\n  boton.addEventListener(\"click\", () => {\n    boton.textContent = ++veces;\n  });\n</script>\n" },
  react: { name: "React", file: "App.jsx", icon: "atom", paper: "agua", lang: "jsx", code: "import { useState } from \"react\";\n\nfunction App() {\n  const [n, setN] = useState(0);\n  return (\n    <button onClick={() => setN(n + 1)}>\n      Tocaste {n} veces\n    </button>\n  );\n}\n" },
  tsx: { name: "React TS", file: "App.tsx", icon: "code-xml", paper: "cielo", lang: "tsx", code: "import { useState } from \"react\";\n\ntype Paso = { texto: string; hecho: boolean };\n\nfunction App() {\n  const [n, setN] = useState<number>(0);\n  const meta: Paso = { texto: \"Clicks\", hecho: n > 0 };\n  return (\n    <button onClick={() => setN(n + 1)}>\n      {meta.texto}: {n}\n    </button>\n  );\n}\n" },
  node: { name: "Node.js", file: "app.mjs", icon: "terminal", paper: "menta", lang: "node", code: "import { readFile, writeFile } from \"node:fs/promises\";\n\nawait writeFile(\"nota.txt\", \"Hola\");\nconsole.log(await readFile(\"nota.txt\", \"utf8\"));\n" },
  java: { name: "Java", file: "Main.java", icon: "coffee", paper: "lila", lang: "java", code: "String nombre = \"mundo\";\nSystem.out.println(\"Hola, \" + nombre);\n" },
  python: { name: "Python", file: "main.py", icon: "zap", paper: "hoja", lang: "python", code: "numeros = [1, 2, 3, 4, 5]\ncuadrados = [n ** 2 for n in numeros if n % 2 == 0]\nprint(\"Pares al cuadrado:\", cuadrados)\n" },
  grafico: { name: "Python, gráfico", file: "grafico.py", icon: "chart-column", paper: "hoja", lang: "python", code: "import matplotlib.pyplot as plt\n\ndias = [\"lun\", \"mar\", \"mié\", \"jue\", \"vie\"]\nventas = [12, 18, 9, 24, 31]\n\nfigura, ejes = plt.subplots()\nejes.plot(dias, ventas, linewidth=3, marker=\"o\")\nejes.set_title(\"Ventas de la semana\")\nejes.set_ylabel(\"Pedidos\")\nejes.grid(alpha=0.3)\nplt.show()\n" },
  juego: { name: "Python, juego", file: "juego.py", icon: "gamepad-2", paper: "hoja", lang: "python", code: "# Flechas: mover. Espacio: disparar.\nimport sys\n\nimport pygame\n\n\nclass Ajustes:\n    ancho, alto = 360, 420\n    fondo = (18, 20, 38)\n    nave_vel = 5\n    balas_max = 4\n\n    def __init__(self):\n        self.empezar()\n\n    def empezar(self):\n        self.bicho_vel = 1.0\n        self.puntos_por_bicho = 10\n\n\nclass Nave(pygame.sprite.Sprite):\n    def __init__(self, ajustes):\n        super().__init__()\n        self.ajustes = ajustes\n        self.image = pygame.Surface((34, 24), pygame.SRCALPHA)\n        pygame.draw.polygon(\n            self.image, (120, 220, 255),\n            [(17, 0), (34, 24), (17, 17), (0, 24)])\n        self.rect = self.image.get_rect()\n        self.rect.midbottom = (ajustes.ancho // 2, ajustes.alto - 12)\n\n    def update(self):\n        teclas = pygame.key.get_pressed()\n        if teclas[pygame.K_LEFT] and self.rect.left > 0:\n            self.rect.x -= self.ajustes.nave_vel\n        if teclas[pygame.K_RIGHT] and self.rect.right < self.ajustes.ancho:\n            self.rect.x += self.ajustes.nave_vel\n\n\nclass Bala(pygame.sprite.Sprite):\n    def __init__(self, nave):\n        super().__init__()\n        self.image = pygame.Surface((4, 12))\n        self.image.fill((255, 225, 90))\n        self.rect = self.image.get_rect(midbottom=nave.rect.midtop)\n\n    def update(self):\n        self.rect.y -= 8\n        if self.rect.bottom < 0:\n            self.kill()\n\n\nclass Bicho(pygame.sprite.Sprite):\n    def __init__(self, x, y):\n        super().__init__()\n        self.image = pygame.Surface((26, 20), pygame.SRCALPHA)\n        pygame.draw.ellipse(self.image, (255, 120, 140), (0, 2, 26, 16))\n        pygame.draw.circle(self.image, (20, 20, 30), (8, 9), 3)\n        pygame.draw.circle(self.image, (20, 20, 30), (18, 9), 3)\n        self.rect = self.image.get_rect(topleft=(x, y))\n\n\nclass Juego:\n    def __init__(self):\n        pygame.init()\n        self.ajustes = Ajustes()\n        self.pantalla = pygame.display.set_mode(\n            (self.ajustes.ancho, self.ajustes.alto))\n        self.letra = pygame.font.Font(None, 28)\n        self.reloj = pygame.time.Clock()\n        self.record = 0\n        self.nueva_partida()\n        self.jugando = False\n\n    def nueva_partida(self):\n        self.ajustes.empezar()\n        self.puntos, self.nivel, self.vidas = 0, 1, 3\n        self.jugando = True\n        self.nave = pygame.sprite.GroupSingle(Nave(self.ajustes))\n        self.balas = pygame.sprite.Group()\n        self.crear_flota()\n\n    def crear_flota(self):\n        self.bichos = pygame.sprite.Group()\n        self.direccion = 1\n        self.avance = 0.0\n        for fila in range(3):\n            for columna in range(6):\n                self.bichos.add(Bicho(24 + columna * 46, 44 + fila * 34))\n\n    def revisar_eventos(self):\n        for evento in pygame.event.get():\n            if evento.type == pygame.QUIT:\n                pygame.quit()\n                sys.exit()\n            toque = evento.type == pygame.MOUSEBUTTONDOWN\n            espacio = (evento.type == pygame.KEYDOWN\n                       and evento.key == pygame.K_SPACE)\n            if not self.jugando and (toque or espacio):\n                self.nueva_partida()\n            elif espacio and len(self.balas) < self.ajustes.balas_max:\n                self.balas.add(Bala(self.nave.sprite))\n\n    def mover_flota(self):\n        self.avance += self.ajustes.bicho_vel\n        paso, self.avance = int(self.avance), self.avance % 1\n        for bicho in self.bichos:\n            bicho.rect.x += paso * self.direccion\n        orilla = any(b.rect.right >= self.ajustes.ancho or b.rect.left <= 0\n                     for b in self.bichos)\n        if orilla:\n            self.direccion *= -1\n            for bicho in self.bichos:\n                bicho.rect.x += 2 * self.direccion\n                bicho.rect.y += 12\n\n    def revisar_choques(self):\n        caidos = pygame.sprite.groupcollide(\n            self.balas, self.bichos, True, True)\n        for grupo in caidos.values():\n            self.puntos += self.ajustes.puntos_por_bicho * len(grupo)\n        self.record = max(self.record, self.puntos)\n        if not self.bichos:\n            self.nivel += 1\n            self.ajustes.bicho_vel *= 1.3\n            self.ajustes.puntos_por_bicho += 5\n            self.crear_flota()\n        abajo = any(b.rect.bottom >= self.ajustes.alto for b in self.bichos)\n        if abajo or pygame.sprite.spritecollideany(\n                self.nave.sprite, self.bichos):\n            self.vidas -= 1\n            self.balas.empty()\n            self.crear_flota()\n            self.jugando = self.vidas > 0\n\n    def escribir(self, texto, **lugar):\n        imagen = self.letra.render(texto, True, (235, 238, 250))\n        self.pantalla.blit(imagen, imagen.get_rect(**lugar))\n\n    def dibujar(self):\n        self.pantalla.fill(self.ajustes.fondo)\n        self.nave.draw(self.pantalla)\n        self.balas.draw(self.pantalla)\n        self.bichos.draw(self.pantalla)\n        self.escribir(f\"{self.puntos}\", topleft=(10, 8))\n        self.escribir(f\"Máx. {self.record}\", topleft=(10, 30))\n        self.escribir(f\"Nivel {self.nivel}  Vidas {self.vidas}\",\n                      topright=(self.ajustes.ancho - 10, 8))\n        if not self.jugando:\n            self.escribir(\"Toca para jugar\",\n                          center=self.pantalla.get_rect().center)\n        pygame.display.flip()\n\n    def correr(self):\n        while True:\n            self.revisar_eventos()\n            if self.jugando:\n                self.nave.update()\n                self.balas.update()\n                self.mover_flota()\n                self.revisar_choques()\n            self.dibujar()\n            self.reloj.tick(60)\n\n\nJuego().correr()\n" },
  django: { name: "Django", file: "proyecto", icon: "globe", paper: "hoja", lang: "python", base: "django", code: "# archivo: diario/models.py\nfrom django.db import models\n\n\nclass Tema(models.Model):\n    texto = models.CharField(max_length=100)\n\n    def __str__(self):\n        return self.texto\n\n\n# archivo: diario/views.py\nfrom django.shortcuts import render\nfrom .models import Tema\n\n\ndef temas(request):\n    return render(request, \"temas.html\", {\"temas\": Tema.objects.all()})\n\n\n# archivo: config/urls.py\nfrom django.urls import path\nfrom diario import views\n\nurlpatterns = [path(\"\", views.temas, name=\"temas\")]\n\n# archivo: diario/templates/temas.html\n<h1>Mis temas</h1>\n<ul>\n  {% for tema in temas %}\n    <li>{{ tema }}</li>\n  {% empty %}\n    <li>Todavía no hay ninguno.</li>\n  {% endfor %}\n</ul>\n\n# archivo: main.py\nfrom compila import ver\nfrom diario.models import Tema\n\nTema.objects.create(texto=\"Python\")\nTema.objects.create(texto=\"Django\")\nver(\"/\")\n" },
  bash: { name: "Bash / Linux", file: "script.sh", icon: "square-terminal", paper: "menta", lang: "bash", base: "proyecto", code: "#!/usr/bin/env bash\n# Cuenta los errores del registro\nerrores=$(grep -c ERROR logs/app.log)\necho \"Hay $errores errores\"\n\nfor archivo in src/*.js; do\n  echo \"$archivo: $(wc -l < \"$archivo\") líneas\"\ndone\n" },
  sql: { name: "SQL libre", file: "consulta.sql", icon: "database", paper: "rosa", lang: "sql", base: "libre", code: "CREATE TABLE tareas (\n  id INTEGER PRIMARY KEY,\n  titulo TEXT NOT NULL,\n  hecha INTEGER DEFAULT 0\n);\n\nINSERT INTO tareas (titulo, hecha) VALUES\n  ('Practicar SQL', 1),\n  ('Crear mis tablas', 0);\n\nSELECT id, titulo,\n  CASE hecha WHEN 1 THEN 'Sí' ELSE 'No' END AS hecha\nFROM tareas;\n" },
  tienda: { name: "SQL, tienda", file: "tienda.sql", icon: "database", paper: "rosa", lang: "sql", base: "tienda", code: "SELECT nombre, precio\nFROM productos\nORDER BY precio DESC;\n" },
  deposito: { name: "SQL, depósito", file: "deposito.sql", icon: "warehouse", paper: "rosa", lang: "sql", base: "deposito", code: "SELECT producto, SUM(cajas) AS cajas\nFROM pallets\nGROUP BY producto;\n" },
  git: { name: "Git", file: "terminal", icon: "git-branch", paper: "mandarina", lang: "git", base: "equipo", code: "" }
};
const NOTE_HELP = {
  js: "Motor JavaScript (ES2023) aislado con consola, async/await y temporizadores.",
  ts: "Compilador oficial de TypeScript 5 con comprobación estricta de tipos y ejecución real.",
  react: "Se compila JSX y se dibuja el componente App en vivo.",
  tsx: "Comprueba tipos de React + TypeScript y dibuja el componente App en vivo.",
  node: "Entorno Node.js con fs, path, http, streams, crypto, url, util, assert, os y require().",
  java: "Compilador javac (OpenJDK) integrado: escribe un programa completo o líneas sueltas.",
  python: "Python 3.14 completo, sin conexión: biblioteca estándar, matplotlib, numpy, pygame, pygal, requests y Django. Para usar varios archivos, empieza cada uno con «# archivo: nombre.py».",
  grafico: "matplotlib y pygal dibujan debajo del código. Con plt.show() aparece el gráfico.",
  juego: "pygame de verdad: se juega con los botones de la pantalla o con el teclado.",
  django: "Un proyecto de Django ya creado, con una app llamada diario. ver(\"/ruta/\") muestra una página.",
  bash: "Bash completo, sin conexión: guiones, funciones, arrays y unos 80 programas (grep, sed, awk, find, jq, tar…). Cada ejecución empieza en una copia nueva de /proyecto.",
  sql: "Motor SQLite completo: crea tus propias tablas, inserta datos y ejecuta cualquier consulta.",
  tienda: "Motor SQLite con la base de la tienda. Cada ejecución parte con sus datos iniciales.",
  deposito: "Motor SQLite con la base del depósito. Cada ejecución parte con sus datos iniciales.",
  web: "HTML, <style> y <script> en un solo archivo con vista previa y consola en vivo.",
  git: "Motor Git completo con historial visual, ramas, commits, merge y editor de archivos."
};

const cleanNote = v => (v && typeof v === "object" && typeof v.name === "string" && typeof v.code === "string" && Object.hasOwn(NOTE_KINDS, v.kind) && Number.isFinite(v.at)
  ? { name: v.name.slice(0, 80), kind: v.kind, code: v.code, at: v.at } : null);
// Una borrada queda anotada como "", para que se borre también en los otros dispositivos.
const noteRow = note => (note === "" ? "" : JSON.stringify([note.name, note.kind, note.at, note.code]));
function noteFromRow(text) {
  if (text === "") return "";
  try {
    const [name, kind, at, code] = JSON.parse(text);
    return cleanNote({ name, kind, at, code });
  } catch (e) { return null; }
}
const liveNotes = () => Object.entries(state.notes).filter(([, note]) => note).sort((a, b) => b[1].at - a[1].at);

function createNote(kind, { name = "", code = NOTE_KINDS[kind].code } = {}) {
  const id = "cuaderno-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8).padEnd(6, "0");
  state.notes[id] = { name, kind, code, at: Date.now() };
  saveState();
  return id;
}
function changeNote(id, changes) {
  if (!state.notes[id]) return;
  Object.assign(state.notes[id], changes, { at: Date.now() });
  saveState();
}
function removeNote(id) {
  const note = state.notes[id];
  state.notes[id] = "";
  saveState();
  location.hash = "cuaderno";
  showToast("Nota borrada.", "Deshacer", () => {
    state.notes[id] = { ...note, at: Date.now() };
    saveState();
    if (currentView === "cuaderno") renderNotebook();
  });
}
// Una nota nueva que quedó como estaba no se guarda.
function dropEmptyNote(id) {
  const note = state.notes[id];
  if (!note || note.name || note.code !== NOTE_KINDS[note.kind].code) return;
  if (cloud.userId) state.notes[id] = ""; else delete state.notes[id]; // quizá ya se subió
  saveState();
}

// ===== Lista =====
const noteTitle = note => note.name || note.code.split("\n").map(l => l.replace(/^\s*(?:\/\/|--|#|<!--)\s*/, "").trim()).find(Boolean) || "Sin nombre";
function renderNotebook() {
  const notes = liveNotes();
  const list = node("ul", "exercise-list", ...notes.map(([id, note]) => {
    const link = node("a", "", node("span", "name", noteTitle(note), node("small", "", NOTE_KINDS[note.kind].name + ", " + dayFormat.format(new Date(note.at)))));
    link.href = "#cuaderno/" + id;
    return node("li", "", link);
  }));
  const kinds = node("div", "note-kinds", ...Object.entries(NOTE_KINDS).map(([kind, { name, icon: mark, paper }]) => {
    const button = actionButton(name, "", () => { location.hash = "cuaderno/" + createNote(kind); });
    button.insertAdjacentHTML("afterbegin", icon(mark));
    button.dataset.paper = paper;
    return button;
  }));
  $("notebook").replaceChildren(
    node("header", "head", node("h1", "", "Cuaderno")),
    node("p", "muted", "Ejecuta cualquier código dentro de la app, sin enunciado ni tests. Todos los motores corren en tu dispositivo."), kinds,
    ...(notes.length ? [node("section", "", node("h2", "", "Tus notas"), list)] : [node("p", "muted", "Todavía no hay notas. Elige un lenguaje arriba para empezar.")]));
}

// ===== Una nota =====
function renderNote(id) {
  const note = state.notes[id], { lang, base, name, file, paper } = NOTE_KINDS[note.kind];
  const back = node("a", "quiet-btn");
  back.href = "#cuaderno";
  back.innerHTML = icon("chevron-left") + "Cuaderno";
  const title = node("input", "note-title");
  Object.assign(title, { value: note.name, placeholder: "Ponle un nombre", maxLength: 80, enterKeyHint: "done" });
  title.setAttribute("aria-label", "Nombre de la nota");
  title.addEventListener("input", () => changeNote(id, { name: title.value.trim() }));
  title.addEventListener("keydown", e => { if (e.key === "Enter") title.blur(); });
  const save = code => changeNote(id, { code });
  let body, area = null, copyText = () => state.notes[id].code;
  const copy = actionButton("Copiar", "quiet-btn", async () => {
    let text = "Copiado";
    try { await navigator.clipboard.writeText(copyText()); } catch (e) { text = "No se pudo copiar"; }
    copy.textContent = text;
    setTimeout(() => { copy.textContent = "Copiar"; }, 2000);
  });
  const order = lang !== "git" && formatterFor(lang) ? actionButton("Ordenar", "quiet-btn", () => orderArea(area, lang, code => { area.value = code; area.dispatchEvent(new Event("input")); }, order)) : null;
  if (lang === "git") {
    const terminal = createTerminal({ base }, { commands: commandLines(note.code), onChange: save });
    body = node("div", "live", terminal.box);
  } else {
    let stdinField = null, stdinBox = null;
    if (lang === "java" || lang === "python" || lang === "bash") {
      stdinField = node("textarea", "stdin-input");
      Object.assign(stdinField, { rows: 2, spellcheck: false, placeholder: lang === "python" ? "Líneas para input()…" : lang === "bash" ? "Líneas para read…" : "Líneas para Scanner(System.in)…" });
      stdinField.setAttribute("aria-label", lang === "python" ? "Entrada estándar para Python" : lang === "bash" ? "Entrada estándar para Bash" : "Entrada estándar para Java");
      stdinBox = node("details", "stdin-box", node("summary", "", lang === "python" ? "Entrada (input)" : lang === "bash" ? "Entrada (read)" : "Entrada (System.in)"), stdinField);
    }
    body = liveCode({
      code: note.code,
      lang: note.kind === "web" ? "web" : lang,
      base,
      onChange: save,
      stdin: stdinField ? () => stdinField.value : undefined,
      ide: { file, paper, tools: [...(order ? [order] : []), copy], extra: stdinBox }
    });
    area = body.querySelector(".live-code textarea");
    area.setAttribute("aria-label", "Código de la nota");
    if (order) {
      order.setAttribute("aria-label", "Ordenar código");
      area.addEventListener("keydown", e => { if (isOrderKey(e)) { e.preventDefault(); order.click(); } });
    }
    body.append(symbolDock(area, note.kind === "web" ? "html" : SYMBOLS[lang] ? lang : "js", () => { area.blur(); body.querySelector(".live-actions .btn").click(); }));
  }
  const badge = node("span", "note-lang-chip", name);
  if (paper) badge.dataset.paper = paper;
  $("notebook").replaceChildren(
    node("div", "practice-bar", back, badge), node("h1", "note-heading", title),
    ...(NOTE_HELP[note.kind] ? [node("p", "muted note-help", NOTE_HELP[note.kind])] : []), body,
    node("div", "note-tools", ...(lang === "git" ? [copy] : []), actionButton("Borrar nota", "quiet-btn", () => removeNote(id))));
}
// La barra de símbolos, para un editor que no es el de los ejercicios.
function symbolDock(area, kind, onRun) {
  const bar = node("div", "symbol-bar"), run = actionButton("", "dock-run is-send", onRun);
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Símbolos de código");
  run.setAttribute("aria-label", "Ejecutar");
  run.innerHTML = icon("play");
  run.addEventListener("mousedown", e => e.preventDefault());
  fillSymbols(bar, kind, area);
  return node("div", "dock", bar, run);
}

// ===== Página web completa =====
// Corre en un marco aislado, con su propia consola. page: { frame, box }.
let stopWebPage = () => {};
function runWebPage(code, onLog, { frame, box }) {
  stopWebPage();
  const key = Math.random().toString(36).slice(2), iframe = document.createElement("iframe");
  iframe.setAttribute("sandbox", "allow-scripts allow-forms allow-modals");
  iframe.title = "Tu página";
  iframe.className = "web-page";
  const hear = ({ data, source }) => {
    if (source !== iframe.contentWindow || !data || data.key !== key) return;
    if (data.type === "console") onLog(data);
    else if (data.type === "error") onLog({ level: "error", text: data.message });
  };
  window.addEventListener("message", hear);
  stopWebPage = () => { window.removeEventListener("message", hear); iframe.remove(); stopWebPage = () => {}; };
  function hook(tools, key, max) {
    const send = data => parent.postMessage({ ...data, key }, "*"), { hookConsole, describeError } = tools(send, max);
    hookConsole();
    addEventListener("error", e => { if (e.message) send({ type: "error", message: e.error ? describeError(e.error).replace(/ \(línea \d+\)$/, "") : e.message }); });
    addEventListener("unhandledrejection", e => send({ type: "error", message: describeError(e.reason) }));
    document.currentScript.remove();
  }
  iframe.srcdoc = "<!doctype html><html lang=\"es\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\"><script>(" + (hook + ")(" + sandboxTools + "," + JSON.stringify(key) + "," + MAX_CONSOLE_LINES + ")").replace(/<\/script/gi, "<\\/script") + "</" + "script>" + code;
  box.hidden = false;
  frame.replaceChildren(iframe);
  // Deja que la página termine de cargar, para mostrar primero lo que imprime.
  return new Promise(resolve => { iframe.onload = () => setTimeout(() => resolve({ logs: [], error: "" }), 60); });
}

// ===== De una lección al cuaderno =====
// Con qué se puede seguir un ejemplo, o null si necesita algo que aquí no está.
function noteFromExample({ code, html, lang, network, base }) {
  if (network) return null;
  if (lang === "css") return { kind: "web", code: html + "\n\n<style>\n" + code + "\n</style>\n" };
  if (lang === "html") return { kind: "web", code: code + "\n" };
  if (html !== undefined) return { kind: "web", code: html + "\n\n<script type=\"module\">\n" + code + "\n</" + "script>\n" };
  const kind = !lang ? "js" : lang === "jsx" ? "react" : lang === "sql" ? (base || "sql") : lang;
  return Object.hasOwn(NOTE_KINDS, kind) && kind !== "git" ? { kind, code: code + "\n" } : null;
}
function keepButton(example, currentCode) {
  if (!noteFromExample(example)) return null;
  return actionButton("Al cuaderno", "quiet-btn", () => {
    const { kind, code } = noteFromExample({ ...example, code: currentCode() });
    const id = createNote(kind, { code, name: currentView === "leccion" ? $("lessonTitle").textContent : "" });
    showToast("Guardado en el cuaderno.", "Abrir", () => { location.hash = "cuaderno/" + id; });
  });
}
