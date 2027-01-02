/* Usa la API de IA (Groq / OpenRouter) UNA SOLA VEZ en lote para mejorar la redacción
   pedagógica de los temas de ruta.js y de cada paso en lecciones/*.md, SIN tocar ningún
   bloque de código, salida esperada ni pregunta.
   Uso:
     ETAPA=html node scripts/ia/enriquecer-ruta.mjs
     ETAPA=todas LIMITE=20 node scripts/ia/enriquecer-ruta.mjs
     TEMAS=variables,arrays node scripts/ia/enriquecer-ruta.mjs
     node scripts/ia/enriquecer-ruta.mjs --dry-run
   Después ejecuta "npm run lecciones" para regenerar y verificar lecciones.js. */
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";
import { raiz } from "./catalogo.mjs";
import { abrirCola, disponibles } from "./modelos.mjs";

if (existsSync(join(raiz, ".env"))) process.loadEnvFile(join(raiz, ".env"));

const DRY = process.argv.includes("--dry-run");
const ETAPA = (process.env.ETAPA || "").trim().toLowerCase();
const TEMAS = (process.env.TEMAS || "").split(",").map(s => s.trim()).filter(Boolean);
const LIMITE = Number(process.env.LIMITE) || 0;
const SOLO_PENDIENTES = process.env.SOLO_PENDIENTES !== "0";
const REPORTE = (process.env.REPORTE || "").trim();
const TIEMPO_MS = 35 * 60000;

const MARCA_LECCION = /^(?:## |```|> |! |@ |\?\?? |\+ |- |= )/;

// Divide lecciones/<id>.md en pasos conservando intacto todo lo que va desde el primer
// bloque de código o pregunta hasta el final de cada paso.
export function dividirLeccion(markdown) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const steps = [];
  let cur = null;
  for (const line of lines) {
    if (line.startsWith("## ")) {
      cur = { header: line, title: line.slice(3).trim(), proseLines: [], restLines: [], inRest: false };
      steps.push(cur);
      continue;
    }
    if (!cur) continue;
    if (!cur.inRest && MARCA_LECCION.test(line)) cur.inRest = true;
    if (cur.inRest) cur.restLines.push(line);
    else cur.proseLines.push(line);
  }
  return steps.map(step => {
    const paragraphs = [];
    let buf = [];
    for (const l of step.proseLines) {
      if (!l.trim()) { if (buf.length) { paragraphs.push(buf.join(" ")); buf = []; } }
      else buf.push(l.trim());
    }
    if (buf.length) paragraphs.push(buf.join(" "));
    const codeMatch = step.restLines.join("\n").match(/```[^\n]*\n([\s\S]*?)```/);
    return {
      header: step.header,
      title: step.title,
      paragraphs,
      code: codeMatch ? codeMatch[1].trim() : "",
      // Lo que imprime el ejemplo, ya comprobado: la IA lo explica, no lo adivina.
      output: step.restLines.slice(0, step.restLines.findIndex(l => /^\?\?? /.test(l))).filter(l => l.startsWith("> ")).map(l => l.slice(2)).join("\n").slice(0, 700),
      rest: step.restLines.join("\n").replace(/^\n+/, "")
    };
  });
}

export function reconstruirLeccion(steps, nuevosPasos) {
  return steps.map((step, i) => {
    const texto = nuevosPasos[i].join("\n\n");
    return step.header + "\n" + texto + "\n\n" + step.rest.replace(/\n+$/, "");
  }).join("\n\n") + "\n";
}

// Ya se considera enriquecida si en promedio cada paso tiene >= 300 caracteres de prosa.
export function estaEnriquecida(steps) {
  if (!steps.length) return true;
  const promedio = steps.reduce((s, p) => s + p.paragraphs.join(" ").length, 0) / steps.length;
  return promedio >= 300;
}

