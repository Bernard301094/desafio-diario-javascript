/* Tutor con IA (Appwrite Function). Recibe el código, falle o no, y devuelve una ayuda
   corta, un paso cada vez: pista, pregunta y ejemplo parecido. Nunca la solución. Con accion "revisar",
   comenta el código de un ejercicio ya resuelto. Las claves de Groq y
   OpenRouter viven solo aquí, como variables secretas.

   La publica "npm run tutor". El enunciado y la solución salen de catalogo.mjs:
   nunca los manda la app. */
import { createHash } from "node:crypto";
import { buscarEjercicio } from "./catalogo.mjs";
import { abrirCupos } from "./cupos.mjs";
import { revisar, revisarCreacion, revisarExplicacionEnunciado, revisarExplicacionLeccion, revisarExplicacionSolucion, revisarMejora } from "./filtro.mjs";
import { armarCreacion, armarExplicacionEnunciado, armarExplicacionLeccion, armarExplicacionSolucion, armarMensajes, armarRevision, pedirOtra, VERSION } from "./prompt.mjs";
import { preguntar } from "./proveedores.mjs";

const ESTADOS = ["tests", "reglas", "tipos", "sintaxis", "sin-funcion", "tiempo", "empezar", "duda"];
const LENGUAJES_CREAR = ["js", "ts", "web", "html", "css", "jsx", "node", "sql", "java", "python", "bash"];
const DIFICULTADES = ["Fácil", "Media", "Difícil"];
const MAX_PEDIDO = 16000, MAX_CODIGO = 8000;
const TIEMPO_TOTAL_MS = 22000;

const numero = (nombre, normal) => Number(process.env[nombre]) || normal;
const recortar = (valor, largo) => (typeof valor === "string" ? valor.slice(0, largo) : "");
const textos = (lista, cuantos, largo) => (Array.isArray(lista) ? lista : []).slice(0, cuantos).map(m => recortar(m, largo)).filter(Boolean);

function leerEjercicioInline(e) {
  if (!e || typeof e !== "object" || typeof e.description !== "string" || !e.description.trim()) return null;
  return {
    id: recortar(e.id, 80) || "propio",
    title: recortar(e.title, 100),
    lang: recortar(e.lang, 12),
    description: recortar(e.description, 1500),
    example: recortar(e.example, 600),
    starter: recortar(e.starter, 1500),
    html: recortar(e.html, 1200) || undefined,
    explanation: recortar(e.explanation, 1000),
    solution: recortar(e.solution, 2000)
  };
}

const ESTILOS = ["conciso", "equilibrado", "analogias"];
function leerPerfil(p) {
  if (!p || typeof p !== "object" || Array.isArray(p)) return null;
  const out = {};
  const objetivo = recortar(p.objetivo, 80).trim();
  const notas = recortar(p.notas, 180).trim();
  const nivel = DIFICULTADES.includes(p.nivel) ? p.nivel : "";
  const estilo = ESTILOS.includes(p.estilo) ? p.estilo : "";
  const fuertes = textos(p.fuertes, 4, 50), debiles = textos(p.debiles, 4, 50);
  const errores = textos(p.errores, 5, 80), recientes = textos(p.recientes, 10, 80);
  if (objetivo) out.objetivo = objetivo;
  if (estilo) out.estilo = estilo;
  if (notas) out.notas = notas;
  if (nivel) out.nivel = nivel;
  if (fuertes.length) out.fuertes = fuertes;
  if (debiles.length) out.debiles = debiles;
  if (errores.length) out.errores = errores;
  if (recientes.length) out.recientes = recientes;
  return Object.keys(out).length ? out : null;
}

