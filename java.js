"use strict";
/* Java: compila con javac dentro de la app (java-motor.js) y ejecuta el resultado en un
   Worker sin acceso a la página. Un ejemplo puede ser un programa entero o solo unas
   líneas, como en JShell. "npm run java:real" comprueba que cada ejemplo y cada solución
   den lo mismo con el Java instalado. */

const isJava = ex => ex.lang === "java";
const JAVA_TIMEOUT_MS = 5000, JAVA_COMPILE_MS = 60000, JAVA_LINES = 300;
const JAVA_IMPORTS = ["java.io.*", "java.math.*", "java.nio.file.*", "java.time.*", "java.util.*", "java.util.concurrent.*", "java.util.concurrent.atomic.*", "java.util.function.*", "java.util.stream.*"].map(p => "import " + p + ";").join(" ");

// ===== De unas líneas a un programa =====
// Las piezas de más afuera: [{ kind: "import" | "type" | "method" | "line", text, line }]
const JAVA_MODIFIERS = "(?:(?:public|private|protected|static|final|abstract|sealed|non-sealed|synchronized|default)\\s+)*";
const JAVA_TYPE = new RegExp("^" + JAVA_MODIFIERS + "(?:class|interface|enum|record|@interface)\\s+\\w");
const JAVA_METHOD = new RegExp("^(?!(?:new|return|if|for|while|else|switch|try|do|synchronized|throw|yield|assert)\\b)" + JAVA_MODIFIERS + "(?:<[^()]*?>\\s+)?[\\w.]+(?:<[^()=]*>)?(?:\\[\\])*\\s+\\w+\\s*\\([^()]*\\)\\s*(?:throws\\s+[\\w.,\\s]+)?\\{");
const javaBlank = text => text.replace(/"""[^]*?"""|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\/\/[^\n]*|\/\*[^]*?\*\//g, m => m.replace(/[^\n]/g, m[0] === "/" ? " " : "_"));
function javaPieces(code) {
  const plain = javaBlank(code), pieces = [];
  let start = 0, depth = 0;
  const lineAt = i => code.slice(0, i).split("\n").length;
  const close = end => {
    const text = code.slice(start, end), lead = /^\s*/.exec(plain.slice(start, end))[0].length, body = plain.slice(start + lead, end).replace(/^(?:@\w+(?:\([^()]*\))?\s+)+/, "");
    if (body.trim()) pieces.push({ kind: /^import\b/.test(body) ? "import" : JAVA_TYPE.test(body) ? "type" : JAVA_METHOD.test(body) ? "method" : "line", text, line: lineAt(start) });
    start = end;
  };
  for (let i = 0; i < plain.length; i++) {
    const c = plain[i];
    if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) depth--;
    if (depth > 0) continue;
    if (c === ";") close(i + 1);
    else if (c === "}" && !/^\s*(?:else|catch|finally|while|[;).,])/.test(plain.slice(i + 1)) && !/(?:=|\breturn|->)\s*(?:switch\b[^{]*|new\b[^{]*)?$/.test(plain.slice(start, plain.indexOf("{", start)))) close(i + 1);
  }
  close(code.length);
  return pieces;
}
// { files, main, owner, lines }: owner es la clase con los métodos sueltos, que los tests
// heredan; lines dice a qué línea del código original va cada una.
function javaMainClass(plain, at) {
  const stack = [];
  let pending = "", i = 0;
  while (i < at) {
    const ch = plain[i];
    if (ch === "{") { stack.push(pending); pending = ""; i++; continue; }
    if (ch === "}") { stack.pop(); pending = ""; i++; continue; }
    const m = /^(?:class|record|enum|interface)\s+(\w+)/.exec(plain.slice(i));
    if (m && (i === 0 || !/[\w$]/.test(plain[i - 1]))) { pending = m[1]; i += m[0].length; continue; }
    i++;
  }
  const names = stack.filter(Boolean);
  return names.length ? names.join(".") : "Main";
}
function javaProgram(code) {
  const plain = javaBlank(code);
  if (/\bstatic\s+(?:final\s+)?void\s+main\s*\(/.test(plain)) {
    const at = plain.search(/\bstatic\s+(?:final\s+)?void\s+main\s*\(/);
    const main = javaMainClass(plain, at), open = /\bpublic\s+(?:(?:final|abstract|sealed)\s+)*(?:class|record|enum|interface)\s+(\w+)/.exec(plain);
    return { files: { [(open ? open[1] : main.split(".")[0]) + ".java"]: code }, main, owner: main, lines: null, whole: true };
  }
  const pieces = javaPieces(code), out = [JAVA_IMPORTS], lines = [0];
  const add = ({ text, line }, change = t => t) => change(text).split("\n").forEach((l, i) => { out.push(l); lines.push(line + i); });
  const only = kind => pieces.filter(p => p.kind === kind);
  only("import").forEach(p => add(p));
  only("type").forEach(p => add(p, t => t.replace(/^(\s*)public\s+/, "$1")));
  const statements = only("line"), methods = only("method");
  const compactMain = !statements.length && methods.some(p => /\bvoid\s+main\s*\(\s*\)/.test(javaBlank(p.text)));
  if (statements.length || methods.length) {
    out.push("public class Main {");
    lines.push(0);
    methods.forEach(p => add(p, t => t.replace(/^(\s*(?:\/\/[^\n]*\n\s*|\/\*[^]*?\*\/\s*)*)((?:(?:public|private|static|final)\s+)*)/, (all, space) => space + "static ")));
    out.push("public static void main(String[] args) throws Exception {");
    lines.push(0);
    if (compactMain) { out.push("main();"); lines.push(0); }
    statements.forEach(p => add(p));
    out.push("}", "}");
    lines.push(0, 0);
  }
  return { files: { "Main.java": out.join("\n") }, main: statements.length || compactMain ? "Main" : "", owner: statements.length || methods.length ? "Main" : "", lines };
}
// Lo que se copia para Termux: el mismo programa, listo para guardar.
function javaToTermux(code) {
  const { files, main } = javaProgram(code), [[name, text]] = Object.entries(files);
  return "mkdir -p ~/java-practica && cd ~/java-practica\ncat > " + name + " <<'FIN'\n" + text.trimEnd() + "\nFIN\n" + (main ? "java " + name : "javac " + name) + "\n";
}

// ===== Compilar =====
// Lo que el compilador de la app no resuelve se escribe de otra forma, sin mover líneas.
function javaDetours(text) {
  const plain = javaBlank(text), enums = [...plain.matchAll(/\benum\s+(\w+)/g)].map(m => m[1]);
  let out = text;
  for (const name of enums) out = out.replace(new RegExp("\\b" + name + "\\.valueOf\\(", "g"), "Arranque.deEnum(" + name + ".values(), \"" + name + "\", ");
  if (enums.length) out = out.replace(/\bnew EnumMap<([^<>]*)>\(\s*\w+\.class\s*\)/g, "new TreeMap<$1>()").replace(/\bEnumMap</g, "Map<");
  const zero = [...plain.matchAll(/\b(?:int|long|short|byte)\s+(\w+)\s*=\s*0\s*;/g)].map(m => m[1]).filter(name => new RegExp("[/%]=?\\s*" + name + "\\b").test(plain));
  for (const name of zero) out = out.replace(new RegExp("(\\b(?:int|long|short|byte)\\s+" + name + "\\s*=\\s*)0(\\s*;)"), "$1Arranque.cero()$2");
  // Dos casos seguidos que abren el mismo record: se separan con uno que nunca se cumple.
  const opened = new Set();
  let gap = 0;
  const flat = javaBlank(out);
  for (const m of [...flat.matchAll(/\bcase\s+([A-Z][\w.]*)\s*\(/g)].filter(m => opened.has(m[1]) || !opened.add(m[1])).reverse()) {
    if (/^[^:;]*->/.test(flat.slice(m.index + m[0].length))) out = out.slice(0, m.index) + "case " + m[1] + " $" + gap++ + " when Arranque.cero() > 0 -> throw null; " + out.slice(m.index);
  }
  // En cada try pueden saltar errores que el compilador no prevé.
  const blank = javaBlank(out), tries = [...blank.matchAll(/\btry\s*(?=[({])/g)].map(m => {
    let i = m.index + m[0].length;
    if (blank[i] === "(") for (let depth = 0; i < blank.length; i++) { if (blank[i] === "(") depth++; else if (blank[i] === ")" && !--depth) { i++; break; } }
    return blank.indexOf("{", i) + 1;
  }).filter(Boolean).reverse();
  for (const at of tries) out = out.slice(0, at) + " Arranque.quizas();" + out.slice(at);
  return out.replace(/([/%]\s*)0(?![.\w])/g, "$1Arranque.cero()");
}
// La clase que arranca todo. tests: [instrucciones], que usan los métodos de main; sin
// tests, ejecuta main.
function javaStarter(main, tests) {
  const calls = tests ? tests.map((_, i) => "System.out.println(\"\\u0001" + i + "\"); try { Pruebas.t$" + i + "(); } catch (Throwable e) { System.out.print('\\u0002'); System.out.println(e); }").join(" ") : main + ".main(a);";
  return JAVA_IMPORTS + " public class Arranque { static int cero() { return Integer.parseInt(\"0\"); } static <E extends Enum<E>> E deEnum(E[] all, String type, String name) { for (E e : all) if (e.name().equals(name)) return e; throw new IllegalArgumentException(\"No enum constant \" + type + \".\" + name); }"
    + " static void oob(int i, int n) { throw new ArrayIndexOutOfBoundsException(\"Index \" + i + \" out of bounds for length \" + n); } static Throwable error(int k) { return k == 0 ? new NullPointerException() : k == 1 ? new StackOverflowError() : k == 2 ? new ArithmeticException(\"/ by zero\") : new ClassCastException(); }"
    // Dice al compilador qué errores pueden aparecer dentro de cualquier try.
    + " static void quizas(int n) throws RuntimeException { if (n > 50) { oob(n, 0); Throwable e = error(n + cero()); if (e instanceof RuntimeException r) throw r; throw (Error) e; } } static void quizas() { quizas(cero()); }"
    + " public static void main(String[] a) throws Throwable { try { quizas(a.length); if (a.length > 50) deEnum(TimeUnit.values(), a[0], a[1]); " + calls + " } catch (Throwable e) { System.out.flush(); System.err.print('\\u0001'); System.err.println(e); } }"
    + " }" + (tests ? " class Pruebas" + (main ? " extends " + main : "") + " {" + tests.map((t, i) => "\nstatic void t$" + i + "() throws Throwable { " + t + "\n}").join("") + " }" : "");
}
// Ajustes al JavaScript generado, para que falle igual que Java: límites con constantes,
// división por cero y los errores propios del navegador.
function javaPolish(js) {
  const primary = (text, i) => { // dónde termina el operando que empieza en i
    let depth = 0, j = i;
    for (; j < text.length; j++) {
      const c = text[j];
      if ("([".includes(c)) depth++;
      else if (")]".includes(c)) { if (!depth) break; depth--; }
      else if (!depth && /[\s;,]/.test(c)) break;
    }
    return j;
  };
  const own = body => {
    let out = "", from = 0;
    for (const m of body.matchAll(/ [/%] /g)) {
      const start = m.index + 3, end = primary(body, start), what = body.slice(start, end);
      if (m.index < from || !body.startsWith(" | 0", end) || /^-?[\d.]+$/.test(what)) continue;
      out += body.slice(from, start) + "$div(" + what + ")";
      from = end;
    }
    return (out + body.slice(from)).replace(/([\w$]+(?:\.[\w$]+)*)\[(\d+)\]/g, "$1[$rt_checkBounds($2, $1)]");
  };
  const lines = js.replace(/^export \{[^}]*\};?$/m, "").replace("$rt_throwAIOOBE()", "Arranque_oob(index, array.length)").replace("$rt_throwAIOOBE()", "Arranque_oob(index, array.length)")
    .replace(/\$rt_wrapException = err => \{/, "$& err = $native(err);").split("\n");
  // Los mensajes que da Java cuando una posición no existe.
  const MESSAGES = { jl_String_charAt: "'Index ' + $index + ' out of bounds for length ' + $this.$nativeString.length", ju_ArrayList_checkIndex: "'Index ' + $index + ' out of bounds for length ' + $this.$size0", jl_String_substring0: "'begin ' + $beginIndex + ', end ' + $endIndex + ', length ' + $this.$nativeString.length" };
  const field = (/jl_Throwable_getMessage = \$this => \{\s*return \$this\.([\w$]+);/.exec(js) || [])[1];
  if (field) for (const [name, message] of Object.entries(MESSAGES)) {
    const at = lines.findIndex(l => l.replace(/^let /, "").startsWith(name + " = ")), end = at < 0 ? -1 : lines.findIndex((l, i) => i > at && /^\s+\$rt_throw\(\w+__init_\w*\(\)\);$/.test(l));
    if (end > at && end - at < 25) lines[end] = "    { const e = " + lines[end].trim().slice(10, -2) + "; e." + field + " = $rt_str(" + message + "); $rt_throw(e); }";
  }
  let start = -1;
  lines.forEach((line, i) => {
    if (start < 0 && /^(?:let )?[A-Z][\w$]*_[\w$]* = .*=> \{$/.test(line) && !/^(?:let )?Arranque_/.test(line)) start = i + 1;
    else if (start >= 0 && /^\}/.test(line)) { for (let k = start; k < i; k++) lines[k] = own(lines[k]); start = -1; }
  });
  return lines.join("\n");
}
// Lo que rodea al programa en su Worker: consola, teclado y errores.
function javaPrelude(maxLines, stdin) {
  const bytes = new TextEncoder().encode(stdin);
  let at = 0, pending = "", shown = 0;
  self.$rt_readStdinCustom = () => (at < bytes.length ? bytes[at++] : -1);
  self.$rt_putStdoutCustom = text => {
    pending += text;
    const cut = pending.lastIndexOf("\n");
    if (cut < 0 && pending.length < 4000) return;
    if (shown++ < maxLines) self.postMessage({ out: pending.slice(0, cut + 1) || pending });
    else if (shown === maxLines + 2) self.postMessage({ many: true });
    pending = cut < 0 ? "" : pending.slice(cut + 1);
  };
  self.$rt_putStderrCustom = text => {
    self.$errors = (self.$errors || "") + text;
    let cut;
    while ((cut = self.$errors.indexOf("\n")) >= 0) {
      const line = self.$errors.slice(0, cut);
      self.$errors = self.$errors.slice(cut + 1);
      if (line[0] === "\u0001") self.postMessage({ error: line.slice(1), stack: String((self.$last && self.$last.stack) || "") });
      else self.postMessage({ err: line });
    }
  };
  self.$finish = problem => {
    if (pending) self.postMessage({ out: pending, open: true });
    self.postMessage({ done: true, problem: problem ? String(problem.message || problem) : "" });
  };
}
const JAVA_BRIDGE = `
const $div = n => { if (n === 0) $rt_throw(Arranque_error(2)); return n; };
const $native = err => {
  self.$last = err;
  const kind = err instanceof RangeError ? (/zero/i.test(err.message) ? 2 : 1) : err instanceof TypeError ? 0 : -1;
  if (kind < 0) return err;
  const made = $rt_exception(Arranque_error(kind));
  try { Object.defineProperty(made, "stack", { value: err.stack }); } catch (e) { /* solo sirve para la línea */ }
  return self.$last = made;
};
`;
const javaBefore = stdin => "(" + javaPrelude + ")(" + JAVA_LINES + "," + JSON.stringify(stdin) + ");" + JAVA_BRIDGE.replace(/\n/g, " ") + "\n";
const javaScriptFor = (js, stdin) => javaBefore(stdin) + javaPolish(js) + "\n$rt_export_main([], self.$finish);\n";

let javaEngine = null; // { worker, ready, waiting }
function startJava() {
  if (javaEngine) return javaEngine;
  const engine = { worker: new Worker("java-motor.js", { type: "module" }), waiting: new Map(), next: 0 };
  engine.stop = reason => {
    engine.worker.terminate();
    if (javaEngine === engine) javaEngine = null;
    for (const { reject } of engine.waiting.values()) reject(new Error(reason));
    engine.waiting.clear();
  };
  engine.ready = new Promise((resolve, reject) => {
    const broken = () => { reject(new Error("no-tools")); engine.stop("no-tools"); };
    engine.worker.onerror = e => { e.preventDefault(); broken(); };
    engine.worker.onmessage = ({ data }) => {
      if (data.ready) resolve();
      else if (data.broken) broken();
      else { const wait = engine.waiting.get(data.id); engine.waiting.delete(data.id); if (wait) wait.resolve(data); }
    };
  });
  engine.ready.catch(() => { /* lo avisa compileJava */ });
  return javaEngine = engine;
}
const javaBuilt = new Map(); // los últimos programas, para no compilar dos veces lo mismo
async function compileJava(code, tests) {
  const key = JSON.stringify([code, tests]);
  if (javaBuilt.has(key)) return javaBuilt.get(key);
  const program = javaProgram(code), files = Object.fromEntries(Object.entries(program.files).map(([name, text]) => [name, javaDetours(text)]));
  files["Arranque.java"] = javaStarter(tests ? program.owner : program.main, tests);
  const engine = startJava();
  await engine.ready;
  const id = ++engine.next;
  let timer;
  const answer = await new Promise((resolve, reject) => {
    engine.waiting.set(id, { resolve, reject });
    timer = setTimeout(() => engine.stop("timeout"), JAVA_COMPILE_MS);
    engine.worker.postMessage({ id, files, main: "Arranque" });
  }).finally(() => clearTimeout(timer));
  const built = { ...answer, program };
  if (built.js && javaBuilt.size > 5) javaBuilt.delete(javaBuilt.keys().next().value);
  if (built.js) javaBuilt.set(key, built);
  return built;
}

// ===== Errores en español =====
const JAVA_KINDS = { String: "un texto", int: "un int", double: "un double", boolean: "un boolean", char: "un char", long: "un long" };
const JAVA_ERRORS = [
  [/^'(.+)' expected$/, "Falta $1"],
  [/^(.+) expected$/, "Se esperaba $1"],
  [/^cannot find symbol\n\s*symbol:\s*variable (\S+)[^]*$/, "No existe ninguna variable llamada $1: revisa el nombre, o declárala antes"],
  [/^cannot find symbol\n\s*symbol:\s*method (\S+)\([^]*?location: (?:variable \S+ of type|class|interface) ([^\n]+)[^]*$/, "$2 no tiene un método $1 con esos datos"],
  [/^cannot find symbol\n\s*symbol:\s*method (\S+)\([^]*$/, "No existe un método $1 con esos datos"],
  [/^cannot find symbol\n\s*symbol:\s*class (\S+)[^]*$/, "No existe la clase $1: revisa el nombre o si falta un import"],
  [/^cannot find symbol[^]*?symbol:\s*(.+)[^]*$/, "No existe $1"],
  [/^incompatible types: possible lossy conversion from (\S+) to (\S+)$/, "Un $1 no entra en un $2 sin perder datos: usa ($2) si es lo que quieres"],
  [/^incompatible types: missing return statement[^]*$/, "Falta un return: no todos los caminos devuelven algo"],
  [/^incompatible types: unexpected return value$/, "Este método es void: no puede devolver nada"],
  [/^incompatible types: bad return type in (?:lambda expression|method reference)\n\s*([^]*)$/, "La lambda devuelve otro tipo: $1"],
  [/^incompatible types: (.+) cannot be converted to (.+)$/, "Se esperaba $2 y hay $1"],
  [/^incompatible types: ([^]*)$/, "Los tipos no coinciden: $1"],
  [/^missing return statement$/, "Falta un return: no todos los caminos devuelven algo"],
  [/^missing return value$/, "Falta lo que devuelve el return"],
  [/^variable (\S+) might not have been initialized$/, "$1 puede no tener ningún valor todavía"],
  [/^variable (\S+) is already defined in [^]*$/, "Ya hay una variable llamada $1"],
  [/^variable (\S+) not initialized in the default constructor$/, "$1 es final y nadie le da un valor: hazlo en el constructor"],
  [/^cannot assign a value to final variable (\S+)$/, "$1 es final: no se puede cambiar"],
  [/^variable (\S+) might already have been assigned$/, "$1 es final y ya tiene un valor"],
  [/^unreported exception (\S+); must be caught or declared to be thrown$/, "Esto puede lanzar $1: atrápala con try y catch, o decláralo con throws"],
  [/^exception (\S+) is never thrown in body of corresponding try statement$/, "Nada de ese try puede lanzar $1"],
  [/^exception (\S+) has already been caught$/, "$1 ya la atrapa un catch anterior: pon primero el más específico"],
  [/^(\S+) is abstract; cannot be instantiated$/, "$1 es abstracta: no se puede crear con new"],
  [/^(\S+) is not abstract and does not override abstract method (.+) in (\S+)$/, "A $1 le falta el método $2, que pide $3"],
  [/^method does not override or implement a method from a supertype$/, "Dice @Override, pero no hay ningún método igual en la clase de arriba"],
  [/^(\S+) in (\S+) cannot override (\S+) in (\S+)\n\s*overridden method is final$/, "$3 es final en $4: no se puede cambiar"],
  [/^(\S+) in (\S+) cannot (?:override|implement) (\S+) in (\S+)\n\s*attempting to assign weaker access privileges; was (\S+)$/, "$1 tiene que ser $5, como en $4"],
  [/^cannot inherit from final (\S+)$/, "$1 es final: no se puede extender"],
  [/^non-static (method|variable) (.+) cannot be referenced from a static context$/, "$2 es de cada objeto: desde algo static hace falta un objeto"],
  [/^(\S+) has private access in (\S+)$/, "$1 es private en $2: solo se usa desde adentro"],
  [/^(?:method|constructor) (\S+) in (?:class|record|enum|interface) (\S+) cannot be applied to given types;\n\s*required: *(.+)\n\s*found: *(.+)\n[^]*$/, "$1 necesita ($3) y le diste ($4)"],
  [/^no suitable (?:method|constructor) found for (\S+?)\(([^]*?)\)\n[^]*$/, "Ninguna versión de $1 acepta ($2)"],
  [/^bad operand types for binary operator '(.+)'\n\s*first type: *(.+)\n\s*second type: *(.+)$/, "El operador $1 no funciona entre $2 y $3"],
  [/^bad operand type (\S+) for unary operator '(.+)'$/, "El operador $2 no funciona con $1"],
  [/^incomparable types: (.+) and (.+)$/, "No se puede comparar $1 con $2"],
  [/^(\S+) cannot be dereferenced$/, "Un $1 no es un objeto: no tiene métodos"],
  [/^array required, but (.+) found$/, "Los corchetes son para arrays, y esto es $1"],
  [/^reached end of file while parsing$/, "Falta cerrar una llave }"],
  [/^illegal start of (?:expression|type)$/, "Hay algo mal escrito justo aquí: puede faltar cerrar algo antes"],
  [/^not a statement$/, "Esto solo no hace nada: ¿falta asignarlo o llamar a un método?"],
  [/^unclosed string literal$/, "Falta cerrar las comillas"],
  [/^unclosed character literal$/, "Las comillas simples son para una sola letra: usa dobles para un texto"],
  [/^empty character literal$/, "Un char no puede estar vacío"],
  [/^unreachable statement$/, "Nunca se llega a esta línea"],
  [/^'else' without 'if'$/, "Este else no tiene su if: revisa las llaves"],
  [/^'catch' without 'try'$/, "Este catch no tiene su try"],
  [/^'try' without 'catch', 'finally' or resource declarations$/, "Este try no tiene catch ni finally"],
  [/^invalid method declaration; return type required$/, "Falta decir qué devuelve el método, o void"],
  [/^local variables referenced from (?:a lambda expression|an inner class) must be final or effectively final$/, "Una lambda solo puede usar variables que no cambian después"],
  [/^the switch (?:expression|statement) does not cover all possible input values$/, "Al switch le faltan casos: agrega los que faltan o default"],
  [/^this case label is dominated by a preceding case label$/, "Nunca se llega a este case: uno anterior ya lo atrapa"],
  [/^duplicate class: (\S+)$/, "Hay dos clases llamadas $1"],
  [/^duplicate case label$/, "Ese case está repetido"],
  [/^call to super must be first statement in constructor$/, "super(...) tiene que ser la primera línea del constructor"],
  [/^constructor (\S+) in class (\S+) cannot be applied[^]*$/, "El constructor de $2 necesita otros datos"],
  [/^class (\S+) is public, should be declared in a file named (\S+)$/, "$1 es pública y va en su propio archivo, $2: aquí quítale public"],
  [/^class is not allowed to extend sealed class: (\S+)[^]*$/, "$1 es sealed: solo la extienden las que nombra en permits"],
  [/^unexpected type\n\s*required: reference\n\s*found: *(\S+)$/, "Entre < > va una clase, no un tipo primitivo: usa Integer, Double o Boolean en lugar de $1"],
  [/^self-reference in initializer$/, "La variable se usa a sí misma antes de tener valor"],
  [/^generic array creation$/, "No se puede crear un array de un tipo genérico: usa una lista"],
  [/^package (\S+) does not exist$/, "No existe el paquete $1 en esta práctica"]
];
function explainJavaError(message) {
  message = message.replace(/\bjava\.(?:lang|util(?:\.function|\.stream|\.concurrent)?|io)\.(?=[A-Z])/g, "");
  const found = JAVA_ERRORS.find(([pattern]) => pattern.test(message));
  return found ? message.replace(found[0], found[1]) + ". (" + message.split("\n")[0] + ")" : message;
}
// Los errores de compilación, con la línea del código que se ve.
function javaProblems({ errors, crash, program }) {
  if (crash) return ["El compilador de la app no pudo con este código, aunque quizá sea válido. Prueba a escribirlo de otra forma o cópialo para Termux."];
  const own = errors.filter(e => e.file !== "Arranque.java"), list = own.length ? own : errors, seen = new Set();
  return list.flatMap(({ file, line, message }) => {
    const at = file === "Arranque.java" ? 0 : program.lines ? program.lines[line - 1] : line, key = at + message;
    if (seen.has(key)) return [];
    seen.add(key);
    return [(at ? "Línea " + at + ": " : own.length ? "" : "Lo que usan los tests: ") + explainJavaError(message)];
  }).slice(0, 5);
}
const JAVA_FAILS = [
  [/NullPointerException/, "Usaste algo que vale null: no apunta a ningún objeto."],
  [/ArrayIndexOutOfBounds|^java\.lang\.IndexOutOfBounds/, "Esa posición no existe: van de 0 al tamaño menos 1."],
  [/StringIndexOutOfBounds/, "Esa posición no existe en el texto."],
  [/ArithmeticException/, "Entre enteros no se puede dividir por cero."],
  [/ClassCastException/, "El objeto no es de la clase que dice el cast."],
  [/NumberFormatException/, "Ese texto no se puede convertir en un número."],
  [/ConcurrentModificationException/, "Cambiaste la colección mientras la recorrías."],
  [/StackOverflowError/, "Un método se llama a sí mismo sin terminar: falta el caso en que se detiene."],
  [/InputMismatchException/, "Lo que se leyó no es del tipo esperado."],
  [/NoSuchElementException/, "No queda ningún elemento que dar."],
  [/UnsupportedOperationException/, "Esa colección no se puede modificar: List.of y toList() dan listas fijas."],
  [/NoSuchFileException|FileNotFoundException/, "Ese archivo no existe."]
];
const javaFailNote = error => (JAVA_FAILS.find(([pattern]) => pattern.test(error)) || [])[1] || "";

// La línea de Java de un error, con el mapa que da el compilador. offset: líneas agregadas antes.
function javaLine(stack, map, program, offset) {
  if (!stack || !map) return 0;
  const { mappings, sources } = JSON.parse(map), CODES = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", rows = [];
  let source = 0, line = 0, column = 0;
  for (const row of mappings.split(";")) {
    const here = [];
    let from = 0;
    for (const part of row ? row.split(",") : []) {
      const values = [];
      let value = 0, shift = 0;
      for (const c of part) {
        const n = CODES.indexOf(c);
        value |= (n & 31) << shift;
        if (n & 32) { shift += 5; continue; }
        values.push(value & 1 ? -(value >> 1) : value >> 1);
        value = shift = 0;
      }
      from += values[0];
      if (values.length > 1) { source += values[1]; line += values[2]; column += values[3]; here.push([from, source, line + 1]); }
    }
    rows.push(here);
  }
  for (const [, row, col] of stack.matchAll(/:(\d+):(\d+)\)?(?:\n|$)/g)) {
    const r = Number(row) - 1 - offset;
    const spot = [...(rows[r] || [])].reverse().find(([from]) => from <= Number(col) - 1);
    let hit = spot;
    for (let k = r; !hit && k >= 0 && k > r - 40; k--) hit = (rows[k] || []).at(-1);
    if (!hit || !Object.hasOwn(program.files, sources[hit[1]].split("/").pop())) continue;
    const at = program.lines ? program.lines[hit[2] - 1] : hit[2];
    if (at) return at;
  }
  return 0;
}

// ===== Ejecutar =====
// { lines: [{ level, text }], error, status }. onLine recibe cada línea en cuanto sale.
function startJavaProgram({ js, map, program }, stdin = "", onLine = () => {}) {
  return new Promise(resolve => {
    const out = { status: "done", lines: [], error: "" }, url = URL.createObjectURL(new Blob([javaScriptFor(js, stdin)], { type: "text/javascript" }));
    let worker;
    const finish = status => {
      clearTimeout(timer);
      if (worker) worker.terminate();
      URL.revokeObjectURL(url);
      out.status = status;
      resolve(out);
    };
    const timer = setTimeout(() => finish("timeout"), JAVA_TIMEOUT_MS);
    stopSnippet = () => finish("cancelled");
    const add = (level, text) => { const line = { level, text }; out.lines.push(line); onLine(line); };
    try { worker = new Worker(url); } catch (e) { finish("no-worker"); return; }
    worker.onerror = e => { e.preventDefault(); out.error = "El programa se detuvo: " + e.message; finish("done"); };
    worker.onmessage = ({ data }) => {
      if (data.out !== undefined) data.out.replace(/\n$/, "").split("\n").forEach(text => add("log", text));
      else if (data.err !== undefined) add("error", data.err);
      else if (data.many) add("info", "… hay más líneas que no se muestran");
      else if (data.error !== undefined) {
        const at = javaLine(data.stack, map, program, javaBefore(stdin).split("\n").length - 1), note = javaFailNote(data.error);
        out.error = "Exception in thread \"main\" " + data.error + (at ? ", en la línea " + at : "") + (note ? "\n" + note : "");
      } else if (data.done) { if (data.problem && !out.error) out.error = data.problem; finish("done"); }
    };
  });
}
// El resultado con el mismo formato que los demás ejemplos: { logs, error }.
async function runJavaSnippet(code, onLog, stdin = "", tests) {
  let built;
  try { built = await compileJava(code, tests); } catch (error) {
    return error.message === "timeout" ? { logs: [], error: "La compilación tardó demasiado y la detuve." } : NO_TOOLS;
  }
  if (!built.js) return { logs: [], error: javaProblems(built).join("\n"), compile: true };
  if (!built.program.main && !tests) return { logs: [], error: "", notes: [], nothing: true };
  const out = await startJavaProgram(built, stdin, onLog);
  const logs = out.lines;
  if (out.status === "timeout") return { logs, error: "Se detuvo a los " + JAVA_TIMEOUT_MS / 1000 + " segundos: puede ser un bucle que no termina o un hilo esperando." };
  return { logs, error: out.error };
}

// ===== Ejercicios =====
// Cada test son instrucciones de Java que imprimen; expected es lo que tiene que salir.
async function executeJava(code, ex) {
  const out = { status: "done", rows: [], logs: [], mutated: false, message: "", stuckTest: -1 };
  let built;
  try { built = await compileJava(code, ex.tests.map(t => t.run)); } catch (error) {
    return error.message === "timeout" ? { ...out, status: "timeout", stuckTest: 0 } : { ...out, status: "no-tools" };
  }
  if (!built.js) return { ...out, status: "load-error", message: javaProblems(built).join("\n") };
  const result = await startJavaProgram(built, ex.stdin || "");
  let current = -1;
  const texts = [], fails = [];
  for (const { level, text } of result.lines) {
    if (text[0] === "\u0001") { current = Number(text.slice(1)); texts[current] = []; }
    else if (text[0] === "\u0002") fails[current] = text.slice(1);
    else if (level === "log" && current >= 0) texts[current].push(text);
  }
  if (result.status === "timeout") Object.assign(out, { status: "timeout", stuckTest: current });
  ex.tests.forEach((test, i) => {
    if (!texts[i] || (out.status === "timeout" && i === current)) return;
    const actual = texts[i].join("\n");
    out.rows[i] = fails[i] !== undefined ? { ok: false, error: fails[i] + (javaFailNote(fails[i]) ? ". " + javaFailNote(fails[i]) : "") } : { ok: actual === String(test.expected), actual: actual || "nada" };
  });
  return out;
}