// La IA a veces manda `\n` y `\t` sin escapar: dentro de comillas invertidas son código, no saltos de verdad.
const limpiarParrafo = s => String(s || "")
  .replace(/`\r?\n`/g, "`\\n`")
  .replace(/`\t`/g, "`\\t`")
  .replace(/`[^`]*`/g, code => code.replace(/\n(?=['"])/g, "\\n")) // printf '%s\n'
  .replace(/```[\w-]*\n?([\s\S]*?)```/g, "$1")
  .replace(/\r?\n+/g, " ")
  .replace(/^(?:##+|[-*•>!?+=@])\s+/, "")
  .replace(/\s+/g, " ")
  .trim();

// Errores que ya aparecieron en textos escritos por la IA. Si hay uno, se le pide corregirlo.
const VOSEO = /(?<![\wáéíóúñ`])(?:vos|sos|ten[eé]s|quer[eé]s|podés|sabés|hacés|(?:Pens|Verific|Record|Us|Asegur|Revis|Prob|Imagin|Mir|Agreg|Cre|Guard|Busc)á|(?:Eleg|Escrib|Defin)í)(?![\wáéíóúñ`])/;
export function problemaDelTexto(texto) {
  const voseo = VOSEO.exec(texto);
  if (voseo) return "usa «" + voseo[0] + "» (voseo); escribe con tú";
  const evitar = /(?<![\wáéíóúñ`])(?:adentro|afuera|recién|acá)(?![\wáéíóúñ`])/i.exec(texto);
  if (evitar) return "no uses la palabra «" + evitar[0] + "»";
  if (/``|[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(texto)) return "hay código vacío o un signo perdido: revisa las comillas invertidas y las barras";
  for (const m of texto.matchAll(/`([^`]+)`[^.`]{0,25}(?:en lugar de|en vez de)[^.`]{0,12}`([^`]+)`/g)) {
    if (m[1].replace(/\s/g, "") === m[2].replace(/\s/g, "")) return "compara `" + m[1] + "` consigo mismo";
  }
  return "";
}

export function validarEnriquecimiento(raw, steps) {
  if (!raw || typeof raw !== "object") return { error: "JSON inválido" };
  const resumen = limpiarParrafo(raw.resumen);
  if (resumen.length < 110 || resumen.length > 560) return { error: "resumen fuera de rango (" + resumen.length + ")" };
  if (!Array.isArray(raw.pasos) || raw.pasos.length !== steps.length) return { error: "cantidad de pasos distinta (" + (Array.isArray(raw.pasos) ? raw.pasos.length : 0) + " vs " + steps.length + ")" };
  const pasos = [];
  for (let i = 0; i < steps.length; i++) {
    const item = raw.pasos[i];
    const lista = Array.isArray(item) ? item : typeof item === "string" ? item.split(/\n{2,}/) : [];
    const limpios = lista.map(limpiarParrafo).filter(Boolean).slice(0, 3);
    if (limpios.length < 2) return { error: "paso " + (i + 1) + " tiene menos de 2 párrafos" };
    if (limpios.some(p => MARCA_LECCION.test(p) || p.length < 35 || p.length > 520)) {
      return { error: "paso " + (i + 1) + " tiene un párrafo mal formado o fuera de rango" };
    }
    pasos.push(limpios);
  }
  // Más corto que esto seguiría contando como pendiente y se volvería a escribir cada día.
  if (!estaEnriquecida(pasos.map(paragraphs => ({ paragraphs })))) return { error: "explicaciones muy cortas: suma al menos 320 caracteres por paso" };
  for (const [i, parrafos] of [[resumen], ...pasos].entries()) {
    const problema = problemaDelTexto(parrafos.join("\n"));
    if (problema) return { error: (i ? "paso " + i : "resumen") + ": " + problema };
  }
  return { ok: true, resumen, pasos };
}

// Reemplaza únicamente el campo lesson de un tema concreto en ruta.js sin tocar el resto del archivo.
export function actualizarResumenEnRuta(rutaTexto, topicId, nuevoResumen) {
  const escapedId = topicId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patron = new RegExp(`(id:\\s*"${escapedId}"[\\s\\S]{0,220}?lesson:\\s*)"((?:[^"\\\\]|\\\\.)*)"`, "m");
  if (!patron.test(rutaTexto)) return null;
  const jsonText = JSON.stringify(nuevoResumen);
  return rutaTexto.replace(patron, (_, before) => before + jsonText);
}

