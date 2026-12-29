/* Lo propio de cada lenguaje en la fábrica: qué se le pide a la IA, cómo se convierte su
   respuesta al formato de la app y qué no puede traer. Aquí no se ejecuta nada.
   Están los que se comprueban sin depender de tests escritos por la IA:
   - js y ts: argumentos y resultado. ts, además, pruebas de tipos.
   - sql: el resultado sale de ejecutar la solución sobre dos o más juegos de datos.
   - java: lo que imprime la solución al llamarla.
   - html y css: la IA solo dice qué mirar (un selector y un dato); el test se arma aquí.
   React, Node, Git y los del DOM necesitan tests escritos a medida: siguen siendo a mano. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { raiz } from "./catalogo.mjs";
import { armarRegla, NOMBRES } from "./reglas.mjs";

const { BASES } = vm.runInNewContext(readFileSync(join(raiz, "bases.js"), "utf8") + "\n;({ BASES })");
const tablas = base => Object.entries(BASES[base]).map(([nombre, { columnas, filas }]) => nombre + "(" + columnas + ")\n" + filas.map(f => "  " + JSON.stringify(f)).join("\n")).join("\n");

export const texto = (v, largo) => (typeof v === "string" ? v.trim().slice(0, largo) : "");
const codigo = (v, largo = 4000) => texto(v, largo).replace(/\r/g, "");
const falla = mensaje => { throw new Error(mensaje); };
const lista = (v, min, max, que) => (Array.isArray(v) && v.length >= min ? v.slice(0, max) : falla("there must be " + min + " to " + max + " " + que));

const SIN_DATOS = "each test must be {\"args\": [every argument, in order], \"expected\": the result}";
const argumentos = t => (Array.isArray(t.args) ? t.args : [t.args]);

export function literal(v) {
  if (Array.isArray(v)) return "[" + v.map(literal).join(", ") + "]";
  if (v && typeof v === "object") return Object.keys(v).length ? "{ " + Object.entries(v).map(([k, x]) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ": " + literal(x)).join(", ") + " }" : "{}";
  return JSON.stringify(v);
}

// ===== Lo que se le pide a la IA =====
const COMUN = lang => `You write exercises for an app where a beginner learns ${lang}. All texts in neutral Spanish, using "tú" (never "vos" or "vosotros"); names of functions, classes, variables and aliases in Spanish without accents.
Answer only with a JSON object:`;
const TEXTOS = marcas => ` "titulo": "max 40 characters, not a question",
 "descripcion": "80 to 380 characters. States exactly what to write and what the result must be, without ambiguity.${marcas ? " Names of tables, columns, methods and classes go between backticks." : ""} No code blocks, no hints on how to solve it.",`;
const AYUDAS = ` "pistas": ["general idea or a guiding question", "the next step, may name the feature to use", "the structure in words"],
 "explicacion": "why it works, in plain words for a beginner, max 260 characters: say why this way and what would go wrong otherwise; no jargon, no Big O"`;
const REGLAS_COMUNES = `- Somebody who only reads "descripcion" and the starting code must get exactly the same result. Say every name, value, order and edge case that is checked, and check everything you say.
- Only characters that are easy to type on a phone keyboard: no emojis or unusual symbols.
- Say "array" (not "arreglo") and "devuelve" (not "retorna"). "titulo" must sound natural, like "La racha más larga".`;

const SISTEMA_JS = `${COMUN("JavaScript")}
{
 "titulo": "max 40 characters, not a question",
 "fn": "camelCase function name",
 "descripcion": "80 to 240 characters. Starts with 'Escribe fn(params) que...'. States input, output, ties and edge cases (empty input, not found) without ambiguity. No code blocks, no hints on how to solve it.",
 "solucion": "function fn(params) {\\n  ...\\n}",
 "pistas": ["general idea or a guiding question, without naming operators or methods", "the next step, no code", "the structure in words, may name methods"],
 "explicacion": "why it works, in plain words for a beginner, max 260 characters: say why this way and what would go wrong otherwise; no jargon, no Big O",
 "tests": [{"args": [..], "expected": ..}],
 "reglas": [],
 "trampa": null,
 "errores": [{"codigo": "function fn(params) {...}", "pregunta": "..."}]
}
Rules:
- "solucion": one top level function declaration, 2 space indentation, clear names, no comments, no console, no Date, no Math.random, no async, no imports. It must be deterministic.
- "tests": 5 or 6. args and expected are plain JSON values (no undefined, NaN, functions or dates). Cover the normal case, the edge cases of the statement and ties. The first two are shown as examples: make them short and representative. Compute every expected value step by step before writing it.
- Do not let the test data be conveniently ordered: the maximum, the match or the answer must not always be the last or the first element.
- Only characters that are easy to type on a phone keyboard: no emojis or unusual symbols in code, tests or expected texts.
- Say "array" (not "arreglo") and "devuelve" (not "retorna"). "titulo" must sound natural, like "La racha más larga".
- Every behavior checked by a test must be stated in "descripcion", and every edge case stated there must have a test.
- "reglas": usually []. Only if it helps learning, one of: ${NOMBRES.join(", ")}. Then "descripcion" must say it in words, and "trampa" must be a working solution that breaks that rule.
- "errores": 2 wrong versions that a beginner would really write, each failing at least one test without throwing, and a short question (max 25 words) for the student, who only sees the wrong result: start from that result, no code, no variable names, do not reveal the fix. Example: "Con todos negativos devuelves 0, que no está en el array. ¿Qué valor tiene tu máximo al empezar?"`;

const SISTEMA_TS = `${COMUN("TypeScript")}
{
${TEXTOS(false)}
 "fn": "camelCase name of the function that the tests call",
 "inicio": "starting code: the given types, if any, and the function without types and with the comment // Agrega los tipos y tu código",
 "solucion": "the whole program, with every type",
${AYUDAS},
 "tests": [{"args": [..], "expected": ..}],
 "tipos": [{"texto": "what it checks, in Spanish, max 70 characters", "codigo": "one line that uses fn or a type of the exercise", "error": false}]
}
Rules:
- "solucion": plain top level declarations, no import, export, any, as any, comments, console, Date, random or async. "fn" is a function declaration.
- "tests": 4 to 6. args and expected are plain JSON values. When the result has to be undefined, leave "expected" out of that test. Cover the normal case and the edge cases of the statement. Compute every expected value step by step before writing it.
- "tipos": 2 to 4 lines. At least one that must compile (error false) and at least one that TypeScript must reject (error true) and that a function typed with any would accept, such as a call with the wrong type. You may use Igual<A, B>, a type that is true when A and B are identical: const x: Igual<ReturnType<typeof fn>, string> = true;
- The name of every type that "tipos" uses must be in "descripcion" or in "inicio".
${REGLAS_COMUNES}`;

const sistemaSql = base => `${COMUN("SQL with SQLite")}
{
${TEXTOS(true)}
 "solucion": "the SQL, one clause per line",
${AYUDAS},
 "ordenado": true,
 "casos": [{"texto": "Con los datos de la práctica", "datos": ""}, {"texto": "what changes, in Spanish, max 60 characters", "datos": "INSERT INTO ...;"}],
 "comprobacion": null
}
The database "${base}", with all its rows:
${tablas(base)}
Rules:
- "descripcion" says which columns to show, in which order, their aliases and the order of the rows. "ordenado" is true only if "descripcion" asks for an order; then ORDER BY must leave no ties.
- "casos": 2 or 3. The first with "datos" empty. The others run INSERT, UPDATE or DELETE statements before the student's code, valid for those tables and constraints, and must change the result: they are there to catch solutions that only work by luck, like a missing condition.
- Do not write the expected rows: they come from running "solucion". It must return 1 to 12 rows and at most 5 columns in every case.
- "comprobacion": null when the exercise is a query. If the student has to change data (INSERT, UPDATE, DELETE, ALTER TABLE, CREATE VIEW), a SELECT with ORDER BY that shows the result.
- The story is the one of the tables: a store (or a warehouse) with those customers, products and orders. Never call the data something else, such as sports or songs.
- Every clause must be needed: if LIMIT, WHERE, DISTINCT or HAVING can be removed without changing the result in any case, change "datos" so that it matters.
- No CREATE TABLE, PRAGMA, triggers, random() or the current date. No backticks in "solucion".
${REGLAS_COMUNES}`;

const SISTEMA_JAVA = `${COMUN("Java")}
{
${TEXTOS(true)}
 "inicio": "starting code that compiles: the signature of the method or the class with its methods, empty or returning null, 0 or false, with the comment // Tu código aquí",
 "solucion": "the complete code",
${AYUDAS},
 "probar": "1 to 3 lines that use it and print something",
 "tests": [{"texto": "what it checks, in Spanish, max 50 characters", "codigo": "System.out.println(metodo(1, 2));"}]
}
Rules:
- Java 21. Write only static methods, classes, records, interfaces or enums: no main, no package, no import. java.util, java.util.function and java.util.stream are already imported.
- No input, files, threads, dates, random numbers, reflection or String.format with a locale. No comments in "solucion". 2 space indentation.
- "tests": 3 or 4. Each one is code that prints what the solution must produce; do not write the expected output, it comes from running "solucion". Cover the normal case and the edge cases of the statement (empty list, ties, limits). Never print an object without toString, a HashMap or a HashSet: their output is not stable.
${REGLAS_COMUNES}`;

const SISTEMA_HTML = `${COMUN("HTML")}
{
${TEXTOS(false)}
 "inicio": "",
 "solucion": "the HTML that goes inside body",
${AYUDAS},
 "pruebas": [{"texto": "what it checks, in Spanish, max 60 characters", "tipo": "texto", "selector": "h1", "atributo": ""}]
}
Rules:
- "inicio": "" to start from an empty page, or the HTML that the student has to fix or complete.
- "solucion": only the content of body. No style, script, class attributes only for looks, or external addresses except https://ejemplo.com. The only image is foto.svg (mountains with the sun behind).
- "pruebas": 3 to 5. "tipo" is one of: "texto" (text of the first element that matches), "textos" (texts of all of them, in order), "atributo" (value of "atributo" in the first one), "cantidad" (how many match). Do not write the expected value: it comes from running "solucion".
- Selectors use only what "descripcion" asks for: tags, their nesting and attributes that it names. Do not check a class, an id or a text that it does not name.
${REGLAS_COMUNES}`;

const SISTEMA_CSS = `${COMUN("CSS")}
{
${TEXTOS(false)}
 "pagina": "the HTML of the page, 2 to 10 lines, with the classes that the CSS needs",
 "inicio": "",
 "solucion": "the CSS, one declaration per line",
${AYUDAS},
 "pruebas": [{"texto": "what it checks, in Spanish, max 60 characters", "selector": ".tarjeta", "propiedad": "padding-top", "ancho": 0}]
}
Rules:
- "inicio": "" to start from an empty style sheet, or CSS that the student has to complete; then "solucion" includes it.
- "descripcion" gives every exact value: sizes with their unit and colors by their CSS name or hex code.
- "pruebas": 3 to 6. Each one reads the computed value of a longhand property (padding-top, border-top-color, font-size, background-color, display...) of the first element that matches. Do not write the expected value: it comes from running "solucion". Every declaration of "solucion" must be covered, and one test must check an element that must not change.
- "ancho": 0, or the width of the screen in pixels (360 to 1000) when the exercise uses media queries.
- Do not check width, height, position or grid-template: they depend on the phone. No animations, @import, url(), !important or prefixes.
${REGLAS_COMUNES}`;

// ===== Lo que no puede traer el código =====
const PROHIBIDO_JS = /\b(Date|fetch|XMLHttpRequest|WebSocket|console|import|require|process|globalThis|window|self|document|localStorage|eval|Function|postMessage|setTimeout|setInterval|async|await|debugger)\b|Math\s*\.\s*random|\/\/|\/\*/;
const MEDIDAS = /^(?:(?:min-|max-)?(?:width|height|inline-size|block-size)|top|left|right|bottom|inset.*|grid-(?:template|auto).*|transform-origin|perspective-origin|all|content)$/;

