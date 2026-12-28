"use strict";
/* SQLite, en un hilo aparte: así una consulta que no termina se puede cortar. Lo usa
   consultas.js. Recibe el SQL que crea la base y el tuyo; devuelve cada resultado. */

importScripts("vendor/sqlite.js");
const MAX_ROWS = 1000;

// Ejecuta sentencia por sentencia: [{ columns, rows, total, changes }]. changes es
// cuántas filas tocó un INSERT, UPDATE o DELETE.
function runAll(db, code, results) {
  const statements = db.iterateStatements(code);
  let at = 0;
  try {
    for (;;) {
      const { value: statement, done } = statements.next();
      if (done) return;
      const text = statement.getSQL(), columns = statement.getColumnNames(), rows = [];
      let total = 0;
      while (statement.step()) {
        total++;
        if (rows.length < MAX_ROWS) rows.push(statement.get());
      }
      const word = /^(?:\s|--.*|\/\*[^]*?\*\/)*(\w+)/.exec(text);
      const kind = word ? word[1].toUpperCase() : "";
      results.push({ kind, columns: statement.getColumnNames().length ? statement.getColumnNames() : columns, rows, total, changes: /^(?:INSERT|UPDATE|DELETE|REPLACE)$/.test(kind) ? db.getRowsModified() : null });
      at = code.length - statements.getRemainingSQL().length;
    }
  } catch (error) {
    // La línea donde empieza la sentencia que falló.
    const start = at + /^(?:\s|--.*|\/\*[^]*?\*\/|;)*/.exec(code.slice(at))[0].length;
    throw Object.assign(error, { line: code.slice(0, start).split("\n").length });
  }
}

initSqlJs().then(SQL => {
  onmessage = ({ data: { id, base, extra, code, check } }) => {
    const db = new SQL.Database(), answer = { id, results: [], error: "", line: 0, check: null };
    try {
      db.exec("PRAGMA foreign_keys = ON;" + base + (extra || ""));
      runAll(db, code, answer.results);
    } catch (error) {
      answer.error = error.message;
      answer.line = error.line || 0;
    }
    if (check && !answer.error) {
      // Una transacción sin COMMIT se pierde al cerrar: aquí también.
      try { db.exec("ROLLBACK"); } catch (error) { /* no había ninguna abierta */ }
      try {
        const table = db.exec(check).pop(); // puede preparar algo antes de mirar
        answer.check = table ? { columns: table.columns, rows: table.values } : { columns: [], rows: [] };
      } catch (error) { answer.error = error.message; }
    }
    db.close();
    postMessage(answer);
  };
  postMessage({ ready: true });
}, error => postMessage({ broken: String(error) }));
