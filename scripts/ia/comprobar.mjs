/* Comprueba los candidatos ejecutándolos con el motor de la app. Aquí corre código
   que nadie revisó: este paso no debe tener claves ni permisos de escritura.
   Uso: node scripts/ia/comprobar.mjs CARPETA [--final]
   Lee candidatos.json y escribe resultado.json. Cada candidato queda "aprobado",
   "corregible" (se le explica el fallo a la IA), "sin-crear" (ningún modelo respondió), "falta-ciega" (necesita otra
   resolución) o "descartado". Con --final ya no hay segunda oportunidad. */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { revisar } from "../../funciones/tutor/filtro.mjs";
import { leerApp } from "./catalogo.mjs";
import { abrirMotor } from "./motor.mjs";
import { familia } from "./modelos.mjs";
import { cambiosDe } from "./cambios.mjs";
import { lenguajeDe, LENGUAJES } from "./lenguajes.mjs";
import { revisarTexto } from "./revisar.mjs";

const carpeta = process.argv[2], final = process.argv.includes("--final");
const lote = JSON.parse(readFileSync(join(carpeta, "candidatos.json"), "utf8"));
const { ejercicios, variantes } = leerApp();
const motor = await abrirMotor();

// ===== Repetidos =====
function trigramas(texto) {
  const limpio = texto.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "");
  return new Set(Array.from({ length: Math.max(0, limpio.length - 2) }, (_, i) => limpio.slice(i, i + 3)));
}
function parecido(a, b) {
  let comunes = 0;
  for (const t of a) if (b.has(t)) comunes++;
  return comunes / (a.size + b.size - comunes || 1);
}
const textoDe = e => trigramas(e.title + " " + e.description);
const catalogo = [...ejercicios, ...variantes].map(e => ({ id: e.id, texto: textoDe(e) }));