// Deja solo lo que hace falta, con tipos y tamaños conocidos; null si no sirve.
export function leerPedido(texto) {
  if (typeof texto !== "string" || texto.length > MAX_PEDIDO) return null;
  let p;
  try { p = JSON.parse(texto); } catch { return null; }
  if (!p || typeof p !== "object") return null;
  const perfil = leerPerfil(p.perfil);
  if (p.accion === "crear") {
    const lenguaje = LENGUAJES_CREAR.includes(p.lenguaje) ? p.lenguaje : "js";
    const dificultad = DIFICULTADES.includes(p.dificultad) ? p.dificultad : "Fácil";
    return { accion: "crear", lenguaje, dificultad, tema: recortar(p.tema, 180).trim(), errorPrevio: recortar(p.errorPrevio, 300).trim(), semilla: recortar(String(p.semilla || ""), 24), ...(perfil ? { perfil } : {}) };
  }
  if (p.accion === "explicar-leccion") {
    const tema = recortar(p.tema, 100).trim(), paso = recortar(p.paso, 120).trim();
    if (!tema || !paso) return null;
    return {
      accion: "explicar-leccion", tema, paso, lenguaje: recortar(p.lenguaje, 12),
      texto: recortar(p.texto, 1600).trim(), codigo: recortar(p.codigo, 2000),
      duda: recortar(p.duda, 240).trim(), ...(perfil ? { perfil } : {})
    };
  }
  if (p.accion === "explicar" || p.accion === "explicar-solucion") {
    if (typeof p.ejercicioId !== "string" || !p.ejercicioId) return null;
    return { accion: p.accion, ejercicioId: recortar(p.ejercicioId, 80), ejercicio: leerEjercicioInline(p.ejercicio), ...(perfil ? { perfil } : {}) };
  }
  if (typeof p.codigo !== "string" || !p.codigo.trim() || p.codigo.length > MAX_CODIGO) return null;
  if (typeof p.ejercicioId !== "string") return null;
  const codigo = p.codigo.replace(/[ \t]+$/gm, "").replace(/\r/g, "");
  if (p.accion === "revisar") return { accion: "revisar", ejercicioId: p.ejercicioId, codigo };
  if (!ESTADOS.includes(p.estado)) return null;
  const test = p.test && typeof p.test === "object"
    ? { texto: recortar(p.test.texto, 400), esperado: recortar(p.test.esperado, 200), obtenido: recortar(p.test.obtenido, 200) } : null;
  return {
    ejercicioId: p.ejercicioId, estado: p.estado, test, codigo,
    nivel: [1, 2, 3].includes(p.nivel) ? p.nivel : 1,
    pistas: [0, 1, 2, 3].includes(p.pistas) ? p.pistas : 0,
    mensajes: textos(p.mensajes, 3, 300), anteriores: textos(p.anteriores, 3, 300), duda: recortar(p.duda, 240).trim(),
    ...(perfil ? { perfil } : {})
  };
}

