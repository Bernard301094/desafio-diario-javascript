"use strict";
/* La terminal de práctica de Git: escribes una orden, ves lo que responde git.js y,
   debajo, cómo quedan el historial y los archivos. Lo que se guarda de un ejercicio
   son las órdenes, una por línea: al volver, se repiten desde el principio. */

const isGit = ex => ex.lang === "git";
const REPO_TEXT = {
  vacio: "Empiezas en una carpeta vacía, sin repositorio.",
  tienda: "Empiezas en un proyecto con 3 commits en main: README.md, productos.js y total.js.",
  equipo: "Empiezas en un proyecto con 3 commits, conectado a un servidor que compartes con Luis."
};
const repoSetup = ({ base, extra = "" }) => REPOS[base] + "\n" + extra;
const commandLines = text => text.split("\n").map(l => l.trim()).filter(Boolean);

// ===== Pantalla =====
const FAIL = /^(?:fatal|error|bash|Aborting)|not a git command|^(?:cat|ls|rm|mv|cp|sed|touch|mkdir): |^ ! \[|^CONFLICT/;
// Las líneas de una respuesta, con los colores que usa Git.
function terminalLines(command, { kind, text }) {
  let zone = "";
  const diff = /\bgit (?:diff|show)\b|\s-p\b/.test(command);
  return text.split("\n").map(line => {
    if (/^Changes to be committed/.test(line)) zone = "is-good";
    else if (/^(?:Changes not staged|Untracked files|Unmerged paths)/.test(line)) zone = "is-bad";
    let color = "";
    if (/^\t/.test(line) && zone) color = zone;
    else if (diff && /^\+(?!\+\+ )/.test(line)) color = "is-good";
    else if (diff && /^-(?!-- )/.test(line)) color = "is-bad";
    else if (diff && /^@@/.test(line)) color = "is-info";
    else if (/^(?:hint:|warning:)/.test(line)) color = "is-info";
    else if (FAIL.test(line)) color = "is-bad";
    else if (/^(?:<<<<<<<|=======|>>>>>>>)/.test(line)) color = "is-info";
    const row = node("div", "term-line" + (color ? " " + color : ""));
    const id = /^((?:commit )?[0-9a-f]{7,40})(?= |$)( \([^)]*\))?/.exec(line);
    if (id && kind === "out" && /\bgit (?:log|show|reflog)\b/.test(command)) row.append(node("span", "term-id", id[0]), line.slice(id[0].length));
    else row.append(line || " ");
    return row;
  });
}

// ===== Historial =====
// Cada commit en su carril, del más nuevo al más viejo, como git log --graph.
function historyLanes(commits) {
  const lanes = [], rows = [];
  for (const commit of commits) {
    let at = lanes.indexOf(commit.id);
    if (at < 0) { at = lanes.indexOf(null); if (at < 0) at = lanes.length; lanes[at] = commit.id; }
    const before = [...lanes];
    lanes.forEach((id, i) => { if (id === commit.id) lanes[i] = null; });
    const links = [];
    commit.parents.forEach((parent, i) => {
      let to = lanes.indexOf(parent);
      if (to < 0) { to = i || lanes[at] !== null ? lanes.indexOf(null) : at; if (to < 0) to = lanes.length; lanes[to] = parent; }
      links.push(to);
    });
    while (lanes.length && lanes[lanes.length - 1] === null) lanes.pop();
    rows.push({ commit, at, before, after: [...lanes], links });
  }
  return rows;
}
function historyView(commits) {
  const HEIGHT = 48, WIDE = 18, rows = historyLanes(commits);
  const lanes = Math.max(1, ...rows.map(r => Math.max(r.before.length, r.after.length))), list = node("ol", "commits");
  const x = lane => 10 + lane * WIDE;
  for (const { commit, at, before, after, links } of rows) {
    const width = lanes * WIDE + 4, lines = [];
    const line = (from, y1, to, y2, lane) => lines.push(`<path class="lane-${lane % 4}" d="M${x(from)} ${y1}C${x(from)} ${(y1 + y2) / 2} ${x(to)} ${(y1 + y2) / 2} ${x(to)} ${y2}"/>`);
    before.forEach((id, i) => {
      if (id === commit.id && commits[0] !== commit && rows.some(r => r.commit !== commit && r.commit.parents.includes(id))) line(i, 0, at, HEIGHT / 2, i);
      else if (id && id !== commit.id) line(i, 0, after.indexOf(id) < 0 ? i : i, HEIGHT, i);
    });
    for (const to of links) line(at, HEIGHT / 2, to, HEIGHT, to);
    const art = node("span", "commits-art");
    art.innerHTML = `<svg width="${width}" height="${HEIGHT}" viewBox="0 0 ${width} ${HEIGHT}" aria-hidden="true">${lines.join("")}<circle class="lane-${at % 4}" cx="${x(at)}" cy="${HEIGHT / 2}" r="6"/></svg>`;
    const labels = commit.labels.map(({ kind, text }) => node("span", "ref is-" + kind, text));
    list.append(node("li", "", art, node("div", "commits-text", node("p", "", ...labels, commit.title), node("p", "muted", commit.short + ", " + commit.author))));
  }
  return list;
}