// ===== Lo esperado, en los lenguajes en que no lo escribe la IA =====
// Sale de ejecutar la solución. Que la solución haga lo que dice el enunciado lo deciden
// después quienes lo resuelven a ciegas. Devuelve lo que está mal.
async function calcular(e) {
  const probar = async (extra = {}, code = e.solution) => {
    await motor.agregar({ ...e, id: e.id + "-prueba", ...extra });
    return motor.ejecutar(e.id + "-prueba", code);
  };
  const r = await probar();
  if (r.estado !== "done") return ["the solution does not run: " + r.estado + " " + r.mensaje];
  if (e.lang === "sql") {
    for (const [i, t] of e.tests.entries()) {
      const tabla = r.tablas[i];
      if (!tabla) return ["case " + (i + 1) + " gives no table: " + r.dio[i]];
      if (!tabla.rows.length && !i) return ["with the original data the result is empty"];
      if (tabla.rows.length > 12 || tabla.columns.length > 5) return ["the result has " + tabla.rows.length + " rows and " + tabla.columns.length + " columns: at most 12 and 5"];
      if (tabla.rows.flat().some(v => typeof v === "number" && Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-6)) return ["the result has long decimals: use ROUND and say it in descripcion"];
      t.expected = tabla.rows;
    }
    e.columns = r.tablas[0].columns;
    if (e.columns.some(c => !/^\w+$/.test(c))) return ["every calculated column needs an alias, given in descripcion: " + e.columns.join(", ")];
    const distintos = new Set(e.tests.map(t => JSON.stringify(t.expected))).size;
    if (distintos < e.tests.length) return ["the data of a case does not change the result: each case must give something different"];
    if (e.ordered) {
      if (!/\bORDER\s+BY\b/i.test(e.solution)) return ["ordenado is true but the solution has no ORDER BY"];
      // Con empates, el orden depende de la suerte. El azar va dentro de ORDER BY: después de
      // LIMIT sería otra cosa.
      const consulta = e.solution.trim().replace(/;$/, ""), limite = consulta.search(/\s+LIMIT\b[^()]*$/i), corte = limite < 0 ? consulta.length : limite;
      for (let vez = 0; vez < 4; vez++) {
        const azar = await probar({}, consulta.slice(0, corte) + ", random()" + consulta.slice(corte) + ";");
        if (azar.estado === "done" && azar.tablas.some((x, i) => x && JSON.stringify(x.rows) !== JSON.stringify(e.tests[i].expected))) return ["ORDER BY leaves ties, so the order of some rows depends on luck: add to ORDER BY one more column that does not repeat, such as the id or the name, and say it in descripcion"];
      }
    } else if (e.tests.some(t => !t.check && t.expected.length > 1) && /\bORDER\s+BY\b[^)]*$/i.test(e.solution)) return ["the solution orders the rows but ordenado is false: say the order in descripcion and set it to true"];
  } else if (e.lang === "java") {
    const arranca = await probar({}, e.starter);
    if (arranca.estado !== "done") return ["\"inicio\" does not compile: " + arranca.mensaje];
    for (const [i, t] of e.tests.entries()) {
      if (!r.dio[i] || r.dio[i] === "nada") return ["test " + (i + 1) + " prints nothing"];
      if (/@[0-9a-f]{4,}\b/.test(r.dio[i])) return ["test " + (i + 1) + " prints an object without toString"];
      t.expected = r.dio[i];
    }
    const sola = await probar({ tests: [{ text: "probar", run: e.try, expected: "" }] });
    if (sola.estado !== "done" || !sola.dio[0] || sola.dio[0] === "nada") return ["\"probar\" does not run or prints nothing: " + sola.mensaje];
  } else {
    for (const [i, t] of e.tests.entries()) {
      let valor;
      try { valor = JSON.parse(r.dio[i]); } catch { return ["test " + (i + 1) + " fails: " + r.dio[i]]; }
      if (valor === null || valor === "" && e.lang === "css") return ["test " + (i + 1) + " finds nothing: check its selector and the solution"];
      t.expected = valor;
    }
    // Lo que cambia con el ancho de la pantalla daría otro resultado en otro teléfono.
    for (const ancho of [340, 700]) {
      const otra = await probar({ tests: e.tests.map(t => (/viewport/.test(t.run) ? t : { ...t, run: "await viewport(" + ancho + ");\n" + t.run })) });
      if (otra.malos.length) return ["test " + (otra.malos[0] + 1) + " gives another value on a screen of " + ancho + " pixels: check something that does not depend on the width"];
    }
  }
  return [];
}

// ===== Controles que ejecutan =====
const comparables = [...ejercicios, ...variantes].filter(e => ["js", "ts", "sql"].includes(lenguajeDe(e)) && !e.async && (e.lang === "sql" || e.tests.every(t => t.args)))
  .map(e => ({ id: e.id, lang: lenguajeDe(e), base: e.base, cambia: !!e.tests[0].check, fn: e.fn, solution: e.solution }));
const comparable = (e, otro) => otro.lang === lenguajeDe(e) && otro.base === e.base && otro.cambia === !!e.tests[0].check;
const conNombre = (e, fn) => e.solution + (e.fn === fn ? "" : "\nfunction " + fn + "(...datos) { return " + e.fn + "(...datos); }");
const pasaTests = r => r.estado === "done" && !r.malos.length && !r.tipos.length;
const detalle = (e, r) => (r.estado !== "done" ? r.estado + " " + r.mensaje
  : r.malos.slice(0, 3).map(i => "test " + (i + 1) + " " + JSON.stringify(e.tests[i].args || e.tests[i].text).slice(0, 160) + " expects " + JSON.stringify(e.tests[i].expected).slice(0, 80) + " but the solution returns " + String(r.dio[i]).slice(0, 80) + (r.dio[i] === "undefined" && e.lang === "ts" ? " (leave expected out of that test if undefined is right)" : "")).concat(r.reglas, r.tipos.map(t => "types: " + t)).join("; "));
const soluciones = [...ejercicios, ...variantes].map(e => ({ id: e.id, lang: lenguajeDe(e), forma: trigramas(e.solution) }));