const SELECTOR = v => (/^[\w\s.#>+~*:()[\]="'^$|/,áéíóúñ-]{1,120}$/i.test(v) ? v : falla("this selector is not valid: " + v));
/* Qué conceptos usa una consulta. Sirve para dos cosas: que un ejercicio practique de verdad lo
   que dice, y que no salga en «Hoy» si necesita algo que todavía no se vio. */
const USA_SQL = {
  "sql-orden": /\bORDER\s+BY\b|\bLIMIT\b/i, "sql-distinct": /\bDISTINCT\b/i, "sql-null": /\bIS\s+(?:NOT\s+)?NULL\b|\b(?:COALESCE|IFNULL|NULLIF)\b|\bCOUNT\(\s*\w/i,
  "sql-agrupar": /\bGROUP\s+BY\b|\b(?:SUM|AVG|COUNT)\s*\(/i, "sql-having": /\bHAVING\b/i, "sql-textos": /\b(?:substr|strftime|instr|upper|lower|length|replace|trim|julianday|date)\s*\(|\|\|/i,
  "sql-case": /\bCASE\b/i, "sql-join": /\bJOIN\b/i, "sql-left-join": /\bLEFT\s+(?:OUTER\s+)?JOIN\b|\bNOT\s+(?:EXISTS|IN)\b/i, "sql-insertar": /\bINSERT\b/i, "sql-actualizar": /\bUPDATE\b/i, "sql-borrar": /\bDELETE\b/i,
  "sql-subconsultas": /\(\s*SELECT\b/i, "sql-ventanas": /\bOVER\s*\(/i, "sql-alter": /\bALTER\b/i, "sql-conjuntos": /\b(?:UNION|INTERSECT|EXCEPT)\b/i, "sql-vistas": /\bCREATE\s+VIEW\b/i
};
const BASICOS_SQL = ["sql-orden", "sql-null", "sql-agrupar", "sql-textos"]; // se usan de paso: no se agregan solos
export function conceptosUsados({ lang, solution, conceptos }) {
  if (lang !== "sql") return { faltan: [], sobran: [] };
  return {
    faltan: conceptos.filter(c => USA_SQL[c] && !USA_SQL[c].test(solution)),
    sobran: Object.keys(USA_SQL).filter(c => !conceptos.includes(c) && !BASICOS_SQL.includes(c) && !(c === "sql-join" && conceptos.some(x => /left-join|autounion/.test(x))) && USA_SQL[c].test(solution))
  };
}

const quitarMarcas = t => t.replace(/`/g, "");

/* Por lenguaje:
   sistema(plan): las instrucciones            muestra(e): un ejercicio de la app en ese formato
   claves: lo que tiene que traer la respuesta
   convertir(crudo): los campos propios         resolver(e): lo que ve quien resuelve a ciegas
   prohibido: lo que no puede tener el código   lineas: el máximo de la solución
   lote: si lo esperado se calcula al comprobar */
export const LENGUAJES = {
  js: {
    nombre: "JavaScript", bloque: "js", lineas: 14, prohibido: PROHIBIDO_JS,
    claves: ["titulo", "fn", "descripcion", "solucion", "pistas", "explicacion", "tests", "reglas", "trampa", "errores"],
    sistema: () => SISTEMA_JS,
    muestra: e => ({ fn: e.fn, solucion: e.solution, tests: e.tests }),
    convertir(crudo) {
      const solution = codigo(crudo.solucion);
      const firma = solution.match(/^function\s+([A-Za-z_$][\w$]*)\s*(\([^{]*\))\s*\{/) || falla("\"solucion\" must start with function name(params) {");
      const tests = lista(crudo.tests, 2, 8, "tests").map(t => (t && "args" in t && "expected" in t ? { args: argumentos(t), expected: t.expected } : falla(SIN_DATOS)));
      const reglas = (Array.isArray(crudo.reglas) ? crudo.reglas : []).slice(0, 2).map(String), armadas = reglas.map(armarRegla);
      if (armadas.includes(null)) falla("this rule does not exist: " + reglas.join(", "));
      return {
        campos: { fn: firma[1], example: ejemplo(firma[1], tests), starter: "function " + firma[1] + firma[2] + " {\n  // Tu código aquí\n}\n", solution, ...(armadas.length && { rules: armadas.map(a => a.regla) }), tests },
        reglas, trampa: codigo(crudo.trampa),
        errores: (Array.isArray(crudo.errores) ? crudo.errores : []).slice(0, 3).map(e => ({ codigo: codigo(e && e.codigo), pregunta: texto(e && e.pregunta, 300) })).filter(e => e.codigo && e.pregunta)
      };
    },
    resolver: e => ["Solve this JavaScript exercise exactly as stated. Answer only with the code of the function, no explanation and no markdown.", "Ejemplos:\n" + e.example + "\n\n" + e.starter]
  },
  ts: {
    nombre: "TypeScript", bloque: "ts", lineas: 32, prohibido: new RegExp(PROHIBIDO_JS.source + "|\\bany\\b|\\bexport\\b|@ts-"),
    claves: ["titulo", "fn", "descripcion", "inicio", "solucion", "pistas", "explicacion", "tests", "tipos"],
    sistema: () => SISTEMA_TS,
    muestra: e => ({ fn: e.fn, inicio: e.starter, solucion: e.solution, tests: e.tests, tipos: e.typeTests.map(t => ({ texto: t.text, codigo: t.code, error: !!t.error })) }),
    convertir(crudo) {
      const solution = codigo(crudo.solucion), fn = texto(crudo.fn, 60), starter = codigo(crudo.inicio) + "\n";
      if (!new RegExp("^function\\s+" + (/^[A-Za-z_]\w*$/.test(fn) ? fn : "-") + "\\b", "m").test(solution)) falla("\"solucion\" must declare the function named in \"fn\"");
      if (!starter.includes(fn)) falla("\"inicio\" must have the function without types");
      const tests = lista(crudo.tests, 3, 8, "tests").map(t => (t && "args" in t ? { args: argumentos(t), ...("expected" in t && { expected: t.expected }) } : falla(SIN_DATOS)));
      const propios = [fn, ...[...solution.matchAll(/\b(?:type|interface|enum|class)\s+(\w+)/g)].map(m => m[1])];
      const typeTests = lista(crudo.tipos, 2, 5, "tipos").map(t => {
        const code = codigo(t && t.codigo, 300);
        if (!propios.some(p => new RegExp("\\b" + p + "\\b").test(code)) || /\bany\b/.test(code)) falla("each line of \"tipos\" must use fn or a type of the exercise, without any: " + code);
        return { text: texto(t.texto, 90), code, ...(t.error === true && { error: true }) };
      });
      if (!typeTests.some(t => t.error) || typeTests.every(t => t.error)) falla("\"tipos\" needs at least one line that compiles and one that TypeScript rejects");
      return { campos: { fn, example: ejemplo(fn, tests), starter, solution, rules: [{ type: "forbid", pattern: "\\bany\\b", message: "No uses any: busca el tipo correcto." }], typeTests, tests } };
    },
    resolver: e => ["Solve this TypeScript exercise exactly as stated, with every type and without any, import or export. Answer only with the complete code, including the given types, no explanation and no markdown.", "Ejemplos:\n" + e.example + "\n\n" + e.starter]
  },
  sql: {
    nombre: "SQL", bloque: "sql", lineas: 26, marcas: true, calculado: true,
    claves: ["titulo", "descripcion", "solucion", "pistas", "explicacion", "ordenado", "casos", "comprobacion"],
    prohibido: /\b(?:ATTACH|DETACH|PRAGMA|TRIGGER|VACUUM|CREATE\s+TABLE|DROP|random|randomblob|load_extension|CURRENT_\w+|strftime\s*\(\s*'[^']*'\s*\))\b|'now'|--|\/\*/i,
    sistema: plan => sistemaSql(plan.base),
    muestra: e => ({ solucion: e.solution, ordenado: !!e.ordered, casos: e.tests.map(t => ({ texto: t.text, datos: t.extra || "" })), comprobacion: e.tests[0].check || null }),
    convertir(crudo, plan) {
      const solution = codigo(crudo.solucion).replace(/`(\w+)`/g, "$1").replace(/;?\s*$/, ";"), check = codigo(crudo.comprobacion, 600);
      if (check && !/^\s*(?:SELECT|WITH)\b[^;]*;?\s*$/i.test(check)) falla("\"comprobacion\" must be a single SELECT or null");
      if (!check && !/\b(?:SELECT|WITH)\b/i.test(solution.split(";")[0])) falla("\"comprobacion\" is needed when the exercise changes data");
      const tests = lista(crudo.casos, 2, 4, "casos").map(c => {
        const extra = codigo(c && c.datos, 900);
        if (extra && (!/^\s*(?:INSERT|UPDATE|DELETE)\b/i.test(extra) || LENGUAJES.sql.prohibido.test(extra))) falla("\"datos\" can only have INSERT, UPDATE or DELETE");
        return { text: texto(c.texto, 80), ...(extra && { extra }), ...(check && { check }), expected: [] };
      });
      if (tests[0].extra) falla("the first of \"casos\" must have \"datos\" empty");
      return { campos: { base: plan.base, ...(!check && crudo.ordenado === true && { ordered: true }), starter: check ? "-- Tu código aquí\n" : "-- Tu consulta aquí\n", solution, tests } };
    },
    resolver: e => ["Solve this exercise exactly as stated, with SQL for SQLite. Answer only with the SQL, no explanation and no markdown.", "The database, with all its rows:\n" + tablas(e.base)]
  },
  java: {
    nombre: "Java", bloque: "java", lineas: 48, marcas: true, calculado: true,
    claves: ["titulo", "descripcion", "inicio", "solucion", "pistas", "explicacion", "probar", "tests"],
    prohibido: /\b(?:System\s*\.\s*(?:exit|in|getenv|getProperty|nanoTime|currentTimeMillis)|Thread|Executors?|ExecutorService|Files?|Paths?|Random|Scanner|Runtime|Process\w*|LocalDate\w*|LocalTime|Instant|Locale|native|import|package|getClass|hashCode\s*\(\s*\)\s*\))\b|Math\s*\.\s*random|\.class\b|\/\/|\/\*/,
    sistema: () => SISTEMA_JAVA,
    muestra: e => ({ inicio: e.starter, solucion: e.solution, probar: e.try, tests: e.tests.map(t => ({ texto: t.text, codigo: t.run })) }),
    convertir(crudo) {
      const solution = codigo(crudo.solucion), starter = codigo(crudo.inicio) + "\n";
      if (/\bstatic\s+void\s+main\b/.test(solution + starter)) falla("no main: only the methods or classes");
      const tests = lista(crudo.tests, 3, 5, "tests").map(t => {
        const run = codigo(t && t.codigo, 900);
        if (!/System\s*\.\s*out\s*\.\s*print/.test(run)) falla("every test must print something");
        if (LENGUAJES.java.prohibido.test(run)) falla("a test cannot contain " + run.match(LENGUAJES.java.prohibido)[0]);
        return { text: texto(t.texto, 70), run, expected: "" };
      });
      const probar = codigo(crudo.probar, 600);
      if (!probar || LENGUAJES.java.prohibido.test(probar)) falla("\"probar\" must use the code and print something");
      return { campos: { starter, solution, try: probar, tests } };
    },
    resolver: e => ["Solve this Java 21 exercise exactly as stated. Write only the methods or classes, without main, package or import: java.util, java.util.function and java.util.stream are already imported. Answer only with the complete code, no explanation and no markdown.", "Starting code:\n" + e.starter]
  },
  html: {
    nombre: "HTML", bloque: "html", lineas: 34, calculado: true,
    claves: ["titulo", "descripcion", "inicio", "solucion", "pistas", "explicacion", "pruebas"],
    prohibido: /<\s*(?:script|iframe|object|embed|style|link|meta|base|svg)\b|\son\w+\s*=|\sstyle\s*=|javascript:|data:|https?:\/\/(?!ejemplo\.com)/i,
    sistema: () => SISTEMA_HTML,
    muestra: e => ({ inicio: /^<!-- Tu/.test(e.starter) ? "" : e.starter, solucion: e.solution, pruebas: e.tests.map(t => ({ texto: t.text })) }),
    convertir(crudo) {
      const solution = codigo(crudo.solucion), inicio = codigo(crudo.inicio);
      const tests = lista(crudo.pruebas, 3, 6, "pruebas").map(p => {
        const s = JSON.stringify(SELECTOR(texto(p && p.selector, 120))), a = texto(p.atributo, 30);
        if (p.tipo === "atributo" && !/^[a-z][a-z-]*$/.test(a)) falla("\"atributo\" must be the name of an attribute");
        const run = {
          texto: "return text(" + s + ");", textos: "return texts(" + s + ");", cantidad: "return document.querySelectorAll(" + s + ").length;",
          atributo: "const e = document.querySelector(" + s + ");\nreturn e ? e.getAttribute(" + JSON.stringify(a) + ") : null;"
        }[p.tipo] || falla("\"tipo\" must be texto, textos, atributo or cantidad");
        return { text: texto(p.texto, 90), run, expected: null };
      });
      return { campos: { starter: (inicio || "<!-- Tu HTML aquí -->") + "\n", solution, tests } };
    },
    resolver: e => ["Solve this HTML exercise exactly as stated. Answer only with the HTML that goes inside body, no explanation and no markdown.", "Starting code:\n" + e.starter]
  },
  css: {
    nombre: "CSS", bloque: "css", lineas: 40, calculado: true,
    claves: ["titulo", "descripcion", "pagina", "inicio", "solucion", "pistas", "explicacion", "pruebas"],
    prohibido: /@import|@font-face|@keyframes|url\s*\(|expression|javascript:|!important|-webkit-|-moz-|\/\*|<\//i,
    sistema: () => SISTEMA_CSS,
    muestra: e => ({ pagina: e.html, inicio: /^\/\* Tu/.test(e.starter) ? "" : e.starter, solucion: e.solution, pruebas: e.tests.map(t => ({ texto: t.text })) }),
    convertir(crudo) {
      const solution = codigo(crudo.solucion), inicio = codigo(crudo.inicio), html = codigo(crudo.pagina, 1500);
      if (!html || LENGUAJES.html.prohibido.test(html)) falla("\"pagina\" must be plain HTML, without style or script");
      const tests = lista(crudo.pruebas, 3, 8, "pruebas").map(p => {
        const s = JSON.stringify(SELECTOR(texto(p && p.selector, 120))), propiedad = texto(p.propiedad, 40), ancho = Number(p.ancho) || 0;
        if (!/^(?:--)?[a-z][a-z-]*$/.test(propiedad) || MEDIDAS.test(propiedad)) falla("this property cannot be checked: " + propiedad);
        if (/:(?:hover|focus|active)/.test(p.selector)) falla("states such as :hover cannot be checked");
        if (ancho && (ancho < 320 || ancho > 1000)) falla("\"ancho\" must be 0 or 360 to 1000");
        return { text: texto(p.texto, 90), run: (ancho ? "await viewport(" + Math.round(ancho) + ");\n" : "") + "return style(" + s + ", " + JSON.stringify(propiedad) + ");", expected: null };
      });
      return { campos: { html, ...(/@media/.test(solution) && { wide: true }), starter: (inicio || "/* Tu CSS aquí */") + "\n", solution, tests } };
    },
    resolver: e => ["Solve this CSS exercise exactly as stated. The page cannot change. Answer only with the complete CSS, including the starting code, no explanation and no markdown.", "Page:\n" + e.html + "\n\nStarting CSS:\n" + e.starter]
  }
};
export const lenguajeDe = e => e.lang || "js";

function ejemplo(fn, tests) {
  const lineas = tests.slice(0, 2).map(t => [fn + "(" + t.args.map(literal).join(", ") + ")", literal(t.expected)]);
  const ancho = Math.max(...lineas.map(l => l[0].length));
  return lineas.map(([a, b]) => a.padEnd(ancho) + " // " + b).join("\n");
}

// Un ejercicio de la app, como se le pide a la IA que los escriba.
export const comoSePide = e => ({ titulo: e.title, descripcion: e.description, pistas: e.hints, explicacion: e.explanation, ...LENGUAJES[lenguajeDe(e)].muestra(e) });

// De la respuesta al formato de la app. Lanza un error si falta algo.
export function convertir(crudo, plan) {
  const L = LENGUAJES[plan.lenguaje], limpio = L.marcas || plan.lenguaje === "js" ? t => t : quitarMarcas;
  if (!Array.isArray(crudo.pistas) || crudo.pistas.length !== 3) falla("\"pistas\" must be an array of exactly 3 strings");
  const { campos, ...resto } = L.convertir(crudo, plan);
  return {
    ejercicio: {
      title: texto(crudo.titulo, 60), topic: plan.tema, difficulty: plan.dificultad, ...(plan.lenguaje !== "js" && { lang: plan.lenguaje, varianteDe: plan.modelo }), conceptos: plan.conceptos, origen: "ia",
      description: limpio(texto(crudo.descripcion, 700)), hints: crudo.pistas.map(p => limpio(texto(p, 400))), explanation: limpio(texto(crudo.explicacion, 500)), fn: "", example: "", ...campos
    },
    reglas: [], trampa: "", errores: [], ...resto
  };
}
