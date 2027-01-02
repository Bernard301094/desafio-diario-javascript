"use strict";
/* Cómo se ve el resultado de enviar una solución: cuántos tests pasaron y, en cada uno que
   falló, lo que se esperaba junto a lo que dio, con la diferencia marcada. */

// Un valor escrito como en el código: { cadaUna: 34, sobra: 2 }
function writeValue(v) {
  if (typeof v === "string") return v.includes('"') && !/['\\\n]/.test(v) ? "'" + v + "'" : JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(writeValue).join(", ") + "]";
  if (v === null || typeof v !== "object") return String(v);
  const keys = Object.keys(v);
  return keys.length ? "{ " + keys.map(k => (/^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(k) ? k : JSON.stringify(k)) + ": " + writeValue(v[k])).join(", ") + " }" : "{}";
}
// Lo mismo, como se escribe en Python.
function pythonValue(v) {
  if (typeof v === "string") return v.includes("'") && !v.includes('"') ? JSON.stringify(v) : "'" + JSON.stringify(v).slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'") + "'";
  if (Array.isArray(v)) return "[" + v.map(pythonValue).join(", ") + "]";
  if (v === null) return "None";
  if (typeof v === "boolean") return v ? "True" : "False";
  return typeof v === "object" ? "{" + Object.keys(v).map(k => pythonValue(k) + ": " + pythonValue(v[k])).join(", ") + "}" : String(v);
}
// Lo que dio llega ya escrito (format, en app.js). Un texto se reconoce por sus comillas.
function writtenText(actual) {
  if (!/^"/.test(actual)) return null;
  try { return JSON.parse(actual); } catch (e) { return null; }
}
const VALUE_KIND = { string: "un texto", number: "un número", boolean: "true o false", array: "un array", object: "un objeto", null: "null" };
const kindOf = v => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v);
const writtenKind = actual => (/^"/.test(actual) ? "string" : /^\[(?!función|circular|valor)/.test(actual) ? "array" : /^\{/.test(actual) ? "object" : /^(?:true|false)$/.test(actual) ? "boolean"
  : actual === "null" ? "null" : /^-?(?:\d|Infinity$)/.test(actual) && !/^\d{4}-/.test(actual) ? "number" : "");
// La causa, cuando se ve en el valor mismo: otro tipo, o un objeto con otras propiedades.
function valueNote(ex, test, actual) {
  const { expected } = test;
  if (expected === undefined || /^(?:undefined|nada)$/.test(actual)) return "";
  if (actual === "NaN") return "NaN sale de una cuenta con algo que no es un número.";
  if (/^Promise /.test(actual)) return "Es una promesa: falta esperarla con await.";
  const want = kindOf(expected), got = writtenKind(actual);
  if (!got || want === "undefined") return "";
  if (want !== got) {
    // Si el test hace algo más que llamar a tu función, ese valor no es lo que devolviste.
    if (test.run && !(ex.fn && test.run.replace(/^await /, "").startsWith(ex.fn + "(") && !/\)\s*[.[(;,]/.test(test.run))) return "";
    const text = got === "string" ? (writtenText(actual) || "").trim() : "";
    if ((want === "object" && /^\{/.test(text)) || (want === "array" && /^\[/.test(text))) return "Parece " + VALUE_KIND[want] + ", pero es un texto. Sin las comillas que lo rodean sería " + VALUE_KIND[want] + " de verdad.";
    return "Devolviste " + VALUE_KIND[got] + " y hace falta " + VALUE_KIND[want] + ".";
  }
  if (want === "object") {
    const missing = Object.keys(expected).filter(k => !new RegExp("(?:^|[^\\p{L}\\p{N}_$])" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\"?:", "u").test(actual));
    if (missing.length) return (missing.length > 1 ? "Faltan las propiedades " : "Falta la propiedad ") + missing.join(", ") + ".";
  }
  return "";
}

// Marca lo que cambia entre dos valores escritos: lo que hay entre el principio y el final iguales.
function markDifference(want, got) {
  const split = text => text.match(/[\p{L}\p{N}_$.]+|\s+|[^]/gu) || [], a = split(want), b = split(got);
  let start = 0, end = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  // Si casi todo es distinto, marcarlo todo no ayuda.
  const paint = parts => {
    const middle = parts.slice(start, parts.length - end).join("");
    return !middle.trim() || start + end < 2 ? [parts.join("")] : [parts.slice(0, start).join(""), node("mark", "", middle), parts.slice(parts.length - end).join("")];
  };
  return [paint(a), paint(b)];
}

const markIcon = (ok, label) => {
  const mark = node("span", "trial-mark");
  mark.innerHTML = '<svg aria-hidden="true"><use href="#i-' + (ok ? "check" : "x") + '"/></svg>';
  mark.append(node("span", "sr-only", label || (ok ? "Pasó: " : "Falló: ")));
  return mark;
};
// Una línea de la lista. Con más para ver, se despliega.
function checkRow(ok, title, body, open) {
  const head = [markIcon(ok), title];
  if (!body || !body.length) return node("div", "trial " + (ok ? "pass" : "fail"), ...head);
  const row = node("details", "trial fail", node("summary", "", ...head), node("div", "trial-body", ...body));
  row.open = open;
  return row;
}
// Muchos que pasan ocupan un solo lugar: lo que importa son los que fallan.
function passedGroup(rows, all) {
  return node("details", "trial pass", node("summary", "", markIcon(true), node("span", "trial-title", all ? "Los " + rows.length + " tests" : rows.length + " tests que pasaron")), node("div", "trials", ...rows));
}
function testTitle(ex, i) {
  const test = ex.tests[i];
  if (test.text) return node("span", "trial-title", ...(hasMarks(ex) ? withCode(test.text) : [test.text]));
  if (test.datos || test.stdin) return node("span", "trial-title", ...withCode(pythonTestName(test)));
  const code = node("code", "trial-title");
  highlightInto(code, test.run || ex.fn + "(" + (test.args || []).map(isPython(ex) ? pythonValue : writeValue).join(", ") + ")", isPython(ex) ? "python" : ex.lang === "tsx" || ex.lang === "jsx" ? ex.lang : "ts");
  return code;
}
const compareRow = (name, className, parts) => node("div", "compare " + className, node("span", "", name), node("code", "", ...parts));
function testRow(ex, i, row, open) {
  const test = ex.tests[i], title = testTitle(ex, i);
  if (row.ok) return checkRow(true, title);
  if (isSql(ex) && !row.error) return checkRow(false, title, sqlComparison(ex, test, row), open);
  // Con descripción propia, un sí o no esperado no aclara nada.
  const quiet = !row.error && test.text && typeof test.expected === "boolean", body = [];
  // En Bash, la orden exacta, para poder repetirla en «Probar con».
  if (test.cmd) body.push(node("p", "trial-note", node("code", "", test.cmd), test.stdin && test.stdin.join("") ? " y escriben " + test.stdin.filter(Boolean).map(t => "«" + t + "»").join(", ") : "", test.files ? " (con otros archivos)" : ""));
  if (!quiet) {
    // En Java, Git y la consola se compara lo impreso, tal cual.
    const printed = (isJava(ex) && typeof test.expected === "string") || row.want !== undefined, want = row.want !== undefined ? row.want : printed ? test.expected : writeValue(test.expected);
    if (row.error) body.push(...(typeof test.expected === "boolean" && test.text ? [] : [compareRow("Esperado", "is-want", [want])]), compareRow("Error", "is-got", [row.error]));
    else {
      const text = printed ? null : writtenText(row.actual), got = text === null ? row.actual : writeValue(text), [a, b] = markDifference(want, got);
      body.push(compareRow("Esperado", "is-want", a), compareRow("Obtuviste", "is-got", b));
      const note = row.noReturn ? "La función no devolvió nada: ¿falta un return?" : printed || isGit(ex) ? "" : valueNote(ex, test, row.actual);
      if (note) body.push(node("p", "trial-note", note));
    }
  }
  return checkRow(false, title, body, open);
}
// «2 de 5 tests», con una pieza por test.
function testMeter(ex, out, timedOut) {
  const meter = node("div", "test-meter", ...ex.tests.map((t, i) => node("i", out.rows[i] ? (out.rows[i].ok ? "pass" : "fail") : timedOut && i === out.stuckTest ? "fail" : "")));
  meter.setAttribute("aria-hidden", "true");
  return meter;
}
