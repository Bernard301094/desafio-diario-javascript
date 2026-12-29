"use strict";
/* Proyectos guiados: una app construida por etapas. El contenido está en
   proyectos.js. Cada etapa es un ejercicio más, con id "proyecto-<id>-<número>",
   así que usa el mismo editor, los mismos tests y la misma sincronización. No
   entra en el desafío diario, ni en Practicar, ni en el repaso. */

const stageId = (project, i) => "proyecto-" + project.id + "-" + (i + 1);

// Los tests de las etapas anteriores siguen valiendo: lo nuevo no puede romper lo
// que ya funcionaba. Los de la etapa van primero.
function projectStages(project) {
  return project.stages.map((stage, i) => ({
    ...stage, id: stageId(project, i), project, stage: i, topic: project.title, difficulty: project.difficulty,
    lang: project.lang, fn: project.fn || "", example: "", html: project.html, css: project.css, network: project.network, preview: project.preview,
    starter: i ? project.stages[i - 1].solution + "\n" : project.starter,
    tests: [...stage.tests, ...project.stages.slice(0, i).reverse().flatMap(s => s.tests)]
  }));
}
const PROJECT_STAGES = PROJECTS.flatMap(projectStages);

const stagesDone = project => project.stages.filter((_, i) => state.solved[stageId(project, i)]).length;
const projectDone = project => stagesDone(project) === project.stages.length;
const nextStage = project => project.stages.findIndex((_, i) => !state.solved[stageId(project, i)]);

// Una etapa empieza con lo que escribiste en la anterior, si la resolviste.
function inheritedCode({ project, stage }) {
  if (!stage) return null;
  const id = stageId(project, stage - 1);
  return state.solved[id] && state.practice[id] ? state.practice[id].draft : null;
}

// El enunciado de una etapa: párrafos y lista de lo que tiene que hacer.
function describeStage(element, text) {
  const blocks = [];
  let list = null;
  for (const line of text.split("\n")) {
    if (line.startsWith("- ")) {
      if (!list) blocks.push(list = node("ul", "goals"));
      list.append(node("li", "", ...withCode(line.slice(2))));
    } else {
      list = null;
      if (line) blocks.push(node("p", "", ...withCode(line)));
    }
  }
  element.replaceChildren(...blocks);
}

function projectLink(project) {
  const done = stagesDone(project), total = project.stages.length;
  const mark = node("span", "state", done === total ? "✓" : "");
  if (done === total) {
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", "Terminado");
  }
  const a = node("a", "", mark, node("span", "name", project.title, node("small", "", done && done < total ? "Vas por la etapa " + (nextStage(project) + 1) + " de " + total : total + " etapas. " + project.skills)), levelBadge(project.difficulty));
  a.href = "#proyecto/" + project.id;
  return node("li", "", a);
}

// Tu última versión, si ya lo terminaste; si no, la de ejemplo.
function finishedCode(project) {
  const last = project.stages.length - 1, own = projectDone(project) && state.practice[stageId(project, last)];
  return (own && own.draft) || project.stages[last].solution;
}

function renderProject(id) {
  closePreview();
  const project = PROJECTS.find(p => p.id === id), done = stagesDone(project), total = project.stages.length;
  $("projectSteps").replaceChildren(...project.stages.map((_, i) => node("i", state.solved[stageId(project, i)] ? "is-done" : i === nextStage(project) ? "is-now" : "")));
  $("projectSteps").setAttribute("aria-label", done + " de " + total + " etapas completadas");
  const next = nextStage(project);
  $("projectTitle").textContent = project.title;
  const parts = [node("p", "", ...withCode(project.summary))];
  if (next >= 0) {
    const go = linkButton((done ? "Seguir con la etapa " + (next + 1) + ": " : "Empezar: ") + project.stages[next].title, "#ejercicio/" + stageId(project, next));
    go.classList.add("btn-main");
    parts.push(go);
  } else parts.push(node("p", "done-mark", "Proyecto terminado. Todo este código es tuyo."), copyProject(project));
  parts.push(tryProject(project, next < 0));
  const list = node("ol", "exercise-list", ...project.stages.map((stage, i) => {
    const solved = !!state.solved[stageId(project, i)];
    const mark = node("span", "state", solved ? "✓" : "");
    if (solved) {
      mark.setAttribute("role", "img");
      mark.setAttribute("aria-label", "Completada");
    }
    const a = node("a", "", mark, node("span", "name", stage.title, node("small", "", "Etapa " + (i + 1))));
    a.href = "#ejercicio/" + stageId(project, i);
    return node("li", "", a);
  }));
  parts.push(node("section", "", node("h2", "", "Etapas"), list), ...readingList(id));
  $("projectBody").replaceChildren(...parts);
}

// La app terminada, para usarla ahí mismo.
function tryProject(project, own) {
  const frame = node("div"), box = node("div", "preview", frame), status = node("p", "muted");
  status.setAttribute("role", "status");
  box.hidden = true;
  const button = actionButton(own ? "Usar tu versión" : "Ver cómo queda al terminar", "btn", async () => {
    button.disabled = true;
    status.textContent = "Preparando…";
    const ex = { ...PROJECT_STAGES.find(s => s.project === project), tests: [] };
    let problem = "";
    try {
      await loadTools(ex);
      const { syntax, compiled } = compileReact(finishedCode(project), ex);
      const out = syntax.length ? { message: syntax[0] } : await executeReact(compiled, ex, { frame, box, log: () => {}, maxHeight: 900 });
      problem = out.message || "";
    } catch (e) { problem = "No se pudo descargar lo necesario. La primera vez hace falta conexión."; }
    status.textContent = problem;
    button.disabled = false;
    button.hidden = !problem;
  });
  return node("div", "try-project", button, status, box);
}

// ===== Llevarse el proyecto =====
// Con una API de práctica, la página copiada incluye la misma respuesta falsa.
const FAKE_API = network => `// API de práctica. Para usar una de verdad, borra este bloque y cambia la dirección en fetch.
const espera = 400;
function mockFetch(responder) {
  window.fetch = async (url, opciones) => {
    const { status = 200, body, delay = 0 } = await responder(String(url), opciones);
    await new Promise(listo => setTimeout(listo, delay));
    if (!status) throw new TypeError("Falló la conexión");
    return { ok: status < 400, status, json: async () => body };
  };
}
` + network;

function standalonePage(project) {
  const script = code => "<script>\n" + code.trim().replace(/<\/(script)/gi, "<\\/$1") + "\n</" + "script>";
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${project.title}</title>
<style>
${PREVIEW_CSS.trim()}
body{max-width:520px;margin:24px auto;padding:0 16px}
${project.css || ""}
</style>
</head>
<body>
${project.html}
${project.network ? script(FAKE_API(project.network)) + "\n" : ""}${script(finishedCode(project))}
</body>
</html>
`;
}
function copyProject(project) {
  const page = project.lang !== "jsx";
  const status = node("p", "muted", page
    ? "Pégalo en un archivo index.html y ábrelo en el navegador: funciona solo."
    : "Pégalo en src/App.jsx de un proyecto creado con npm create vite@latest.");
  status.setAttribute("role", "status");
  const button = actionButton(page ? "Copiar la página completa" : "Copiar el componente", "btn btn-main", async () => {
    const text = page ? standalonePage(project) : finishedCode(project);
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copiado";
      setTimeout(() => { button.textContent = page ? "Copiar la página completa" : "Copiar el componente"; }, 2500);
    } catch (e) {
      status.textContent = "No se pudo copiar desde aquí. Abre la última etapa y copia el código del editor.";
    }
  });
  return node("div", "copy-project", button, status);
}
