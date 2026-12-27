// Reglas que puede llevar un ejercicio nuevo. La IA elige de esta lista: no
// escribe expresiones regulares. menciona: lo que el enunciado tiene que decir.
const metodo = nombres => "\\.\\s*(" + nombres + ")\\s*\\(";
const PROHIBIR = {
  "Math.max": "Math\\s*\\.\\s*max\\b", "Math.min": "Math\\s*\\.\\s*min\\b",
  indexOf: metodo("indexOf|lastIndexOf|findIndex|findLastIndex"), includes: metodo("includes|indexOf|some"),
  sort: metodo("sort|toSorted"), reverse: metodo("reverse|toReversed"), flat: metodo("flat|flatMap"),
  map: metodo("map"), filter: metodo("filter"), reduce: metodo("reduce|reduceRight"), split: metodo("split"),
  repeat: metodo("repeat"), Set: "\\bnew\\s+Set\\b"
};
export const NOMBRES = ["no-mutate", "loop", ...Object.keys(PROHIBIR).map(n => "forbid:" + n)];

export function armarRegla(nombre) {
  if (nombre === "no-mutate") return { regla: { type: "no-mutate", message: "No modifiques los datos recibidos." }, menciona: /original|modifi|cambi/i };
  if (nombre === "loop") return { regla: { type: "loop", message: "Resuélvelo con un bucle (for, while o forEach)." }, menciona: /bucle/i };
  const que = nombre.replace(/^forbid:/, "");
  if (!Object.hasOwn(PROHIBIR, que)) return null;
  return { regla: { type: "forbid", pattern: PROHIBIR[que], message: "No uses " + que + "." }, menciona: new RegExp("\\b" + que.replace(".", "\\.") + "\\b") };
}