// Qué línea de tipos falla y qué dice el compilador: con solo su nombre no se puede corregir.
async function porQueTipos(e, r) {
  const razones = [];
  for (const t of (e.typeTests || []).filter(t => r.tipos.includes(t.text))) {
    if (t.error) razones.push("TypeScript accepts this line and it had to reject it: " + t.code);
    else razones.push("this line had to compile: " + t.code + " (" + [...new Set(await motor.tipos(e.solution, t.code))].join("; ").slice(0, 200) + "). Make the types of solucion match what descripcion says, or fix the line");
  }
  return razones;
}

async function ejecutar(c) {
  const e = c.ejercicio, corregir = [], informe = {};
  if (LENGUAJES[lenguajeDe(e)].calculado) {
    const fallos = await calcular(e);
    if (fallos.length) return { estado: "corregible", fallos };
  }
  await motor.agregar(e);
  for (let vez = 0; vez < 3; vez++) {
    const r = await motor.ejecutar(e.id, e.solution);
    if (!r.ok) return { estado: "corregible", fallos: ["the solution does not pass its own tests or rules: " + detalle(e, r), ...await porQueTipos(e, r)] };
  }
  if ((await motor.ejecutar(e.id, e.starter)).ok) return { estado: "corregible", fallos: ["the starting code already passes the tests"] };

  // Repetido: una solución que ya existe resuelve este ejercicio, o es casi la misma.
  for (const otro of comparables.filter(o => comparable(e, o))) {
    const code = otro.lang === "sql" ? otro.solution : conNombre(otro, e.fn), r = await motor.ejecutar(e.id, code);
    if (r.estado === "done" && !r.malos.length) return { estado: "descartado", fallos: ["repetido: lo resuelve la solución de " + otro.id] };
  }
  const forma = trigramas(e.solution), casi = e.lang && soluciones.find(o => o.lang === e.lang && o.id !== e.id && parecido(o.forma, forma) >= 0.75);
  if (casi) return { estado: "descartado", fallos: ["repetido: la solución es casi la de " + casi.id] };

  // A ciegas: otros modelos resolvieron leyendo solo lo que ve quien usa la app.
  const pruebas = [];
  for (const { modelo, codigo } of c.ciegas) pruebas.push({ modelo, r: await motor.ejecutar(e.id, codigo) });
  const bien = pruebas.filter(p => pasaTests(p.r)), hacen = e.difficulty === "Difícil" ? 1 : 2;
  informe.ciegas = bien.length + " de " + pruebas.length;
  // Dos que coinciden en otro resultado pesan más que uno que acierta.
  const dudoso = [...e.tests.keys()].some(i => {
    const otros = pruebas.filter(p => p.r.estado === "done" && p.r.malos.includes(i)).map(p => p.r.dio[i]);
    return new Set(otros).size < otros.length;
  });
  if (dudoso || bien.length < hacen || !bien.some(p => familia(p.modelo) !== familia(c.creador))) {
    // Qué le dio a cada uno, para corregir el enunciado y para el registro.
    const cuentan = pruebas.filter(p => !pasaTests(p.r)).map(p => detalle(e, { ...p.r, reglas: [] }).replaceAll("the solution returns", "it returns").slice(0, 220));
    if (!dudoso && pruebas.length < 3 && (bien.length || pruebas.length < 2)) return { estado: "falta-ciega", informe, fallos: ["resuelto a ciegas " + informe.ciegas, ...cuentan] };
    return { estado: "corregible", informe, fallos: ["others solved it reading only descripcion and the starting code, and got something else (" + informe.ciegas + " passed). Decide who is right: complete descripcion with what it does not say, or fix the solution and the tests", ...cuentan] };
  }

  const { total, vivos } = await motor.mutar(e.id, cambiosDe(e));
  informe.mutantes = total ? (total - vivos.length) + " de " + total : "sin cambios posibles";
  informe.vivos = vivos;
  // En SQL, una parte entera que sobra es un ejercicio mal pensado, aunque sea una sola.
  const deMas = e.lang === "sql" ? vivos.filter(v => /^sin (?!ORDER BY)[A-Z]+$/.test(v)) : [];
  if (deMas.length) corregir.push("the result is the same without this part of the solution: " + deMas.map(v => v.slice(4)).join(", ") + ". Change \"datos\" of a case so that it matters, or remove it from solucion and descripcion");
  else if (vivos.length > 1 && vivos.length / total > 0.15) corregir.push("the tests do not notice these mistakes in the solution. Add a test that fails with each one; if no test can, that part of the solution is not needed: remove it. Mistakes: " + vivos.slice(0, 5).join(", "));

  if (c.reglas.length) {
    const r = await motor.ejecutar(e.id, c.trampa);
    const soloRegla = r.estado === "done" && !r.malos.length && r.reglas.length;
    if (!soloRegla) corregir.push(r.reglas.length ? "trampa must pass every test and only break the rule" : "trampa does not break the rule");
    informe.reglas = c.reglas.join(", ");
  }

  // Errores típicos: se guarda qué devuelven, para reconocerlos en la app.
  if (c.errores.length) e.errores = [];
  for (const { codigo, pregunta } of c.errores) {
    const r = await motor.ejecutar(e.id, codigo);
    const i = r.malos[0];
    if (r.estado !== "done" || i === undefined || !r.dio[i] || r.dio[i].length > 200) continue;
    if (e.errores.some(x => x.test === i && x.obtenido === r.dio[i])) continue;
    // La pregunta la lee quien no ve ese código: no puede nombrar sus variables.
    if (/(?<![\p{L}\d])[b-df-ln-tv-xz](?![\p{L}\d])/u.test(pregunta)) continue;
    const respuesta = JSON.stringify({ observacion: "Mira el resultado.", pregunta });
    if (revisar(respuesta, e, { codigo, nivel: 2, pistas: 0, test: null }).rechazo) continue;
    e.errores.push({ test: i, obtenido: r.dio[i], pregunta });
  }
  informe.errores = (e.errores || []).length;
  return corregir.length ? { estado: "corregible", informe, fallos: corregir } : { estado: "aprobado", informe, fallos: [] };
}

