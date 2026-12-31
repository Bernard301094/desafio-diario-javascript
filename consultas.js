"use strict";
/* SQL: ejecuta las consultas (sql-motor.js), muestra los resultados como tablas, las
   compara con lo esperado en los tests y explica los errores en español. */

const isSql = ex => ex.lang === "sql";
const SQL_TIMEOUT_MS = 4000, SHOWN_ROWS = 50;

// ===== El motor =====
let sqlEngine = null; // { worker, ready, waiting }
function startSql() {
  if (sqlEngine) return sqlEngine;
  const engine = { worker: new Worker("sql-motor.js"), waiting: new Map(), next: 0 };
  const stop = reason => {
    engine.worker.terminate();
    if (sqlEngine === engine) sqlEngine = null;
    for (const { reject } of engine.waiting.values()) reject(new Error(reason));
    engine.waiting.clear();
  };
  engine.stop = stop;
  engine.ready = new Promise((resolve, reject) => {
    engine.worker.onerror = e => { e.preventDefault(); reject(new Error("no-tools")); stop("no-tools"); };
    engine.worker.onmessage = ({ data }) => {
      if (data.ready) { resolve(); return; }
      if (data.broken) { reject(new Error("no-tools")); stop("no-tools"); return; }
      const wait = engine.waiting.get(data.id);
      engine.waiting.delete(data.id);
      if (wait) wait.resolve(data);
    };
  });
  engine.ready.catch(() => { /* lo avisa askSql */ });
  sqlEngine = engine;
  return engine;
}
// Se rechaza con "no-tools" si no se pudo descargar, o "timeout" si no termina.
async function askSql(request) {
  const engine = startSql();
  await engine.ready;
  const id = ++engine.next;
  let timer;
  try {
    return await new Promise((resolve, reject) => {
      engine.waiting.set(id, { resolve, reject });
      timer = setTimeout(() => engine.stop("timeout"), SQL_TIMEOUT_MS);
      engine.worker.postMessage({ ...request, id, base: baseToSql(request.base) });
    });
  } finally { clearTimeout(timer); }
}