const SISTEMA = `You are a senior programming teacher rewriting lesson explanations for a Spanish-speaking learning app ("Compila").
Write clear, warm, concrete neutral Spanish using "tú" (no emojis, no markdown headings, no bullet prefixes, no code blocks).
Inline code identifiers wrapped in single backticks like \`const\`, \`SELECT\`, \`<ul>\` are encouraged.

For the topic summary ("resumen"):
- Write 1 rich paragraph (200 to 380 characters) explaining: what the concept is in plain words, what real-world problem it solves, and what the student will be able to do after this lesson.

For EACH step in "pasos" (EXACT same count and order as input):
- Return an array of 2 to 3 crisp paragraphs (each 160 to 340 characters, at least 320 per step in total):
  1. Clear mental model / everyday analogy explaining WHY this exists (explain any technical word simply).
  2. Concrete walkthrough of the step's code example (reference the actual names/tags/clauses shown in that step's code so the student truly understands what happens).
  3. ONLY if you are certain it is true and it adds something new: a practical tip or a real beginner mistake, saying exactly what happens (which error, which value). If you are not certain, write only 2 paragraphs. Never invent a mistake, never say that something "fails" or "is ignored" without being sure, and never warn against something the step's own code does.
- "texto_actual", "codigo_ejemplo" and "salida_del_ejemplo" were verified by running them: keep EVERY fact of "texto_actual", never contradict them, and never state a result that is not in "salida_del_ejemplo".
- Do not mention functions, parameters or version numbers that are not in the input unless you are certain they exist.
- Neutral Spanish only: no "adentro/afuera", "recién", "chico", "acá" and no voseo.
- NEVER modify or invent code examples or quiz questions; only explain the code already given.
- In the JSON, write every backslash of the code twice: \`"\\\\1"\`, \`"\\\\n"\`.
- NEVER start any paragraph with #, >, !, @, ?, +, -, =, or backtick fences.

Answer ONLY with valid JSON:
{"resumen":"...","pasos":[["p1","p2","p3"], ...]}`;