// ===== Sugerencias =====
const GIT_COMMANDS = ["status", "add", "commit", "log", "diff", "switch", "branch", "merge", "restore", "reset", "revert", "stash", "show", "push", "pull", "fetch", "rebase", "cherry-pick", "reflog", "tag", "rm", "remote", "init", "checkout"];
const GIT_NEXT = {
  add: ["."], commit: ["-m \"\"", "-am \"\"", "--amend --no-edit"], log: ["--oneline", "--oneline --all"], diff: ["--staged"], switch: ["-c "], merge: ["--abort"], restore: ["--staged "],
  reset: ["--soft HEAD~1", "--hard "], revert: ["HEAD"], stash: ["pop", "list", "-u"], push: ["-u origin "], pull: ["--rebase", "--no-rebase"], branch: ["-d ", "-a"], rebase: ["--continue", "--abort"], show: ["--stat"], rm: ["--cached "]
};
const WITH_BRANCH = /^(?:switch|merge|branch|rebase|checkout|cherry-pick|push|log|diff)$/, WITH_FILE = /^(?:add|restore|diff|rm|checkout)$/;
// Lo que se puede escribir a continuación: [{ text, insert, drop }], con cuántas letras reemplaza.
function terminalSuggestions(line, computer) {
  const { repo } = computer, word = /\S*$/.exec(line)[0], before = line.slice(0, line.length - word.length).trim().split(/\s+/).filter(Boolean);
  const offer = list => [...new Set(list)].filter(t => t !== word && t.toLowerCase().startsWith(word.toLowerCase())).slice(0, 14).map(text => ({ text: text.trim(), insert: text, drop: word.length }));
  const files = [...computer.work.keys()].sort();
  if (!before.length) return offer(repo ? ["git ", "cat ", "echo \"\" >> ", "ls"] : ["git init", "echo \"\" > ", "ls"]);
  if (before[0] !== "git") return offer(files);
  if (before.length === 1) return offer(GIT_COMMANDS.map(c => c + " "));
  if (!repo) return [];
  const [, command, ...rest] = before, options = rest.length && !/^(?:push|log)$/.test(command) ? [] : GIT_NEXT[command] || [];
  const changed = computer.changes(), waiting = [...changed.unstaged, ...changed.staged].map(s => s.path).concat(changed.untracked, changed.unmerged);
  const own = WITH_BRANCH.test(command) ? [...repo.heads.keys()].filter(n => n !== computer.branch || command === "push") : [];
  return offer([...options, ...(command === "push" && !rest.includes("origin") ? ["origin "] : own), ...(WITH_FILE.test(command) ? (command === "rm" ? files : waiting) : [])]);
}
// Un archivo cambiado a mano es también una orden, que sirve en cualquier terminal.
const writeCommand = (path, text) => "printf '" + text.replace(/\\/g, "\\\\").replace(/%/g, "%%").replace(/\n/g, "\\n").replace(/\t/g, "\\t").replace(/'/g, "'\\''") + "' > " + (/^[\w./-]+$/.test(path) ? path : "\"" + path + "\"");

// ===== La terminal =====
// onChange recibe las órdenes escritas hasta ahora.
function createTerminal(ex, { onChange = () => {}, commands = [] } = {}) {
  const setup = repoSetup(ex);
  let git, done = [], recall = 0;
  const screen = node("div", "term-screen");
  screen.setAttribute("role", "log");
  screen.setAttribute("aria-label", "Respuestas de la terminal");
  screen.tabIndex = 0;
  const input = node("input");
  Object.assign(input, { type: "text", spellcheck: false, enterKeyHint: "send", placeholder: "git status" });
  for (const name of ["autocapitalize", "autocomplete", "autocorrect"]) input.setAttribute(name, "off");
  input.setAttribute("aria-label", "Escribe una orden");
  const prompt = node("form", "term-prompt", node("span", "", "$"), input);
  const send = node("button", "term-send");
  send.setAttribute("aria-label", "Ejecutar la orden");
  send.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg>';
  prompt.append(send);
  const chips = node("div", "term-chips");
  const undo = actionButton("Deshacer la última", "quiet-btn", () => { play(done.slice(0, -1)); onChange(done.join("\n")); });
  const files = node("div", "term-files"), history = node("div", "term-history");
  const box = node("div", "terminal", screen, chips, prompt, node("div", "term-tools", undo), history, files);

  function show(command, { lines, notes }) {
    screen.append(node("div", "term-command", node("span", "", "$ "), command));
    for (const line of lines) screen.append(...terminalLines(command, line));
    for (const note of notes) screen.append(node("div", "term-note", note));
  }
  function execute(command) {
    if (/^clear$/.test(command)) { screen.replaceChildren(); return; }
    show(command, git.run(command));
    done.push(command);
  }
  function play(list) {
    git = createGit(setup);
    done = [];
    screen.replaceChildren(node("div", "term-note", REPO_TEXT[ex.base]));
    list.forEach(execute);
    refresh();
  }
  function run(command) {
    execute(command);
    recall = 0;
    refresh();
    onChange(done.join("\n"));
  }
  let openFile = null;
  function refresh() {
    undo.hidden = !done.length;
    screen.scrollTop = screen.scrollHeight;
    suggest();
    const { yo } = git.people, commits = git.graph();
    history.replaceChildren(...(commits.length ? [node("h2", "", "Historial"), historyView(commits)] : []));
    const names = [...yo.work.keys()].sort(), changed = yo.repo ? yo.changes() : null;
    const mark = path => (!changed ? "" : changed.unmerged.includes(path) ? "en conflicto" : changed.untracked.includes(path) ? "nuevo" : changed.staged.some(s => s.path === path && s.kind === "new file") ? "preparado"
      : changed.unstaged.some(s => s.path === path) ? "cambiado" : changed.staged.some(s => s.path === path) ? "preparado" : "");
    if (!names.includes(openFile)) openFile = null;
    const tabs = node("div", "sql-tabs", ...names.map(path => {
      const tab = actionButton(path, "", () => { openFile = openFile === path ? null : path; refresh(); });
      if (mark(path)) tab.append(node("small", "", mark(path)));
      tab.setAttribute("aria-pressed", String(openFile === path));
      return tab;
    }));
    files.replaceChildren(...(names.length ? [node("h2", "", "Archivos"), tabs, ...(openFile ? [fileEditor(openFile, yo.work.get(openFile))] : [])] : []));
  }
  function fileEditor(path, text) {
    const area = node("textarea", "term-edit");
    area.value = text;
    area.rows = Math.min(14, text.split("\n").length + 1);
    area.spellcheck = false;
    for (const name of ["autocapitalize", "autocomplete", "autocorrect"]) area.setAttribute(name, "off");
    area.setAttribute("aria-label", "Contenido de " + path);
    const save = actionButton("Guardar " + path, "btn", () => run(writeCommand(path, area.value)));
    save.hidden = true;
    area.addEventListener("input", () => { save.hidden = area.value === text; });
    typingMode(area);
    return node("div", "", area, save);
  }
  function suggest() {
    chips.replaceChildren(...(done.length ? [chip("↑", "Repetir la orden anterior", () => older(1))] : []), ...terminalSuggestions(input.value, git.people.yo).map(({ text, insert, drop }) => chip(text, "Escribir " + text, () => {
      const start = input.value.slice(0, input.value.length - drop);
      input.value = start + insert;
      const quote = insert.indexOf("\"\""), at = start.length + (quote < 0 ? insert.length : quote + 1);
      input.focus({ preventScroll: true });
      input.setSelectionRange(at, at);
      suggest();
    })));
    chips.scrollLeft = 0;
  }
  function chip(text, name, action) {
    const button = actionButton(text, "symbol", action);
    button.setAttribute("aria-label", name);
    button.addEventListener("mousedown", e => e.preventDefault()); // que no se cierre el teclado
    return button;
  }
  function older(step) {
    recall = Math.max(0, Math.min(done.length, recall + step));
    input.value = recall ? done[done.length - recall] : "";
    input.focus({ preventScroll: true });
    suggest();
  }
  input.addEventListener("input", suggest);
  input.addEventListener("keydown", e => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    older(e.key === "ArrowUp" ? 1 : -1);
  });
  typingMode(input);
  prompt.addEventListener("submit", e => {
    e.preventDefault();
    // El teclado del celular cambia las comillas y une dos guiones.
    const command = input.value.replace(/[“”]/g, "\"").replace(/[‘’]/g, "'").replace(/—/g, "--").trim();
    if (!command) return;
    input.value = "";
    run(command);
    if (touch.matches) prompt.scrollIntoView({ block: "nearest" });
  });
  play(commands);
  return { box, input, run, play, commands: () => done };
}
// Mientras se escribe, la navegación deja su lugar.
function typingMode(field) {
  field.addEventListener("focus", () => { if (touch.matches) document.body.classList.add("is-typing"); });
  field.addEventListener("blur", () => document.body.classList.remove("is-typing"));
}

