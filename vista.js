"use strict";
/* Ejercicios de React y del DOM. El código se ejecuta en un iframe aislado
   (sandbox): no puede tocar la app ni el progreso guardado. Allí se corren los
   tests, que usan la página como una persona, y queda la vista previa. */

let reactReady = null, reactTypesReady = null;
function loadReact() {
  if (!reactReady) {
    reactReady = loadScript("vendor/react.js");
    reactReady.catch(() => { reactReady = null; });
  }
  return reactReady;
}
function loadReactTypes() {
  if (!reactTypesReady) {
    reactTypesReady = loadScript("vendor/react-types.js");
    reactTypesReady.catch(() => { reactTypesReady = null; });
  }
  return reactTypesReady;
}

// Agrega __tick() al principio de cada bucle y función: así un bucle infinito
// lanza un error en lugar de congelar la página.
function tickTransformer(context) {
  const f = context.factory;
  const tick = () => f.createExpressionStatement(f.createCallExpression(f.createIdentifier("__tick"), undefined, []));
  const withTick = body => (ts.isBlock(body) ? f.updateBlock(body, [tick(), ...body.statements]) : f.createBlock([tick(), body], true));
  const visit = original => {
    const node = ts.visitEachChild(original, visit, context);
    if (ts.isForStatement(node)) return f.updateForStatement(node, node.initializer, node.condition, node.incrementor, withTick(node.statement));
    if (ts.isForOfStatement(node)) return f.updateForOfStatement(node, node.awaitModifier, node.initializer, node.expression, withTick(node.statement));
    if (ts.isForInStatement(node)) return f.updateForInStatement(node, node.initializer, node.expression, withTick(node.statement));
    if (ts.isWhileStatement(node)) return f.updateWhileStatement(node, node.expression, withTick(node.statement));
    if (ts.isDoStatement(node)) return f.updateDoStatement(node, withTick(node.statement), node.expression);
    if (ts.isFunctionDeclaration(node) && node.body) return f.updateFunctionDeclaration(node, node.modifiers, node.asteriskToken, node.name, node.typeParameters, node.parameters, node.type, withTick(node.body));
    if (ts.isFunctionExpression(node)) return f.updateFunctionExpression(node, node.modifiers, node.asteriskToken, node.name, node.typeParameters, node.parameters, node.type, withTick(node.body));
    if (ts.isArrowFunction(node) && ts.isBlock(node.body)) return f.updateArrowFunction(node, node.modifiers, node.typeParameters, node.parameters, node.type, node.equalsGreaterThanToken, withTick(node.body));
    return node;
  };
  return file => ts.visitNode(file, visit);
}
function compileJsx(code, transformers) {
  const output = ts.transpileModule(code, {
    fileName: "solucion.tsx",
    reportDiagnostics: true,
    transformers,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true }
  });
  return { js: output.outputText, syntax: output.diagnostics.map(d => describeDiagnostic(d, code)) };
}

