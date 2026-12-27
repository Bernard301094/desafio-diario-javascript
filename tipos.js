"use strict";
/* Comprobación de tipos para los ejercicios de TypeScript. El compilador
   (vendor/, 1 MB comprimido) se descarga solo al abrir uno de ellos. */

let typescriptReady = null;
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error("No se pudo cargar " + src));
    };
    document.head.appendChild(script);
  });
}
function loadTypeScript() {
  if (!typescriptReady) {
    typescriptReady = loadScript("vendor/ts-lib.js")
      .then(() => loadScript("vendor/typescript.js"))
      .then(() => ts.setLocalizedDiagnosticMessages(TS_MESSAGES));
    typescriptReady.catch(() => { typescriptReady = null; }); // permite reintentar
  }
  return typescriptReady;
}

const TS_HELPERS = "type Igual<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;\n";
let libFile = null, lastProgram;

function typeDiagnostics(text) {
  const options = {
    strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
    noEmit: true, types: [], skipLibCheck: true, skipDefaultLibCheck: true
  };
  if (!libFile) libFile = ts.createSourceFile("lib.d.ts", TS_LIB, options.target);
  const file = ts.createSourceFile("solucion.ts", text, options.target, true);
  const host = {
    getSourceFile: name => (name === "solucion.ts" ? file : name === "lib.d.ts" ? libFile : undefined),
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile() {},
    getCurrentDirectory: () => "",
    getCanonicalFileName: name => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: name => name === "solucion.ts" || name === "lib.d.ts",
    readFile: () => undefined
  };
  // Reutilizar el programa anterior evita volver a procesar los tipos base.
  lastProgram = ts.createProgram(["solucion.ts"], options, host, lastProgram);
  return [...lastProgram.getSyntacticDiagnostics(file), ...lastProgram.getSemanticDiagnostics(file)]
    .filter(d => d.category === ts.DiagnosticCategory.Error);
}
function describeDiagnostic(d, code) {
  const line = code.slice(0, d.start).split("\n").length;
  return "Línea " + line + ": " + ts.flattenDiagnosticMessageText(d.messageText, "\n") + " (TS" + d.code + ")";
}

/* Devuelve { syntax, errors, checks, js }:
   - syntax: errores de sintaxis (si hay, no se comprueba nada más)
   - errors: errores de tipos en el código de la persona
   - checks: resultado de cada prueba de tipos del ejercicio (typeTests)
   - js: el código convertido a JavaScript, para ejecutar los tests */
function compileTypeScript(code, ex) {
  const output = ts.transpileModule(code, {
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }
  });
  const syntax = output.diagnostics.map(d => describeDiagnostic(d, code));
  if (syntax.length) return { syntax, errors: [], checks: [], js: "" };

  // Las pruebas de tipos se agregan debajo del código, cada una en su bloque.
  let text = code + "\n" + TS_HELPERS;
  const ranges = (ex.typeTests || []).map(test => {
    const start = text.length;
    text += "{\n" + test.code + "\n}\n";
    return { test, start, end: text.length };
  });
  const found = typeDiagnostics(text + "export {};\n");
  return {
    syntax,
    errors: found.filter(d => d.start <= code.length).map(d => describeDiagnostic(d, code)),
    checks: ranges.map(({ test, start, end }) => {
      const hasError = found.some(d => d.start >= start && d.start < end);
      return { text: test.text, ok: hasError === !!test.error };
    }),
    // Los tests llaman a la función directamente: no hace falta exportarla.
    js: output.outputText.replace(/^export \{\};?$/gm, "").replace(/^export (default )?(?=(async |abstract )?(function|class|const|let|var|enum)\b)/gm, "")
  };
}
