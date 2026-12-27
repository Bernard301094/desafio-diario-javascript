/* Agrega los aprobados a exercises-ia.js y escribe el texto del pull request. Lo
   que recibe se trata como datos: nunca se ejecuta aquí.
   Uso: node scripts/ia/proponer.mjs CARPETA */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { escribirIA, leerIA } from "./archivo.mjs";
import { MAXIMO } from "./planificar.mjs";

const carpeta = process.argv[2];
const lote = JSON.parse(readFileSync(join(carpeta, "resultado.json"), "utf8"));
const aprobados = lote.candidatos.filter(c => c.estado === "aprobado");

// Primero lo que hace falta; si sobra lugar, los demás quedan de reserva.
const faltan = { ...lote.necesarios };
const elegidos = aprobados.filter(c => faltan[c.ejercicio.difficulty]-- > 0);
for (const c of aprobados) if (elegidos.length < MAXIMO && !elegidos.includes(c)) elegidos.push(c);
const nivel = ["Fácil", "Media", "Difícil"];
elegidos.sort((a, b) => nivel.indexOf(a.ejercicio.difficulty) - nivel.indexOf(b.ejercicio.difficulty));

// Texto escrito por la IA: sin menciones, enlaces ni HTML que GitHub interprete.
const plano = t => String(t).replace(/[<>&]/g, s => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[s]).replace(/@/g, "@\u200b").replace(/([\\`*_{}[\]()#|~])/g, "\\$1").replace(/\n/g, " ");
const bloque = (t, lenguaje = "js") => "\n````" + lenguaje + "\n" + String(t).replace(/````/g, "'''") + "\n````\n";

const partes = elegidos.map(({ ejercicio: e, informe }, i) => `
<details><summary><b>${i + 1}. ${plano(e.title)}</b> · ${e.difficulty} · ${plano(e.topic)}</summary>

${plano(e.description)}
${bloque(e.example)}
**Pistas**

1. ${plano(e.hints[0])}
2. ${plano(e.hints[1])}
3. ${plano(e.hints[2])}

**Solución**
${bloque(e.solution)}
**Explicación:** ${plano(e.explanation)}

**Tests**
${bloque(e.tests.map(t => e.fn + "(" + t.args.map(a => JSON.stringify(a)).join(", ") + ") → " + JSON.stringify(t.expected)).join("\n"), "text")}
${e.errores.length ? "**Errores típicos**\n\n" + e.errores.map(x => "- Si da " + plano(x.obtenido.slice(0, 80)) + " en el test " + (x.test + 1) + ": " + plano(x.pregunta)).join("\n") + "\n" : ""}
**Controles:** resuelto a ciegas ${informe.ciegas} · los tests notan ${informe.mutantes} errores${informe.vivos.length ? " (no notan " + plano(informe.vivos.join(", ")) + ")" : ""}${informe.reglas ? " · regla " + plano(informe.reglas) : ""}

Para descartarlo, comenta: \`/quitar ${e.id}\`

</details>`);
const descartados = lote.candidatos.filter(c => !elegidos.includes(c));
const cuerpo = `${elegidos.length} ejercicios nuevos para el desafío diario. Entran en la rotación desde el **${lote.since}**; ningún día anterior cambia.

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