// ===== Ejercicios =====
let gitTerminal = null; // la del ejercicio abierto
function renderTerminal(ex) {
  $("gitBox").hidden = !isGit(ex);
  document.body.classList.toggle("is-git", isGit(ex));
  if (!isGit(ex)) { gitTerminal = null; $("gitBox").replaceChildren(); return; }
  gitTerminal = createTerminal(ex, { commands: commandLines(editor.value), onChange: code => {
    lastActivity = Date.now();
    editor.value = code;
    saveDraft(code);
  } });
  $("gitBox").replaceChildren(gitTerminal.box);
}
// Al reiniciar o usar la solución, la terminal repite las órdenes nuevas.
function syncTerminal(code) {
  if (gitTerminal && gitTerminal.commands().join("\n") !== commandLines(code).join("\n")) gitTerminal.play(commandLines(code));
}
const lookAt = (state, path) => [].concat(path).reduce((value, key) => (value == null ? undefined : value[key]), state);
// Cada test mira una parte de cómo quedó todo: { text, look, expected }.
function executeGit(code, ex) {
  const git = createGit(repoSetup(ex)), notes = [];
  if (!commandLines(code).length) return { status: "load-error", rows: [], logs: [], message: "Todavía no escribiste ninguna orden." };
  for (const command of commandLines(code)) git.run(command);
  const state = git.state();
  const rows = ex.tests.map(({ look, expected }) => {
    const actual = lookAt(state, look);
    return { ok: JSON.stringify(actual) === JSON.stringify(expected), actual: actual === undefined ? "nada" : formatValue(actual) };
  });
  if (state.conflictos && state.conflictos.length) notes.push("Quedó un conflicto sin resolver en " + state.conflictos.join(", ") + ".");
  return { status: "done", rows, logs: [], mutated: false, message: "", stuckTest: -1, notes };
}

// ===== Lecciones =====
function runGitSnippet(code, base) {
  const git = createGit(repoSetup({ base })), logs = [];
  for (const command of commandLines(code)) for (const { text } of git.run(command).lines) logs.push(...text.split("\n").map(line => ({ level: "log", text: line })));
  return { logs, error: "" };
}
// El ejemplo de un paso: las órdenes, y la terminal con lo que responden.
function liveTerminal({ code, base }) {
  const block = node("div", "live");
  const list = codeBlock(code, "git");
  let terminal = null;
  const run = actionButton("Ejecutar", "btn", () => {
    const first = !terminal;
    if (first) { terminal = createTerminal({ base }); block.append(terminal.box); }
    terminal.play(commandLines(code));
    run.textContent = "Empezar de nuevo";
    if (first) terminal.box.scrollIntoView({ block: "nearest" });
  });
  block.append(list, node("div", "live-actions", run));
  return block;
}
