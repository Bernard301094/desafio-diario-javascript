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
  window.addEventListener("click", e => {
    const link = e.target.closest && e.target.closest("a");
    if (!link) return;
    if (link.hasAttribute("download") && !e.defaultPrevented) saveLink(link);
    e.preventDefault();
  });

  const noFetch = () => Promise.reject(new TypeError("Este ejercicio no tiene conexión a internet"));
  const mockFetch = handler => {
    window.fetch = async (url, options = {}) => {
      const { signal } = options, stop = () => signal.reason || new DOMException("El pedido se canceló", "AbortError");
      if (signal && signal.aborted) throw stop();
      const { status = 200, body, delay = 5 } = await handler(String(url), options);
      await new Promise((ok, no) => {
        setTimeout(ok, delay);
        if (signal) signal.addEventListener("abort", () => no(stop()));
      });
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

  // En los tests, los cuadros de una animación pasan solo cuando el test lo pide, con
  // frames(): así dan siempre lo mismo. En la vista previa son los de verdad.
  const realFrame = window.requestAnimationFrame.bind(window), realCancel = window.cancelAnimationFrame.bind(window);
  const frameQueue = new Map(), realFrames = new Set();
  let testing = false, clock = 0, frameId = 0;
  window.requestAnimationFrame = action => {
    if (testing) { frameQueue.set(++frameId, action); return frameId; }
    const id = realFrame(time => { realFrames.delete(id); action(time); });
    realFrames.add(id);
    return id;
  };
  window.cancelAnimationFrame = id => { if (!frameQueue.delete(id)) realCancel(id); };

  // La dirección y el historial de un iframe aislado no se pueden cambiar: estos son de mentira.
  const HOME = "https://mi-app.com/";
  let visits, place;
  const goTo = (move, state, url) => {
    const next = new URL(url ?? visits[place].url, visits[place].url);
    if (next.origin !== visits[place].url.origin) throw new DOMException("No se puede cambiar a una dirección de otro sitio: " + next.href, "SecurityError");
    if (move) visits.splice(++place, Infinity);
    visits[place] = { url: next, state: structuredClone(state ?? null) };
  };
  const travel = n => {
    if (!visits[place + n] || !n) return;
    place += n;
    window.dispatchEvent(new PopStateEvent("popstate", { state: visits[place].state }));
  };
  const fakeHistory = {
    pushState: (state, title, url) => goTo(true, state, url), replaceState: (state, title, url) => goTo(false, state, url),
    back: () => { setTimeout(travel, 0, -1); }, forward: () => { setTimeout(travel, 0, 1); }, go: n => { setTimeout(travel, 0, n); },
    get state() { return visits[place].state; }, get length() { return visits.length; }
  };
  const fakeLocation = { toString: () => visits[place].url.href };
  for (const key of ["href", "origin", "protocol", "host", "hostname", "pathname", "search", "hash"]) Object.defineProperty(fakeLocation, key, { enumerable: true, get: () => visits[place].url[key], set: value => {
    if (key !== "hash") throw new Error("En la práctica, cambia la dirección con history.pushState");
    goTo(true, null, "#" + String(value).replace(/^#/, ""));
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } });
  const resetHistory = () => { visits = [{ url: new URL(HOME), state: null }]; place = 0; };
  resetHistory();

  // Las cookies tampoco existen aquí. Sirven el nombre, el valor, max-age y expires.
  const cookies = new Map();
  Object.defineProperty(document, "cookie", {
    get: () => [...cookies].map(([name, value]) => name + "=" + value).join("; "),
    set: text => {
      const [pair, ...rest] = String(text).split(";"), at = pair.indexOf("=");
      const name = pair.slice(0, Math.max(at, 0)).trim(), value = pair.slice(at + 1).trim();
      const options = Object.fromEntries(rest.map(o => o.split("=").map(x => x.trim())).map(([k, v]) => [k.toLowerCase(), v]));
      const old = "max-age" in options ? Number(options["max-age"]) <= 0 : Date.parse(options.expires) <= Date.now();
      if (old) cookies.delete(name);
      else cookies.set(name, value);
    }
  });

  // Un WebSocket de práctica: lo que responde el servidor lo decide el test, con server.
  const server = { sockets: [], down: false, onMessage: null, get last() { return this.sockets[this.sockets.length - 1]; } };
  window.WebSocket = class WebSocket extends EventTarget {
    static CONNECTING = 0; static OPEN = 1; static CLOSING = 2; static CLOSED = 3;
    constructor(url) {
      super();
      this.url = String(url);
      this.readyState = 0;
      const socket = this, remote = {
        url: this.url, sent: [], get open() { return socket.readyState === 1; },
        receive: data => step(() => { if (socket.readyState === 1) socket.fire(new MessageEvent("message", { data })); }),
        cut: () => step(() => socket.end())
      };
      this.remote = remote;
      server.sockets.push(remote);
      setTimeout(() => {
        if (this.readyState) return;
        if (server.down) { this.fire(new Event("error")); this.end(); return; }
        this.readyState = 1;
        this.fire(new Event("open"));
      }, 5);
    }
    fire(event) {
      this.dispatchEvent(event);
      const action = this["on" + event.type];
      if (action) action.call(this, event);
    }
    end() {
      if (this.readyState === 3) return;
      this.readyState = 3;
      this.fire(new CloseEvent("close"));
    }
    send(data) {
      if (!this.readyState) throw new DOMException("Todavía está conectando: espera el evento open", "InvalidStateError");
      if (this.readyState !== 1) return;
      this.remote.sent.push(data);
      if (server.onMessage) setTimeout(() => server.onMessage(this.remote, data), 5);
    }
    close() { this.readyState = 2; setTimeout(() => this.end(), 0); }
  };

  // Lo que se descargaría. En la vista previa solo se avisa.
  const blobs = new Map(), downloads = [];
  const realObjectUrl = URL.createObjectURL.bind(URL);
  URL.createObjectURL = blob => { const url = realObjectUrl(blob); blobs.set(url, blob); return url; };
  const saveLink = a => {
    downloads.push({ name: a.download, href: a.href });
    if (!testing) console.info("Se descargaría " + (a.download || "el archivo"));
  };
  const realClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute("download") && !this.isConnected) saveLink(this); else realClick.call(this); };

  // Leer un archivo tarda lo que quiera el teléfono: elegir o soltar espera a que termine.
  let reading = 0;
  const realText = Blob.prototype.text, realRead = FileReader.prototype.readAsText;
  Blob.prototype.text = function () { reading++; return realText.call(this).finally(() => { reading--; }); };
  FileReader.prototype.readAsText = function (...args) {
    reading++;
    this.addEventListener("loadend", () => { reading--; }, { once: true });
    return realRead.apply(this, args);
  };
  async function readFiles() {
    for (let i = 0; i < 300; i++) {
      await new Promise(ok => setTimeout(ok, 5));
      if (!reading) return;
    }
  }

  const toFiles = files => {
    const data = new DataTransfer();
    for (const { name, content = "", type = "text/plain" } of files) data.items.add(new File([content], name, { type }));
    return data;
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
    if (current.visible) noticeScroll();
    if (lastError) {
      const error = lastError;
      lastError = null;
      throw error;
    }
    if (reloaded) throw new Error("Al enviar el formulario se recargó la página: falta e.preventDefault()");
  }
  // El navegador avisa de un desplazamiento al dibujar, y sin dibujar no avisa nunca. Para
  // que los tests no dependan de eso, después de cada paso se avisa de lo que se movió.
  let seen = new WeakMap();
  function noticeScroll() {
    for (let i = 0; i < 3; i++) {
      const moved = all("*").filter(el => el.scrollTop !== (seen.get(el) || 0));
      for (const el of moved) { seen.set(el, el.scrollTop); el.dispatchEvent(new Event("scroll")); }
      if (!moved.length) return;
    }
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
    // Avanza una animación: n cuadros, con ms entre uno y otro.
    frames: (n = 1, ms = 16) => step(() => {
      for (let i = 0; i < n; i++) {
        clock += ms;
        const now = [...frameQueue.values()];
        frameQueue.clear();
        for (const action of now) action(clock);
      }
    }),
    pendingFrames: () => frameQueue.size,
    // Elegir archivos en un campo, o soltarlos sobre un elemento: [{ name, content, type }].
    choose: (target, ...files) => step(async () => {
      const el = field(target);
      el.files = toFiles(files).files;
      for (const type of ["input", "change"]) el.dispatchEvent(new Event(type, { bubbles: true }));
      await readFiles();
    }),
    drop: (target, ...files) => step(async () => {
      const el = find(target), dataTransfer = toFiles(files), over = new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer });
      el.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true, dataTransfer }));
      el.dispatchEvent(over);
      if (!over.defaultPrevented) throw new Error("Para poder soltar algo ahí falta e.preventDefault() en dragover");
      const dropped = new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer });
      el.dispatchEvent(dropped);
      if (!dropped.defaultPrevented) throw new Error("Al soltar, el navegador abriría el archivo: falta e.preventDefault() en drop");
      await readFiles();
    }),
    // La última descarga: { name, text }, o null.
    downloaded: async () => {
      const last = downloads[downloads.length - 1];
      return last ? { name: last.name, text: blobs.has(last.href) ? await blobs.get(last.href).text() : decodeURIComponent(last.href.replace(/^data:[^,]*,/, "")) } : null;
    },
    // Mueve el contenido de un elemento.
    scroll: async (target, top) => {
      await step(() => { find(target).scrollTop = top; });
      await helpers.frames(1);
    },
    back: () => step(() => new Promise(ok => { fakeHistory.back(); setTimeout(ok, 5); })),
    forward: () => step(() => new Promise(ok => { fakeHistory.forward(); setTimeout(ok, 5); })),
    location: fakeLocation, history: fakeHistory, server,
    wait: async ms => {
      await step(() => new Promise(ok => setTimeout(ok, ms)));
      if (frameQueue.size) await helpers.frames(Math.floor(ms / 16));
    },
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
  // Lo que se escucha en window seguiría vivo en el test siguiente.
  const pageEvents = { popstate: [], hashchange: [] };
  const realAdd = window.addEventListener.bind(window), realRemove = window.removeEventListener.bind(window);
  window.addEventListener = (name, action, ...rest) => {
    if (pageEvents[name]) pageEvents[name].push(action);
    realAdd(name, action, ...rest);
  };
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
    frameQueue.clear();
    for (const id of realFrames) realCancel(id);
    realFrames.clear();
    for (const name of ["popstate", "hashchange"]) for (const action of pageEvents[name].splice(0)) realRemove(name, action);
  }

  // Un bucle que pide datos sin parar seguiría vivo en el test siguiente, mezclado con el
  // código nuevo: a los pedidos de una ejecución anterior ya nadie les responde.
  let turn = 0;
  function ownFetch() {
    const mine = ++turn, never = new Promise(() => {});
    const only = action => async value => (mine === turn ? action(value) : never);
    return (...args) => (mine === turn ? window.fetch(...args).then(only(answer => answer), only(error => { throw error; })) : never);
  }

  // Cada test evalúa el código de nuevo, para que no queden restos del anterior.
  function loadComponent({ js, name, html }) {
    if (html !== undefined) { // ejercicio del DOM: el código actúa sobre la página
      container.innerHTML = html;
      const source = js + "\n//# sourceURL=solucion.js";
      let run;
      // Si el código tiene sus propias variables con esos nombres, valen las suyas.
      try { run = new Function("location", "history", "fetch", source); } catch (e) { run = new Function(source); }
      run(fakeLocation, fakeHistory, ownFetch());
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
    for (const saved of [...storages, cookies]) saved.clear();
    server.sockets.length = downloads.length = 0;
    server.down = false;
    server.onMessage = null;
    resetHistory();
    clock = performance.now();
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
    window.IS_REACT_ACT_ENVIRONMENT = testing = true;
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
    window.IS_REACT_ACT_ENVIRONMENT = testing = false;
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
      if (setup) new Function("mockFetch", "server", setup)(mockFetch, server);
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
      current = data;
      // El iframe mide 0 hasta que la app lo coloca: solo esperamos layout cuando hay tests que miden.
      if (data.tests && data.tests.length > 0 && (data.style !== undefined || data.visible)) {
        const waitUntil = performance.now() + 500;
        while (!innerWidth && performance.now() < waitUntil) await new Promise(ok => setTimeout(ok, 16));
      }
      resetDeadline();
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
let measuringFrames = 0;
function beginMeasuring() {
  if (++measuringFrames === 1) document.body.classList.add("is-measuring");
}
function endMeasuring() {
  if (measuringFrames > 0 && --measuringFrames === 0) document.body.classList.remove("is-measuring");
}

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
    // Fuera de la pantalla o dentro de un panel con display:none, Chrome/WebView pausa o
    // deja en 0px el iframe. Lo mantenemos medible mientras arranca y corre.
    const measured = (isPage(ex) || isWeb(ex) || ex.visible || ex.project) && ex.tests.length > 0;
    const needsLayout = measured || place.frame === $("previewFrame");
    if (needsLayout) beginMeasuring();
    if (measured) Object.assign(frame.style, { position: "fixed", top: "0", left: "0", opacity: "0", pointerEvents: "none" });
    let timer, finished = false, fitWide = null;
    const finish = status => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      out.status = status;
      if (needsLayout) endMeasuring();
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
          frame.contentWindow.postMessage({ ...compiled, name: ex.fn, setup: ex.previewSetup || "", network: ex.network || "", html: compiled.html ?? ex.html, visible: ex.visible }, "*");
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
    frame.srcdoc = "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><style>" + (isPage(ex) || isWeb(ex) ? PAGE_CSS : PREVIEW_CSS) + (ex.css || "") + "</style></head><body><script>" +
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
