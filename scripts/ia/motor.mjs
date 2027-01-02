// Abre la app en un navegador sin red y ejecuta ejercicios con su propio motor
// de tests: runExercise() y brokenRules() de app.js.
// Necesita: npm install --no-save playwright-core, y Chrome instalado (o su ruta
// en CHROME_PATH).
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";
import { prepararJava } from "../java.mjs";
import { prepararBash } from "../bash.mjs";
import { prepararPython } from "../python.mjs";
import { raiz } from "./catalogo.mjs";

const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/json" };
const LIMITE_MS = 60000; // para una pregunta al navegador; cada test ya se corta a los 2 s

// Esto corre dentro de la app.
function preparar() {
  window.ejecutar = async (id, code) => {
    const ex = EXERCISE_BY_ID.get(id);
    const out = await runExercise(code, ex, {});
    const filas = ex.tests.map((t, i) => (out.rows && out.rows[i]) || null);
    const malos = filas.flatMap((f, i) => (f && f.ok ? [] : [i]));
    const reglas = out.status === "done" ? brokenRules(code, ex, out.mutated) : [];
    const tipos = out.types ? out.types.errors.concat(out.types.checks.filter(c => !c.ok).map(c => c.text)) : [];
    return {
      lang: ex.lang || "", ok: out.status === "done" && !malos.length && !reglas.length && !tipos.length, estado: out.status, malos, reglas, tipos, mensaje: out.message || "",
      dio: filas.map(f => (f ? String(f.error || f.actual) : "")),
      tablas: filas.map(f => (f && f.table ? { columns: f.table.columns, rows: f.table.rows } : null))
    };
  };
  const CAMBIOS = [[/<=/g, "<"], [/>=/g, ">"], [/(?<![=<>!])<(?!=)/g, "<="], [/(?<![=<>!])>(?!=)/g, ">="], [/===/g, "!=="], [/!==/g, "==="],
    [/\+\+/g, "--"], [/&&/g, "||"], [/\|\|/g, "&&"], [/\+ 1\b/g, "+ 2"], [/- 1\b/g, "- 0"], [/\b0\b/g, "1"], [/\b1\b/g, "2"], [/ \+ /g, " - "], [/ \* /g, " + "],
    // Condiciones de menos: una comprobación que nadie prueba es la que se olvida.
    [/ && (?:[^()&|;{]|\([^()]*\))+/g, ""], [/ \|\| (?:[^()&|;{]|\([^()]*\))+/g, ""], [/(?<=\bif )\((?:[^()]|\([^()]*\))+\)/g, "(true)"]];
  // Datos parecidos a los de los tests, siempre los mismos para cada ejercicio.
  function variantes(tests, cuantas) {
    let semilla = 7;
    const azar = n => { semilla = (semilla * 48271) % 2147483647; return semilla % n; };
    const variar = v => {
      if (typeof v === "number") return [v + 1, v - 1, v, 0, v * 2, v + 10][azar(6)];
      if (typeof v === "boolean") return azar(2) === 0;
      if (typeof v === "string") {
        const i = azar(v.length + 1);
        return [v.slice(0, i) + v.slice(i + 1), v.slice(0, i) + v.slice(Math.max(0, i - 1)), [...v].reverse().join(""), v][azar(4)];
      }
      if (Array.isArray(v)) {
        const lista = v.map(x => (azar(3) ? x : variar(x))), i = azar(lista.length + 1);
        if (azar(3) === 0) lista.splice(i, 1);
        else if (lista.length && azar(2)) lista.splice(i, 0, structuredClone(lista[azar(lista.length)]));
        else if (azar(4) === 0) lista.reverse();
        return lista;
      }
      if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, azar(3) ? x : variar(x)]));
      return v;
    };
    return Array.from({ length: cuantas }, (_, i) => {
      let args = tests[i % tests.length].args;
      for (let n = azar(3) + 1; n; n--) args = args.map(a => (args.length === 1 || azar(2) ? variar(a) : a));
      return args;
    });
  }
  // Un cambio que da siempre lo mismo no es un error: "n > mayor" y "n >= mayor"
  // encuentran el mismo máximo. Devuelve los datos con que difieren, o null.
  async function diferencia(ex, code) {
    if (ex.async || !ex.tests.every(t => t.args)) return "";
    const datos = JSON.stringify(variantes(ex.tests, 300));
    const comparar = "function comparar() {\nconst a = (() => {" + ex.solution + "\nreturn " + ex.fn + "})(), b = (() => {" + code + "\nreturn " + ex.fn + "})();\n" +
      "const dar = (f, x) => { try { return JSON.stringify(f(...structuredClone(x))); } catch (e) { return 'error'; } };\n" +
      "for (const x of " + datos + ") if (dar(a, x) !== dar(b, x)) return JSON.stringify(x);\nreturn null;\n}";
    const out = await executeCode(comparar, { fn: "comparar", tests: [{ args: [], expected: null }] });
    if (out.status !== "done") return "";
    return out.rows[0].ok ? null : String(out.rows[0].actual).slice(0, 200);
  }
  // Un error por vez en la solución: los tests tendrían que notarlos.
  window.cambios = id => {
    const { solution } = EXERCISE_BY_ID.get(id);
    return CAMBIOS.flatMap(([patron, cambio]) => [...solution.matchAll(patron)].slice(0, 4).map(m => ({
      nombre: m[0].trim() + " → " + (cambio.trim() || "sin eso"),
      code: solution.slice(0, m.index) + cambio + solution.slice(m.index + m[0].length)
    })));
  };
  window.diferencia = (id, code) => diferencia(EXERCISE_BY_ID.get(id), code);
  // Agrega un candidato, solo en esta página.
  window.agregar = ejercicio => {
    if (!EXERCISE_BY_ID.has(ejercicio.id)) EXERCISES.push(ejercicio);
    EXERCISE_BY_ID.set(ejercicio.id, ejercicio);
  };
}

