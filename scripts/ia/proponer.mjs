/* Agrega los aprobados a exercises-ia.js y escribe el texto del pull request. Lo
   que recibe se trata como datos: nunca se ejecuta aquí.
   Uso: node scripts/ia/proponer.mjs CARPETA */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { escribirIA, leerIA } from "./archivo.mjs";
import { lenguajeDe, LENGUAJES } from "./lenguajes.mjs";
import { MAXIMO } from "./planificar.mjs";

const carpeta = process.argv[2];
const lote = JSON.parse(readFileSync(join(carpeta, "resultado.json"), "utf8"));
const aprobados = lote.candidatos.filter(c => c.estado === "aprobado");

// Uno por cada concepto que hacía falta; si sobra lugar, también los demás.
const elegidos = aprobados.filter((c, i) => aprobados.findIndex(o => o.plan.puesto === c.plan.puesto) === i).slice(0, MAXIMO);
for (const c of aprobados) if (elegidos.length < MAXIMO && !elegidos.includes(c)) elegidos.push(c);
const nivel = ["Fácil", "Media", "Difícil"];
const orden = Object.keys(LENGUAJES);
elegidos.sort((a, b) => orden.indexOf(lenguajeDe(a.ejercicio)) - orden.indexOf(lenguajeDe(b.ejercicio)) || nivel.indexOf(a.ejercicio.difficulty) - nivel.indexOf(b.ejercicio.difficulty));
const nombre = e => LENGUAJES[lenguajeDe(e)].nombre;

// Texto escrito por la IA: sin menciones, enlaces ni HTML que GitHub interprete.
const plano = t => String(t).replace(/[<>&]/g, s => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[s]).replace(/@/g, "@\u200b").replace(/([\\`*_{}[\]()#|~])/g, "\\$1").replace(/\n/g, " ");
const bloque = (t, lenguaje = "js") => "\n````" + lenguaje + "\n" + String(t).replace(/````/g, "'''") + "\n````\n";

// Qué comprueba cada test, según el lenguaje.
const filas = ({ rows, columns }) => [columns.join(" | "), ...rows.map(f => f.map(v => (v === null ? "NULL" : v)).join(" | "))].join("\n");
const tests = e => (e.lang === "sql" ? e.tests.map(t => t.text + (t.extra ? "\n(antes: " + t.extra + ")" : "") + (t.check ? "\n(se mira con: " + t.check + ")" : "") + "\n" + filas({ rows: t.expected, columns: e.columns })).join("\n\n")
  : e.lang === "java" ? e.tests.map(t => t.text + "\n" + t.run + "\n→ " + t.expected).join("\n\n")
    : e.lang === "html" || e.lang === "css" ? e.tests.map(t => t.text + "\n" + t.run + "\n→ " + JSON.stringify(t.expected)).join("\n\n")
      : e.tests.map(t => e.fn + "(" + t.args.map(a => JSON.stringify(a)).join(", ") + ") → " + JSON.stringify(t.expected)).concat((e.typeTests || []).map(t => t.text + (t.error ? " (no tiene que compilar): " : ": ") + t.code)).join("\n"));
const partes = elegidos.map(({ ejercicio: e, informe, plan }, i) => `
<details><summary><b>${i + 1}. ${plano(e.title)}</b> · ${nombre(e)} · ${e.difficulty} · ${plano(e.topic)}</summary>

Practica: ${plano(plan.practica)}

${plano(e.description)}
${e.example ? bloque(e.example, LENGUAJES[lenguajeDe(e)].bloque) : ""}${e.html ? "**La página**\n" + bloque(e.html, "html") : ""}${e.lang ? "**Código inicial**\n" + bloque(e.starter, LENGUAJES[e.lang].bloque) : ""}
**Pistas**

1. ${plano(e.hints[0])}
2. ${plano(e.hints[1])}
3. ${plano(e.hints[2])}

**Solución**
${bloque(e.solution, LENGUAJES[lenguajeDe(e)].bloque)}
**Explicación:** ${plano(e.explanation)}

**Tests**
${bloque(tests(e), "text")}
${e.errores && e.errores.length ? "**Errores típicos**\n\n" + e.errores.map(x => "- Si da " + plano(x.obtenido.slice(0, 80)) + " en el test " + (x.test + 1) + ": " + plano(x.pregunta)).join("\n") + "\n" : ""}
**Controles:** resuelto a ciegas ${informe.ciegas} · los tests notan ${informe.mutantes} errores${informe.vivos.length ? " (no notan " + plano(informe.vivos.join(", ")) + ")" : ""}${informe.reglas ? " · regla " + plano(informe.reglas) : ""}

Para descartarlo, comenta: \`/quitar ${e.id}\`

</details>`);
const descartados = lote.candidatos.filter(c => !elegidos.includes(c));
const cuerpo = `${elegidos.length} ejercicios nuevos, de los conceptos que menos tienen. «Hoy» los usa desde el **${lote.since}** para repasar sin repetir; ningún día anterior cambia.

Antes de aprobar, lee cada uno: ¿se entiende el enunciado?, ¿la dificultad es la que dice?, ¿las pistas ayudan sin resolver?

- Si está bien, toca **Merge pull request**.
- Si alguno no te convence, comenta \`/quitar\` y su nombre, como se indica en cada uno.
- Si no quieres ninguno, toca **Close pull request**.
${partes.join("\n")}

<details><summary>Descartados: ${descartados.length} de ${lote.candidatos.length}</summary>

${descartados.map(c => "- " + plano(c.ejercicio ? c.ejercicio.title : c.plan.practica) + ": " + plano((c.fallos[0] || "no hacía falta esta semana").slice(0, 200))).join("\n") || "Ninguno."}

</details>
`;

if (elegidos.length) escribirIA([...leerIA(), ...elegidos.map(c => c.ejercicio)]);
writeFileSync(join(carpeta, "pr.md"), cuerpo.slice(0, 60000));
writeFileSync(join(carpeta, "elegidos.txt"), elegidos.map(c => c.ejercicio.id).join("\n"));
console.log(elegidos.length ? "✓ " + elegidos.length + " ejercicios propuestos: " + elegidos.map(c => c.ejercicio.id).join(", ") : "• Ningún candidato pasó los controles esta semana.");
