/* Compila Java, en un hilo aparte (es un módulo). Recibe { id, files, main } y devuelve
   { id, js, map } o { id, errors: [{ file, line, message }] }. Lo usa java.js; el
   compilador lo prepara scripts/java.mjs. */
import { load } from "./vendor/java/runtime.js";

const get = async name => new Int8Array(await (await fetch(new URL("vendor/java/" + name, import.meta.url))).arrayBuffer());
let compiler, found = [];
async function start() {
  const [code, sdk, library] = await Promise.all(["compiler.wasm", "compile-classlib-teavm.bin", "runtime-classlib-teavm.bin"].map(get));
  compiler = (await load(code)).exports.createCompiler();
  compiler.setSdk(sdk);
  compiler.setTeaVMClasslib(library);
  compiler.onDiagnostic(({ severity, fileName, lineNumber, message }) => { if (severity === "error") found.push({ file: fileName, line: lineNumber, message }); });
}
const ready = start();
ready.then(() => postMessage({ ready: true }), error => postMessage({ broken: String(error) }));

self.onmessage = async ({ data: { id, files, main } }) => {
  await ready;
  found = [];
  try {
    compiler.clearSourceFiles();
    for (const [name, text] of Object.entries(files)) compiler.addSourceFile(name, text);
    if (!compiler.compile()) return postMessage({ id, errors: found });
    if (!compiler.generateJavaScript({ outputName: "a.js", mainClass: main, moduleType: "ES2015", optimizationLevel: "SIMPLE", sourceMap: true })) return postMessage({ id, errors: found });
    const read = name => new TextDecoder().decode(compiler.getJavaScriptOutputFile(name));
    postMessage({ id, js: read("a.js"), map: read("a.js.map") });
  } catch (error) { postMessage({ id, crash: String(error && error.message) }); }
};