export async function abrirMotor() {
  prepararJava();
  await prepararPython();
  await prepararBash();
  const navegador = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  const contexto = await navegador.newContext({ serviceWorkers: "block" });
  // Solo existen los archivos del repositorio: el código no puede salir a internet.
  await contexto.route("**/*", async ruta => {
    const url = new URL(ruta.request().url());
    if (url.hostname !== "app.test") return ruta.abort();
    const nombre = normalize(decodeURIComponent(url.pathname)).replace(/^\/$/, "/index.html");
    try {
      await ruta.fulfill({ body: await readFile(join(raiz, nombre)), contentType: TIPOS[extname(nombre)] || "application/octet-stream" });
    } catch { await ruta.fulfill({ status: 404 }); }
  });
  let pagina;
  const agregados = [];
  let proyectos = [];
  const cargarProyectos = ps => { for (const e of ps.flatMap(projectStages)) EXERCISE_BY_ID.set(e.id, e); };
  async function abrir() {
    if (pagina) await pagina.close({ runBeforeUnload: false }).catch(() => {});
    pagina = await contexto.newPage();
    await pagina.goto("http://app.test/");
    await pagina.evaluate(preparar);
    for (const e of agregados) await pagina.evaluate(x => window.agregar(x), e);
    await pagina.evaluate(cargarProyectos, proyectos);
  }
  await abrir();
  // Un código que agota la memoria o cuelga la página no debe parar todo lo demás.
  async function pedir(funcion, datos) {
    let reloj;
    try {
      return await Promise.race([
        pagina.evaluate(funcion, datos),
        new Promise((_, no) => { reloj = setTimeout(() => no(new Error("colgó el navegador")), LIMITE_MS); })
      ]);
    } catch (e) {
      await abrir();
      throw e;
    } finally {
      clearTimeout(reloj);
    }
  }
  const filas = (id, code) => pedir(async ([i, c]) => { const { status, message, rows } = await runExercise(c, EXERCISE_BY_ID.get(i), {}); return { status, message, rows: rows || [] }; }, [id, code]);
  const ejecutar = (id, code) => pedir(([i, c]) => window.ejecutar(i, c), [id, code]);
  // Cuántos errores introducidos notan los tests. Los que cuelgan la página se
  // notan solos; los que dan siempre el mismo resultado no son errores.
  // cambios: los de cambios.mjs, para los lenguajes que no se parecen a JavaScript.
  async function mutar(id, cambios) {
    const vivos = [];
    let total = 0;
    for (const { nombre, code } of cambios || await pedir(i => window.cambios(i), id)) {
      total++;
      const r = await ejecutar(id, code).catch(() => ({ ok: false }));
      if (r.estado === "load-error" && r.lang) total--; // ni siquiera es un programa
      if (!r.ok) continue;
      const datos = await pedir(([i, c]) => window.diferencia(i, c), [id, code]).catch(() => "");
      if (datos === null) total--;
      else vivos.push(nombre + (datos ? " con " + datos : ""));
    }
    return { total, vivos };
  }
  return {
    ejecutar, filas, mutar,
    // Un ejemplo de una lección, con o sin página: { logs, error }.
    fragmento: (code, html, lang, base, stdin) => pedir(([c, h, l, b, s]) => {
      const frame = document.createElement("div"), box = document.createElement("div");
      box.append(frame);
      document.body.append(box);
      return runSnippet(c, () => {}, { lang: l || undefined, base: b ?? undefined, stdin: s, page: h === null ? null : { html: h, frame, box } }).finally(() => box.remove());
    }, [code, html ?? null, lang ?? null, base ?? null, stdin || ""]),
    // Un componente App: el resultado de cada prueba, que usa las funciones de vista.js.
    dibujar: (code, tests, lang, network, html) => pedir(async ([c, t, l, n, h]) => {
      const ex = { lang: l, fn: "App", tests: t, preview: "<App />", network: n, html: h };
      const notes = isPage(ex) ? pageNotes(c, l) : [];
      if (notes.length) return { mensaje: notes.join(" "), types: [], filas: [] };
      await loadTools(ex);
      const { syntax, errors } = isTyped(ex) ? checkTypes(c, ex) : { syntax: [], errors: [] };
      const { syntax: otros, compiled } = isPage(ex) ? { syntax: [], compiled: compilePage(c, ex) } : compileReact(c, ex);
      if (syntax.length || otros.length || errors.length) return { mensaje: [...syntax, ...otros].join("; "), types: errors, filas: [] };
      const frame = document.createElement("div"), box = document.createElement("div");
      box.append(frame);
      document.body.append(box);
      const out = await executeReact(compiled, ex, { frame, box, log() {} });
      box.remove();
      return { mensaje: out.status === "done" ? "" : out.status + " " + out.message, types: [], filas: out.rows };
    }, [code, tests, lang, network ?? "", html ?? undefined]),
    // Errores de tipos de una prueba escrita debajo del código.
    tipos: (code, prueba) => pedir(async ([c, p]) => {
      await loadTypeScript();
      const { syntax, errors, checks } = checkTypes(c, { lang: "ts", typeTests: [{ code: p }] });
      return [...syntax, ...errors, ...checks.filter(x => !x.ok).map(() => "the two types are not identical")];
    }, [code, prueba]),
    // Los proyectos en preparación reemplazan a los que ya tiene la app.
    proyectos: lista => { proyectos = lista; return pedir(cargarProyectos, lista); },
    esTema: id => pedir(i => TOPICS.some(t => t.id === i), id),
    agregar: ejercicio => {
      agregados.push(ejercicio);
      return pedir(e => window.agregar(e), ejercicio);
    },
    cerrar: () => navegador.close()
  };
}