// Código que corre dentro del iframe. Como workerMain, se usa como texto.
function previewMain(sandboxTools, maxLines) {
  const send = data => parent.postMessage(data, "*");
  const { show, deepEqual, describeError, hookConsole, setTest } = sandboxTools(send, maxLines);
  const STEP_MS = 2000;
  let deadline = Infinity, lastError = null, reloaded = false, stuck = false, root = null, container = null;
  const warnings = [];
  const timers = new Set();

  // Los avisos de React llegan con formato ("%s"): se arma el texto final, se
  // recuerdan (para warned) y no se repiten.
  hookConsole();
  const printError = console.error;
  console.error = (...args) => {
    const isReactWarning = typeof args[0] === "string" && (args[0].includes("%s") || args[0].startsWith("Maximum update depth"));
    if (isReactWarning) {
      let i = 1;
      args = [args[0].replace(/%s/g, () => String(args[i++] ?? "")).split("\n")[0].trim()];
      // Los errores al dibujar ya se muestran en su test.
      if (warnings.includes(args[0]) || /^(The above error|An error occurred in the|Error: )/.test(args[0])) return;
      warnings.push(args[0]);
    }
    printError(...args);
  };

  const resetDeadline = () => { deadline = performance.now() + STEP_MS; };
  window.__tick = () => {
    if (performance.now() > deadline) {
      stuck = true;
      throw new Error("Tardó más de 2 segundos: puede ser un bucle infinito o un efecto que cambia el estado en cada dibujo");
    }
  };
  const realSetInterval = window.setInterval.bind(window), realClear = window.clearInterval.bind(window);
  window.setInterval = (...args) => { const id = realSetInterval(...args); timers.add(id); return id; };
  window.clearInterval = window.clearTimeout = id => { timers.delete(id); realClear(id); };
  window.addEventListener("error", e => { e.preventDefault(); lastError = e.error || new Error(e.message); });
  window.addEventListener("unhandledrejection", e => { e.preventDefault(); lastError = e.reason; });
  // Si el componente no frena el envío, el navegador recargaría la página.
  window.addEventListener("submit", e => {
    if (!e.defaultPrevented) reloaded = true;
    e.preventDefault();
  });
  window.addEventListener("click", e => { if (e.target.closest && e.target.closest("a")) e.preventDefault(); });

  const noFetch = () => Promise.reject(new TypeError("Este ejercicio no tiene conexión a internet"));
  const mockFetch = handler => {
    window.fetch = async url => {
      const { status = 200, body, delay = 5 } = await handler(String(url));
      await new Promise(ok => setTimeout(ok, delay));
      if (status === 0) throw new TypeError("Falló la conexión");
      return { ok: status >= 200 && status < 300, status, json: async () => structuredClone(body) };
    };
  };

  // El navegador no deja que un iframe tome el foco sin que la persona lo toque:
  // para los tests se anota a qué elemento se le pidió.
  let lastFocused = null;
  const realFocus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (...args) {
    lastFocused = this;
    return realFocus.apply(this, args);
  };

  const norm = t => t.replace(/\s+/g, " ").trim();
  const all = selector => [...container.querySelectorAll(selector)];
  const bySelector = selector => { try { return container.querySelector(selector); } catch (e) { return null; } };
  function find(target) {
    const found = all("button, a, [role=button]").find(el => norm(el.textContent) === target || el.getAttribute("aria-label") === target) || bySelector(target);
    if (!found) throw new Error("No encontré «" + target + "» en la página");
    return found;
  }
  function field(target) {
    const label = all("label").find(l => norm(l.textContent) === target);
    const found = (label && label.control) ||
      all("input, textarea, select").find(el => el.placeholder === target || el.getAttribute("aria-label") === target) || bySelector(target);
    if (!found) throw new Error("No encontré un campo con la etiqueta «" + target + "»");
    return found;
  }
  async function step(action) {
    resetDeadline();
    reloaded = false;
    if (window.React) await React.act(async () => { await action(); });
    else await action();
    if (lastError) {
      const error = lastError;
      lastError = null;
      throw error;
    }
    if (reloaded) throw new Error("Al enviar el formulario se recargó la página: falta e.preventDefault()");
  }
  const helpers = {
    render: element => step(() => {
      if (!root) root = createRoot(container, { onUncaughtError: e => { lastError = e; }, onCaughtError: () => { /* lo muestra su límite de errores */ } });
      root.render(element);
    }),
    unmount: () => step(() => { root.unmount(); root = null; }),
    click: target => step(() => find(target).click()),
    type: (target, value) => step(() => {
      const el = field(target);
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement : el instanceof HTMLSelectElement ? HTMLSelectElement : HTMLInputElement;
      Object.getOwnPropertyDescriptor(proto.prototype, "value").set.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      if (el instanceof HTMLSelectElement) el.dispatchEvent(new Event("change", { bubbles: true }));
    }),
    // Una tecla, en un elemento o en la página: press("Escape"), press("Enter", "#campo").
    press: (key, target, options) => step(() => {
      const el = target ? bySelector(target) || field(target) : document.body;
      for (const type of ["keydown", "keyup"]) el.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true, ...options }));
    }),
    // Deslizar el dedo en horizontal: con distance negativa, hacia la izquierda.
    swipe: (target, distance) => step(() => {
      const el = find(target), { left, top, width, height } = el.getBoundingClientRect(), x = Math.round(left + width / 2), clientY = Math.round(top + height / 2);
      const fire = (type, dx, buttons) => el.dispatchEvent(new PointerEvent(type, { pointerId: 1, isPrimary: true, pointerType: "touch", bubbles: true, cancelable: true, clientX: x + dx, clientY, buttons }));
      fire("pointerdown", 0, 1);
      fire("pointermove", Math.round(distance / 2), 1);
      fire("pointermove", distance, 1);
      fire("pointerup", distance, 0);
    }),
    submit: (selector = "form") => step(() => {
      const form = bySelector(selector);
      if (!form) throw new Error("No encontré un formulario <form>");
      form.requestSubmit();
    }),
    // Un trazo por esos puntos de un canvas, en sus propios píxeles. Con down en false
    // solo pasa por encima, como un ratón sin apretar.
    drag: (selector, points, down = true) => step(async () => {
      const el = find(selector);
      for (let i = 0; !el.getBoundingClientRect().width && i < 150; i++) await new Promise(ok => setTimeout(ok, 10));
      const { left, top, width, height } = el.getBoundingClientRect();
      const fire = (type, [x, y], buttons) => el.dispatchEvent(new PointerEvent(type, {
        pointerId: 1, isPrimary: true, pointerType: down ? "touch" : "mouse", bubbles: true, cancelable: true, buttons,
        clientX: left + x / el.width * width, clientY: top + y / el.height * height
      }));
      if (down) fire("pointerdown", points[0], 1);
      for (const point of down ? points.slice(1) : points) fire("pointermove", point, down ? 1 : 0);
      if (down) fire("pointerup", points[points.length - 1], 0);
    }),
    // El color de un punto de un canvas, como "#rrggbb", o null si no hay nada pintado.
    pixel: (selector, x, y) => {
      const [r, g, b, a] = find(selector).getContext("2d").getImageData(x, y, 1, 1).data;
      return a ? "#" + [r, g, b].map(n => n.toString(16).padStart(2, "0")).join("") : null;
    },
    wait: ms => step(() => new Promise(ok => setTimeout(ok, ms))),
    text: selector => { const el = bySelector(selector); return el && norm(el.textContent); },
    texts: selector => all(selector).map(el => norm(el.textContent)),
    has: selector => !!bySelector(selector),
    value: target => field(target).value,
    content: () => norm(container.textContent),
    warned: text => warnings.some(w => w.includes(text)),
    activeTimers: () => timers.size,
    // Para HTML y CSS: el aspecto real, después de aplicar todos los estilos.
    attr: (target, name) => find(target).getAttribute(name),
    style: (target, property) => getComputedStyle(find(target)).getPropertyValue(property),
    box: target => {
      const r = find(target).getBoundingClientRect();
      return Object.fromEntries(["left", "top", "right", "bottom", "width", "height"].map(k => [k, Math.round(r[k])]));
    },
    // Cambia el ancho de la pantalla, para las media queries.
    viewport: width => step(async () => {
      send({ type: "width", width });
      for (let i = 0; innerWidth !== width && i < 150; i++) await new Promise(ok => setTimeout(ok, 10));
      if (innerWidth !== width) throw new Error("No se pudo cambiar el ancho de la pantalla");
    }),
    // Lo escrito en el CSS para un selector: así se comprueban :hover y otros estados.
    declared: (selector, property) => {
      let value = null;
      const look = rules => {
        for (const rule of rules) {
          if (rule.selectorText && rule.selectorText.split(",").some(s => s.trim() === selector) && rule.style.getPropertyValue(property)) value = rule.style.getPropertyValue(property);
          if (rule.cssRules && rule.cssRules.length) look(rule.cssRules);
        }
      };
      for (const sheet of document.styleSheets) if (sheet.ownerNode !== document.querySelector("style")) look(sheet.cssRules);
      return value;
    },
    focused: selector => !!lastFocused && lastFocused === bySelector(selector),
    // Como recargar la página: se pierde todo menos lo guardado en localStorage.
    reload: () => step(() => { stopTimers(); loadComponent(current); }),
    mockFetch
  };

  // Aquí no hay localStorage ni sessionStorage (el iframe está aislado): son de
  // mentira y duran lo que dura cada test o la vista previa.
  function fakeStorage(name) {
    const saved = new Map();
    Object.defineProperty(window, name, { value: {
      getItem: key => (saved.has(String(key)) ? saved.get(String(key)) : null),
      setItem: (key, value) => { saved.set(String(key), String(value)); },
      removeItem: key => { saved.delete(String(key)); },
      clear: () => saved.clear(),
      key: i => [...saved.keys()][i] ?? null,
      get length() { return saved.size; }
    } });
    return saved;
  }
  const storages = ["localStorage", "sessionStorage"].map(fakeStorage);
  // Un deslizamiento de los tests no es un dedo de verdad, y capturarlo daría un error.
  const realCapture = Element.prototype.setPointerCapture;
  Element.prototype.setPointerCapture = function (id) {
    try { realCapture.call(this, id); } catch (e) { /* puntero de un test */ }
  };
  // En un proyecto con API, sus respuestas; espera es lo que tardan, en milisegundos.
  const openNetwork = (network, delay) => { if (network) new Function("mockFetch", "espera", network)(mockFetch, delay); };
  let current = null;
  function stopTimers() {
    for (const id of timers) realClear(id);
    timers.clear();
  }

  // Cada test evalúa el código de nuevo, para que no queden restos del anterior.
  function loadComponent({ js, name, html }) {
    if (html !== undefined) { // ejercicio del DOM: el código actúa sobre la página
      container.innerHTML = html;
      new Function(js + "\n//# sourceURL=solucion.js")();
      return null;
    }
    const requireModule = id => {
      if (id === "react") return React;
      throw new Error("Solo se puede importar desde \"react\", no desde \"" + id + "\"");
    };
    const make = new Function("React", "require", "exports", js + "\n;return typeof " + name + " === 'undefined' ? undefined : " + name + ";\n//# sourceURL=solucion.js");
    return make(React, requireModule, {});
  }
  async function cleanUp() {
    if (root) {
      try { await helpers.unmount(); } catch (e) { root = null; }
    }
    stopTimers();
    for (const saved of storages) saved.clear();
    lastError = lastFocused = null;
    document.title = "";
    window.fetch = noFetch;
    if (container) container.remove();
    const flat = current && current.style !== undefined;
    container = document.createElement(flat ? "x-pagina" : "div");
    if (flat) container.style.display = "contents"; // como si no estuviera
    document.body.appendChild(container);
  }

  async function runTests(data) {
    const { name, tests } = data;
    const AsyncFunction = (async () => {}).constructor;
    window.IS_REACT_ACT_ENVIRONMENT = true;
    for (let i = 0; i < tests.length; i++) {
      setTest(i);
      send({ type: "test-start", index: i });
      let row;
      try {
        await cleanUp();
        openNetwork(data.network, 5);
        resetDeadline();
        const component = loadComponent(data);
        const run = new AsyncFunction("React", name || "_", ...Object.keys(helpers), tests[i].js);
        const actual = await run(window.React, component, ...Object.values(helpers));
        row = { ok: deepEqual(actual, tests[i].expected), actual: show(actual) };
      } catch (error) {
        const inner = error instanceof AggregateError ? error.errors[0] : error;
        row = { ok: false, error: describeError(inner).replace(/^Error: /, "") };
      }
      // Si se colgó, los demás tests (y la vista previa) harían lo mismo.
      if (stuck) {
        send({ type: "stuck" });
        return false;
      }
      send({ type: "test-end", index: i, row });
    }
    setTest(-1);
    if (data.style !== undefined) send({ type: "width", width: 0 });
    await cleanUp();
    window.IS_REACT_ACT_ENVIRONMENT = false;
    return true;
  }

  function showPreview(data) {
    const { name, preview, setup, html } = data;
    // Mientras la página responde, el límite de tiempo se va corriendo.
    resetDeadline();
    realSetInterval(resetDeadline, 200);
    const fail = error => {
      container.innerHTML = "";
      const p = document.createElement("p");
      p.className = "error";
      p.textContent = (html === undefined ? "El componente" : "El código") + " lanzó un error: " + (error && error.message ? error.message : error);
      container.appendChild(p);
    };
    window.addEventListener("error", () => fail(lastError));
    try {
      if (setup) new Function("mockFetch", setup)(mockFetch);
      openNetwork(data.network, 700);
      const component = loadComponent(data);
      if (html !== undefined) return;
      const element = new Function("React", name, preview)(React, component);
      // Un efecto que cambia el estado sin parar no congela, pero gastaría batería.
      const previewRoot = createRoot(container, { onUncaughtError: e => setTimeout(() => fail(e)), onCaughtError: () => {} });
      previewRoot.render(element);
      realSetInterval(() => {
        if (warnings.some(w => w.includes("Maximum update depth"))) {
          warnings.length = 0;
          previewRoot.unmount();
          fail("cambia su estado sin parar. Revisa las dependencias de useEffect");
        }
      }, 300);
    } catch (error) {
      fail(error);
    }
  }

  window.addEventListener("message", async ({ source, data }) => {
    if (source !== parent) return;
    let exists = false;
    try {
      resetDeadline();
      current = data;
      // El iframe mide 0 hasta que la app lo coloca: así no se puede medir nada.
      if (data.style !== undefined) for (let i = 0; !innerWidth && i < 200; i++) await new Promise(ok => setTimeout(ok, 10));
      if (data.style) {
        const style = document.createElement("style");
        style.textContent = data.style;
        document.head.append(style);
      }
      // El código del DOM no exporta nada: basta con que se pueda ejecutar.
      if (data.html !== undefined) {
        await cleanUp();
        openNetwork(data.network, 5);
      }
      const loaded = loadComponent(data);
      exists = data.html !== undefined || typeof loaded === "function";
    } catch (error) {
      send({ type: "load-error", message: describeError(error) });
      return;
    }
    if (!exists) {
      send({ type: "missing" });
      return;
    }
    if (!await runTests(data)) return;
    send({ type: "done" });
    showPreview(data);
  });
  new ResizeObserver(() => send({ type: "height", height: Math.ceil(document.documentElement.getBoundingClientRect().height) })).observe(document.documentElement);
  send({ type: "ready" });
}