export function leerJson(texto) {
  const limpio = String(texto || "").replace(/<think>[\s\S]*?(?:<\/think>|$)/g, "").trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  const desde = limpio.indexOf("{"), hasta = limpio.lastIndexOf("}");
  if (desde < 0 || hasta <= desde) return null;
  const json = limpio.slice(desde, hasta + 1);
  // «mi\ carta.txt» o «\1» sin escapar no son JSON: se escriben con dos barras y se vuelve a intentar.
  for (const texto of [json, json.replace(/\\(\\|["\/bfnrt]|u[0-9a-fA-F]{4})|\\/g, (todo, bien) => (bien ? todo : "\\\\"))]) try { return JSON.parse(texto); } catch { /* el siguiente */ }
  return null;
}

async function main() {
  const rutaPath = join(raiz, "ruta.js");
  let rutaTexto = readFileSync(rutaPath, "utf8");
  const ctx = {};
  vm.runInNewContext(rutaTexto + "\n;this.RUTA = RUTA;", ctx);

  let candidatos = [];
  for (const stage of ctx.RUTA) {
    if (ETAPA && ETAPA !== "todas" && stage.id !== ETAPA) continue;
    for (const topic of stage.topics) {
      if (TEMAS.length && !TEMAS.includes(topic.id)) continue;
      const mdPath = join(raiz, "lecciones", topic.id + ".md");
      if (!existsSync(mdPath)) continue;
      const md = readFileSync(mdPath, "utf8");
      const steps = dividirLeccion(md);
      if (SOLO_PENDIENTES && !TEMAS.length && estaEnriquecida(steps)) continue;
      candidatos.push({ stage, topic, mdPath, steps });
    }
  }
  const pendientes = candidatos.length;
  if (LIMITE > 0) candidatos = candidatos.slice(0, LIMITE);

  console.log("Temas a enriquecer: " + candidatos.length + (ETAPA ? " (etapa: " + ETAPA + ")" : ""));
  if (DRY) {
    for (const c of candidatos) console.log("  · " + c.stage.id + "/" + c.topic.id + " (" + c.steps.length + " pasos)");
    return;
  }
  if (!candidatos.length) {
    console.log("✓ No hay temas pendientes por enriquecer.");
    return;
  }

  const groq = await disponibles("groq"), openrouter = await disponibles("openrouter");
  const modelos = [...groq.slice(0, 4), ...openrouter.slice(0, 3)];
  if (!modelos.length) {
    console.error("✗ Ningún proveedor de IA disponible: revisa GROQ_API_KEY u OPENROUTER_API_KEY");
    process.exit(1);
  }
  console.log("Modelos: " + modelos.join(", "));
  const cola = abrirCola({ fin: Date.now() + TIEMPO_MS });
  const hechos = [], fallidos = [];

  for (const [idx, c] of candidatos.entries()) {
    const { stage, topic, mdPath, steps } = c;
    console.log(`[${idx + 1}/${candidatos.length}] ${stage.id}/${topic.id} — ${topic.title} (${steps.length} pasos)`);
    const payload = {
      etapa: stage.stage,
      tema: topic.title,
      lenguaje: topic.lang || "js",
      resumen_actual: topic.lesson,
      pasos: steps.map((s, i) => ({ numero: i + 1, titulo: s.title, texto_actual: s.paragraphs, codigo_ejemplo: s.code, ...(s.output && { salida_del_ejemplo: s.output }) }))
    };
    let mensajes = [
      { role: "system", content: SISTEMA },
      { role: "user", content: "Rewrite the topic summary and step explanations clearly in Spanish:\n" + JSON.stringify(payload) }
    ];
    let ok = null;
    for (let intento = 0; intento < 3; intento++) {
      const r = await cola.pedir(modelos, mensajes, { largo: Math.min(3600, 700 + steps.length * 460), temperatura: intento ? 0.25 : 0.45 });
      if (!r) break;
      const parsed = leerJson(r.texto);
      const val = validarEnriquecimiento(parsed, steps);
      if (val.ok) { ok = { ...val, modelo: r.modelo }; break; }
      console.log("  · Reintentando (" + val.error + ")");
      mensajes = [
        ...mensajes,
        { role: "assistant", content: r.texto.slice(0, 1500) },
        { role: "user", content: "Fix this problem and reply ONLY with valid JSON: " + val.error + ". Keep exact step count (" + steps.length + "), 2-3 clean paragraphs per step, no markdown fences or leading markers." }
      ];
    }
    if (!ok) {
      fallidos.push(topic.id);
      console.log("  ✗ No se pudo enriquecer " + topic.id);
      continue;
    }
    writeFileSync(mdPath, reconstruirLeccion(steps, ok.pasos));
    const nextRuta = actualizarResumenEnRuta(rutaTexto, topic.id, ok.resumen);
    if (nextRuta) {
      rutaTexto = nextRuta;
      writeFileSync(rutaPath, rutaTexto);
    }
    hechos.push({ id: topic.id, title: topic.title, stage: stage.stage, steps: steps.length, modelo: ok.modelo });
    console.log("  ✓ Listo (" + ok.modelo + ")");
  }

  // El flujo de GitHub lo lee para saber si tiene que seguir en otra vuelta.
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, "hechos=" + hechos.length + "\nfaltan=" + (pendientes - hechos.length) + "\n");
  console.log("\nResumen: " + hechos.length + " temas enriquecidos" + (fallidos.length ? ", " + fallidos.length + " sin cambios (" + fallidos.join(", ") + ")" : "") + ".");
  if (REPORTE) {
    const lines = [
      "# Enriquecimiento pedagógico de Ruta",
      "",
      `Se mejoraron **${hechos.length} temas** (resumen en \`ruta.js\` + explicaciones paso a paso en \`lecciones/*.md\`), manteniendo intactos todos los ejemplos ejecutables y preguntas.`,
      "",
      ...hechos.map(h => `- **${h.title}** (\`${h.id}\`, ${h.steps} pasos) — ${h.stage}`),
      ...(fallidos.length ? ["", "Sin cambios en esta corrida: " + fallidos.map(f => "`" + f + "`").join(", ")] : [])
    ];
    writeFileSync(REPORTE, lines.join("\n") + "\n");
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main();