// ===== Errores en español =====
const SQL_ERRORS = [
  [/^no such column: (.+)$/, "No existe la columna «$1»"],
  [/^no such table: (.+)$/, "No existe la tabla «$1»"],
  [/^no such function: (.+)$/, "No existe la función «$1»"],
  [/^near "(.+)": syntax error$/, "Hay algo mal escrito cerca de «$1»"],
  [/^incomplete input$/, "La consulta está incompleta: falta cerrar algo o terminar la frase"],
  [/^unrecognized token: "?(.+?)"?$/, "No se entiende «$1»: revisa que las comillas estén cerradas"],
  [/^ambiguous column name: (.+)$/, "«$1» está en más de una tabla: escribe tabla.columna"],
  [/^UNIQUE constraint failed: (.+)$/, "Ya existe una fila con ese valor en $1"],
  [/^NOT NULL constraint failed: (.+)$/, "Falta un valor: $1 no puede quedar vacío"],
  [/^FOREIGN KEY constraint failed$/, "Se rompería un vínculo: hay filas de otra tabla que dependen de esta, o el id al que apuntas no existe"],
  [/^CHECK constraint failed: (.+)$/, "El valor no cumple la condición de la tabla: $1"],
  [/^misuse of aggregate(?: function)?:? ?(.*?)$/, "$1 no puede ir en WHERE: para filtrar grupos está HAVING"],
  [/^a GROUP BY clause is required before HAVING$/, "HAVING necesita un GROUP BY antes"],
  [/^table (\w+) has (\d+) columns but (\d+) values were supplied$/, "La tabla $1 tiene $2 columnas y le diste $3 valores"],
  [/^(\d+) values for (\d+) columns$/, "Nombraste $2 columnas y diste $1 valores"],
  [/^table (\w+) has no column named (.+)$/, "La tabla $1 no tiene la columna «$2»"],
  [/^wrong number of arguments to function (.+)$/, "$1 no lleva esa cantidad de datos"],
  [/^cannot start a transaction within a transaction$/, "Ya hay una transacción abierta"],
  [/^cannot (commit|rollback) - no transaction is active$/, "No hay ninguna transacción abierta: falta BEGIN"]
];
function explainSqlError(message, line, code) {
  const found = SQL_ERRORS.find(([pattern]) => pattern.test(message));
  const text = found ? message.replace(found[0], found[1]) + " (" + message + ")" : message;
  return text + (line && (line > 1 || /\n/.test(code.trim())) ? ", en la sentencia de la línea " + line : "") + ".";
}
// Lo que funciona en SQL Server y aquí se escribe de otra forma, y dos descuidos comunes.
const SQL_NOTES = [
  [/\bSELECT\s+(?:DISTINCT\s+)?TOP\b/i, "TOP es de SQL Server. En SQLite se escribe LIMIT, al final de la consulta."],
  [/\bGETDATE\s*\(/i, "GETDATE() es de SQL Server. En SQLite es date('now')."],
  [/\bISNULL\s*\(/i, "ISNULL() es de SQL Server. COALESCE() hace lo mismo y sirve en los dos."],
  [/\b(?:LEN|CHARINDEX|DATEDIFF|DATEADD)\s*\(/i, "Esa función es de SQL Server. En SQLite: LENGTH(), INSTR() y julianday() o date()."],
  [/(?:=|<>|!=|\bLIKE|\bIN\s*\()\s*"/i, "Los textos van entre comillas simples: 'Lima'. Las dobles son para nombres de columnas."],
  [/\bINT\s+PRIMARY\s+KEY/i, "En SQLite el id se completa solo si la columna es INTEGER PRIMARY KEY. Con INT queda vacío."],
  [/=\s*NULL\b/i, "Nada es igual a NULL, ni siquiera otro NULL. Usa IS NULL o IS NOT NULL."]
];
const sqlNotes = code => {
  const clean = splitSql(code).filter(p => p.type !== "comment").map(p => (p.type === "string" && p.text[0] === "'" ? "''" : p.text)).join("");
  return SQL_NOTES.filter(([pattern]) => pattern.test(clean)).map(([, note]) => note);
};

// ===== Resultados =====
const sqlCell = v => (v === null ? "NULL" : typeof v === "number" && !Number.isInteger(v) ? String(Number(v.toFixed(6))) : String(v));
const sqlLines = ({ columns, rows }) => [columns.join(" | "), ...rows.map(r => r.map(sqlCell).join(" | "))];
const isTable = result => result.columns.length > 0;
const plural = (n, one, many) => n + " " + (n === 1 ? one : many);

function sqlTable({ columns, rows, total = rows.length }) {
  const numeric = i => rows.length > 0 && rows.every(row => row[i] === null || typeof row[i] === "number") && rows.some(row => row[i] !== null);
  const table = node("table", "", node("thead", "", node("tr", "", ...columns.map((c, i) => node("th", numeric(i) ? "is-number" : "", c)))),
    node("tbody", "", ...rows.slice(0, SHOWN_ROWS).map(row => node("tr", "", ...row.map(v => node("td", v === null ? "is-null" : typeof v === "number" ? "is-number" : "", sqlCell(v)))))));
  const box = node("div", "sql-table", table);
  box.tabIndex = 0; // se puede recorrer con el teclado si es más ancha que la pantalla
  if (!rows.length) box.append(node("p", "muted", "Sin filas"));
  if (total > SHOWN_ROWS) box.append(node("p", "muted", "Se muestran " + SHOWN_ROWS + " de " + total + " filas."));
  return box;
}
// Las tablas de una base, para mirarlas antes de consultar: un botón por tabla.
function baseTables(base) {
  const names = Object.keys(BASES[base] || {});
  if (!names.length) return [];
  const panel = node("div");
  const show = name => {
    for (const button of tabs.children) button.setAttribute("aria-pressed", String(button.textContent === name));
    panel.replaceChildren(sqlTable({ columns: columnNames(BASES[base][name]), rows: BASES[base][name].filas }));
  };
  const tabs = node("div", "sql-tabs", ...names.map(name => actionButton(name, "", () => show(name))));
  show(names[0]);
  return [tabs, panel];
}

// Lo que se ve al ejecutar: una tabla por SELECT y cuántas filas cambió lo demás.
function sqlResultNodes(results) {
  const parts = [];
  for (const result of results) {
    if (isTable(result)) parts.push(node("p", "sql-count", plural(result.total, "fila", "filas")), sqlTable(result));
    else if (result.changes !== null) parts.push(node("p", "sql-count", plural(result.changes, "fila", "filas") + { INSERT: " agregada", UPDATE: " cambiada", DELETE: " borrada", REPLACE: " reemplazada" }[result.kind] + (result.changes === 1 ? "" : "s")));
  }
  if (!parts.length && results.length) parts.push(node("p", "sql-count", plural(results.length, "sentencia ejecutada", "sentencias ejecutadas")));
  return parts;
}

// ===== Tests =====
const SQL_BROKEN = { "no-tools": { status: "no-tools", rows: [], logs: [] } };
const sameValue = (a, b) => a === b || (typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-6);
const sameRow = (a, b) => a.length === b.length && a.every((v, i) => sameValue(v, b[i]));
const rowKey = row => JSON.stringify(row.map(sqlCell));
const sortedRows = rows => [...rows].sort((a, b) => (rowKey(a) < rowKey(b) ? -1 : 1));
const sameRows = (a, b) => a.length === b.length && a.every((row, i) => sameRow(row, b[i]));

// Qué falla en un resultado, o "" si está bien. ordered: el orden de las filas importa.
function judgeSql(got, expected, ordered) {
  if (!got) return "Tu código no devolvió ninguna tabla: ¿falta un SELECT?";
  const wide = expected[0] ? expected[0].length : 0;
  if (wide && got.columns.length !== wide) return "Devolviste " + plural(got.columns.length, "columna", "columnas") + " y se esperaban " + wide + ".";
  if (sameRows(ordered ? got.rows : sortedRows(got.rows), ordered ? expected : sortedRows(expected))) return "";
  if (ordered && sameRows(sortedRows(got.rows), sortedRows(expected))) return "Son las filas correctas, en otro orden.";
  return "Devolviste " + plural(got.rows.length, "fila", "filas") + (got.rows.length === expected.length ? ", pero no son las esperadas." : " y se esperaban " + expected.length + ".");
}
async function executeSql(code, ex) {
  const out = { status: "done", rows: [], logs: [], mutated: false, message: "", stuckTest: -1, notes: sqlNotes(code) };
  if (!splitSql(code).some(p => !/^(?:space|comment)$/.test(p.type))) return { ...out, status: "load-error", message: "Todavía no escribiste ninguna consulta." };
  for (const [i, test] of ex.tests.entries()) {
    let answer;
    try { answer = await askSql({ base: ex.base, extra: test.extra, code, check: test.check }); } catch (error) {
      if (error.message !== "timeout") return SQL_BROKEN["no-tools"];
      return { ...out, status: "timeout", stuckTest: i };
    }
    if (answer.error) {
      const message = explainSqlError(answer.error, answer.line, code);
      if (!i) return { ...out, status: "load-error", message };
      out.rows.push({ ok: false, error: message });
      continue;
    }
    // Sin check se mira la última tabla que devolvió el código.
    const got = test.check ? answer.check : answer.results.filter(isTable).pop();
    const problem = judgeSql(got, test.expected, ex.ordered && !test.check);
    out.rows.push({ ok: !problem, actual: got ? sqlLines(got).join("\n") : "nada", problem, table: got });
  }
  return out;
}
// Debajo de un test que falla: qué se esperaba y qué salió.
function sqlComparison({ columns }, test, row) {
  return [node("p", "test-note", row.problem), node("p", "sql-count", "Se esperaba"), sqlTable({ columns, rows: test.expected }),
    ...(row.table ? [node("p", "sql-count", "Tu resultado"), sqlTable(row.table)] : [])];
}

// ===== Ejecutar =====
// Devuelve la función que muestra el resultado en pantalla.
async function runSqlCode(code, ex) {
  const results = $("results");
  const fail = (title, text) => { addLine(results, "result-summary fail", title); if (text) addLine(results, "test fail", text); };
  // Si el ejercicio cambia datos, se ve también cómo quedan.
  const change = ex.tests.find(t => t.check);
  let answer;
  try { answer = await askSql({ base: ex.base, code, check: change && change.check }); } catch (error) {
    return () => (error.message === "timeout" ? fail("Tu consulta tardó más de " + SQL_TIMEOUT_MS / 1000 + " segundos y la detuve.") : fail(...runFailure({ status: "no-tools" }, ex)));
  }
  return () => {
    if (answer.error) fail("Tu consulta tiene un error:", explainSqlError(answer.error, answer.line, code));
    else if (!answer.results.length) addLine(results, "result-summary", "Todavía no hay nada que ejecutar.");
    else {
      addLine(results, "result-summary", "Resultado");
      results.append(...sqlResultNodes(answer.results));
      if (answer.check) results.append(node("p", "sql-count", "Así quedan los datos"), sqlTable(answer.check));
    }
    for (const note of sqlNotes(code)) addLine(results, "test-note", note);
  };
}
// Para los ejemplos de las lecciones. logs son las mismas tablas, como texto.
async function runSqlSnippet(code, base) {
  try {
    const { results, error, line } = await askSql({ base, code });
    return { logs: results.filter(isTable).flatMap(sqlLines).map(text => ({ level: "log", text })), nodes: sqlResultNodes(results), error: error && explainSqlError(error, line, code), notes: sqlNotes(code) };
  } catch (error) {
    return error.message === "timeout" ? { logs: [], error: "La consulta tardó demasiado y la detuve." } : NO_TOOLS;
  }
}