for (const c of lote.candidatos) {
  if (c.ejercicio && (!c.estado || c.estado === "aprobado")) {
    const e = c.ejercicio, texto = textoDe(e);
    const igual = catalogo.find(o => o.id !== e.id && parecido(o.texto, texto) >= 0.5);
    const fallos = revisarTexto(c);
    if (igual) Object.assign(c, { estado: "descartado", fallos: ["repetido: el enunciado se parece a " + igual.id] });
    else if (fallos.length) Object.assign(c, { estado: "corregible", fallos });
    else {
      try { Object.assign(c, await ejecutar(c)); } catch (error) { Object.assign(c, { estado: "descartado", fallos: ["no se pudo ejecutar: " + error.message.split("\n")[0]] }); }
    }
    if (c.estado === "aprobado") { // los siguientes tampoco pueden repetirlo
      catalogo.push({ id: e.id, texto });
      comparables.push({ id: e.id, lang: lenguajeDe(e), base: e.base, cambia: !!e.tests[0].check, fn: e.fn, solution: e.solution });
      soluciones.push({ id: e.id, lang: lenguajeDe(e), forma: trigramas(e.solution) });
    }
  }
  if (final && ["corregible", "falta-ciega", "sin-crear"].includes(c.estado)) c.estado = "descartado";
  console.log(({ aprobado: "✓", corregible: "~", "falta-ciega": "?", "sin-crear": "?", descartado: "✗" })[c.estado] + " " + (c.ejercicio ? c.ejercicio.title : c.plan.practica) + (c.fallos.length ? ": " + c.fallos.join(" | ").replace(/\s+/g, " ").slice(0, 600) : " (" + JSON.stringify(c.informe) + ")"));
}
await motor.cerrar();
writeFileSync(join(carpeta, "resultado.json"), JSON.stringify(lote, null, 1));
const cuenta = estado => lote.candidatos.filter(c => c.estado === estado).length;
console.log("✓ Aprobados " + cuenta("aprobado") + ", por reparar " + (cuenta("corregible") + cuenta("falta-ciega") + cuenta("sin-crear")) + ", descartados " + cuenta("descartado"));