const PREVIEW_CSS = `
  html{background:#fff;color:#1b2340;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
  body{margin:0;padding:14px 16px}
  h1,h2,h3{margin:0 0 8px;line-height:1.25} p{margin:0 0 10px} ul{margin:0 0 10px;padding-left:22px}
  button{font:inherit;min-height:44px;padding:8px 16px;margin:0 8px 8px 0;border-radius:10px;border:1px solid #b9c2e0;background:#eef1fb;color:#1b2340;cursor:pointer}
  input,select,textarea{font:inherit;min-height:44px;padding:6px 12px;margin:0 8px 8px 0;border-radius:10px;border:1px solid #b9c2e0;max-width:100%;box-sizing:border-box}
  label{display:inline-block;margin-right:8px} section{border:1px solid #d5dbef;border-radius:12px;padding:12px 14px;margin-bottom:10px}
  .error,[role=alert]{color:#b3261e} .destacado{background:#f7df1e;padding:2px 8px}
`;
let cancelPreview = () => {};

function closePreview() {
  cancelPreview();
  $("previewFrame").replaceChildren();
  $("previewBox").hidden = true;
}

// Devuelve lo mismo que executeCode, para mostrar el resultado igual.
// place: dónde va la vista previa y quién recibe lo que se imprime al usarla.
function executeReact(compiled, ex, place = { frame: $("previewFrame"), box: $("previewBox"), log: appendPreviewLog }) {
  return new Promise(resolve => {
    const out = { status: "done", rows: [], logs: [], mutated: false, message: "", stuckTest: -1 };
    const frame = document.createElement("iframe");
    frame.title = "Vista previa";
    // Sin allow-same-origin: el código no ve el progreso ni la página.
    frame.setAttribute("sandbox", "allow-scripts allow-forms");
    // Fuera de la pantalla, Chrome deja de actualizar el tamaño de un iframe. Mientras
    // corren tests que cambian el ancho, va arriba a la vista, pero transparente.
    const measured = isPage(ex) && ex.tests.length > 0;
    if (measured) Object.assign(frame.style, { position: "fixed", top: "0", left: "0", opacity: "0", pointerEvents: "none" });
    let timer, finished = false, fitWide = null;
    const finish = status => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      out.status = status;
      if (measured) Object.assign(frame.style, { position: "", top: "", left: "", opacity: "", pointerEvents: "" });
      if (status !== "done") {
        window.removeEventListener("message", onMessage);
        frame.remove();
        place.box.hidden = true;
      }
      resolve(out);
    };
    const arm = ms => {
      clearTimeout(timer);
      timer = setTimeout(() => finish("timeout"), ms);
    };
    function onMessage({ source, data }) {
      if (source !== frame.contentWindow || !data) return;
      if (data.type === "width") Object.assign(frame.style, data.width ? { width: data.width + "px", boxSizing: "content-box" } : { width: "", boxSizing: "" });
      if (data.type === "height") {
        frame.style.height = Math.min(Math.max(data.height, 80), place.maxHeight || (ex.project ? 640 : 420)) + "px";
        if (fitWide) fitWide();
      }
      if (finished) {
        // Lo que se imprime al usar la vista previa se suma a la consola.
        if (data.type === "console" && frame.isConnected) place.log(data);
        return;
      }
      switch (data.type) {
        case "ready":
          frame.contentWindow.postMessage({ ...compiled, name: ex.fn, setup: ex.previewSetup || "", network: ex.network || "", html: compiled.html ?? ex.html }, "*");
          arm(8000);
          break;
        case "console": out.logs.push(data); break;
        case "test-start": out.stuckTest = data.index; arm(8000); break;
        case "test-end": out.rows[data.index] = data.row; out.stuckTest = -1; arm(8000); break;
        case "load-error": out.message = data.message; finish("load-error"); break;
        case "missing": finish("missing"); break;
        case "stuck": finish("timeout"); break;
        case "done":
          finish("done");
          if (ex.wide) fitWide = wideToggle(frame, place.frame);
          break;
      }
    }
    window.addEventListener("message", onMessage);
    cancelPreview = () => {
      finish("cancelled");
      window.removeEventListener("message", onMessage);
    };
    frame.srcdoc = "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><style>" + (isPage(ex) ? PAGE_CSS : PREVIEW_CSS) + (ex.css || "") + "</style></head><body><script>" +
      (isReact(ex) ? REACT_SOURCE : "") + "</" + "script><script>(" + previewMain + ")(" + sandboxTools + "," + MAX_CONSOLE_LINES + ");</" + "script></body></html>";
    place.box.hidden = false;
    place.frame.replaceChildren(frame);
    arm(15000);
  });
}
function appendPreviewLog(log) {
  const box = $("consoleLines");
  if (!box.querySelector(".from-preview")) {
    if (!box.querySelector(".console-line")) box.innerHTML = "";
    addLine(box, "console-group from-preview", "Vista previa");
  }
  addLine(box, "console-line " + log.level, log.text);
}

// Prepara el componente, los tests y la vista previa (que también usan JSX).
function compileReact(code, ex) {
  const main = compileJsx(code, { before: [tickTransformer] });
  if (main.syntax.length) return { syntax: main.syntax };
  const body = source => compileJsx(source).js.replace(/^"use strict";\s*/, "");
  return {
    syntax: [],
    compiled: {
      js: main.js,
      tests: ex.tests.map(t => ({ js: body("async () => {\n" + t.run + "\n}").replace(/;\s*$/, "").replace(/^/, "return (") + ")();", expected: t.expected })),
      preview: ex.preview ? "return " + body(ex.preview) : ""
    }
  };
}
