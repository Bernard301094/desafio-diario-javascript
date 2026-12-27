"use strict";
/* Comprobación de tipos para los ejercicios de TypeScript y de React con tipos. El compilador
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
const REACT_FILE = "react/index.d.ts";
const libFiles = {}; // archivos de tipos ya procesados
const lastPrograms = {};

function typeDiagnostics(text, withReact) {
  const main = withReact ? "solucion.tsx" : "solucion.ts";
  const options = {
    strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
    noEmit: true, types: [], skipLibCheck: true, skipDefaultLibCheck: true,
    jsx: ts.JsxEmit.React, allowUmdGlobalAccess: true
  };
  const sources = { "lib.d.ts": () => TS_LIB, "react-global.d.ts": () => REACT_TYPES.global, [REACT_FILE]: () => REACT_TYPES.index,
    // El tipo de los estilos en línea se simplifica: el original pesa 1 MB.
    "csstype.d.ts": () => "export interface Properties<A = {}, B = {}> { [propiedad: string]: string | number | undefined }" };
  const file = ts.createSourceFile(main, text, options.target, true);
  const host = {
    getSourceFile: name => {
      if (name === main) return file;
      if (!libFiles[name] && sources[name]) libFiles[name] = ts.createSourceFile(name, sources[name](), options.target);
      return libFiles[name];
    },
    resolveModuleNames: names => names.map(name => {
      const resolvedFileName = withReact && { react: REACT_FILE, csstype: "csstype.d.ts" }[name];
      return resolvedFileName ? { resolvedFileName, extension: ".d.ts" } : undefined;
    }),
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile() {},
    getCurrentDirectory: () => "",
    getCanonicalFileName: name => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: name => name === main || name in sources,
    readFile: () => undefined
  };
  // Reutilizar el programa anterior evita volver a procesar los tipos base.
  const roots = withReact ? [main, "react-global.d.ts", REACT_FILE] : [main];
  const program = lastPrograms[main] = ts.createProgram(roots, options, host, lastPrograms[main]);
  return [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file)]
    .filter(d => d.category === ts.DiagnosticCategory.Error);
}
function describeDiagnostic(d, code) {
  const line = code.slice(0, d.start).split("\n").length;
  return "Línea " + line + ": " + ts.flattenDiagnosticMessageText(d.messageText, "\n") + " (TS" + d.code + ")";
}

/* Devuelve { syntax, errors, checks }:
   - syntax: errores de sintaxis (si hay, no se comprueba nada más)
   - errors: errores de tipos en el código de la persona
   - checks: resultado de cada prueba de tipos del ejercicio (typeTests) */
function checkTypes(code, ex) {
  const withReact = ex.lang === "tsx";
  const syntax = ts.transpileModule(code, {
    fileName: withReact ? "solucion.tsx" : "solucion.ts",
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React }
  }).diagnostics.map(d => describeDiagnostic(d, code));
  if (syntax.length) return { syntax, errors: [], checks: [] };

  // Las pruebas de tipos se agregan debajo del código, cada una en su bloque.
  let text = code + "\n" + TS_HELPERS;
  const ranges = (ex.typeTests || []).map(test => {
    const start = text.length;
    text += "{\n" + test.code + "\n}\n";
    return { test, start, end: text.length };
  });
  const found = typeDiagnostics(text + "export {};\n", withReact);
  return {
    syntax,
    errors: found.filter(d => d.start <= code.length).map(d => describeDiagnostic(d, code)),
    checks: ranges.map(({ test, start, end }) => {
      const hasError = found.some(d => d.start >= start && d.start < end);
      return { text: test.text, ok: hasError === !!test.error };
    })
  };
}

// Convierte TypeScript en JavaScript, para ejecutar los tests. Ellos llaman a la
// función directamente: no hace falta exportarla.
function typesToJs(code) {
  return ts.transpileModule(code, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }
  }).outputText.replace(/^export \{\};?$/gm, "").replace(/^export (default )?(?=(async |abstract )?(function|class|const|let|var|enum)\b)/gm, "");
}