export default async ({ req, res, log, error }) => {
  const no = (motivo, extra) => res.json({ ok: false, motivo, ...extra });
  if (process.env.IA_ACTIVA === "0") return no("apagada");
  const usuario = req.headers["x-appwrite-user-id"];
  if (!usuario) return no("sesion");
  const pedido = leerPedido(req.bodyText);
  if (!pedido) return no("pedido");

  const accion = pedido.accion || "ayudar";
  const sinEjercicio = accion === "crear" || accion === "explicar-leccion";
  const ejercicio = sinEjercicio ? null : (await buscarEjercicio(pedido.ejercicioId, log)) || pedido.ejercicio;
  if (!sinEjercicio && !ejercicio) return no("ejercicio"); // la app es más nueva que esta función

  const letra = accion === "revisar" ? "r" : accion === "crear" ? "c" : accion.startsWith("explicar") ? "e" : "u";
  const cupos = abrirCupos({ clave: req.headers["x-appwrite-key"], usuario, letra, error });
  const cacheable = accion !== "crear";
  const cacheKey = accion === "explicar-leccion"
    ? { accion, tema: pedido.tema, paso: pedido.paso, duda: pedido.duda, estilo: (pedido.perfil && pedido.perfil.estilo) || "equilibrado", notas: (pedido.perfil && pedido.perfil.notas) || "" }
    : accion === "explicar" || accion === "explicar-solucion"
    ? { accion, ejercicioId: pedido.ejercicioId, estilo: (pedido.perfil && pedido.perfil.estilo) || "equilibrado", notas: (pedido.perfil && pedido.perfil.notas) || "" }
    : pedido;
  const huella = cacheable ? createHash("sha256").update(JSON.stringify([VERSION, cacheKey])).digest("hex").slice(0, 36) : "";
  try {
    if (cacheable) {
      const guardada = await cupos.leerRespuesta(huella);
      if (guardada) return res.json({ ok: true, origen: "cache", ...guardada });
    }

    const tope = accion === "revisar" ? numero("REVISIONES_POR_DIA", 10) : accion === "crear" ? numero("CREACIONES_POR_DIA", 15) : numero("AYUDAS_POR_DIA", 30);
    const cupo = await cupos.reservar(tope, numero("TOPE_DIARIO", 400) * (accion === "revisar" ? 0.7 : 1));
    if (!cupo.ok) return no(cupo.motivo);

    const inicio = Date.now();
    const modelos = (process.env.MODELOS || "").split(",").map(m => m.trim()).filter(Boolean);
    const mensajes = accion === "revisar" ? armarRevision(ejercicio, pedido)
      : accion === "explicar" ? armarExplicacionEnunciado(ejercicio, pedido.perfil)
      : accion === "explicar-solucion" ? armarExplicacionSolucion(ejercicio, pedido.perfil)
      : accion === "explicar-leccion" ? armarExplicacionLeccion(pedido)
      : accion === "crear" ? armarCreacion(pedido)
      : armarMensajes(ejercicio, pedido);
    const pausas = await cupos.leerPausas(modelos);
    const largo = accion === "crear" ? 1800 : accion === "revisar" || accion.startsWith("explicar") ? 800 : pedido.nivel === 3 ? 600 : 320;
    const temperatura = accion === "crear" ? 0.75 : 0.35;
    const consultar = (m, fin) => preguntar({ modelos, fin, mensajes: m, opciones: { largo, temperatura }, pausas, pausar: cupos.pausar, log });
    const leer = r => (accion === "revisar" ? revisarMejora(r.texto, ejercicio)
      : accion === "explicar" ? revisarExplicacionEnunciado(r.texto, ejercicio)
      : accion === "explicar-solucion" ? revisarExplicacionSolucion(r.texto)
      : accion === "explicar-leccion" ? revisarExplicacionLeccion(r.texto)
      : accion === "crear" ? revisarCreacion(r.texto, pedido)
      : revisar(r.texto, ejercicio, pedido));
    let respuesta = await consultar(mensajes, inicio + TIEMPO_TOTAL_MS);
    if (!respuesta) {
      await cupos.devolver();
      return no("ocupado");
    }
    let { ayuda, rechazo } = leer(respuesta), repetida = false;
    if (rechazo && Date.now() - inicio < TIEMPO_TOTAL_MS / 2) {
      const otra = await consultar(pedirOtra(mensajes, respuesta.texto, accion), inicio + TIEMPO_TOTAL_MS);
      if (otra) { respuesta = otra; repetida = true; ({ ayuda, rechazo } = leer(otra)); }
    }
    log(JSON.stringify({ ejercicio: ejercicio ? ejercicio.id : pedido.lenguaje, accion, nivel: pedido.nivel, modelo: respuesta.modelo, tokens: respuesta.tokens, ms: Date.now() - inicio, repetida, rechazo }));
    if (rechazo) {
      await cupos.devolver();
      return no("filtro");
    }
    if (cacheable) await cupos.guardarRespuesta(huella, ayuda);
    return res.json({ ok: true, origen: "ia", quedan: cupo.quedan, ...ayuda });
  } catch (e) {
    error("Fallo del tutor: " + e.message);
    return no("ocupado");
  }
};
