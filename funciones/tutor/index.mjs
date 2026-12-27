/* Tutor con IA (Appwrite Function). Recibe el código que falla y devuelve una
   sola pregunta para seguir pensando, nunca la solución. Las claves de Groq y
   OpenRouter viven solo aquí, como variables secretas.

   La publica "npm run tutor" junto con catalogo.json, que sale de los ejercicios
   del repositorio: el enunciado y la solución nunca los manda la app. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { abrirCupos } from "./cupos.mjs";
import { revisar } from "./filtro.mjs";
import { armarMensajes, VERSION } from "./prompt.mjs";
import { preguntar } from "./proveedores.mjs";

const CATALOGO = new Map(JSON.parse(readFileSync(new URL("./catalogo.json", import.meta.url), "utf8")).map(e => [e.id, e]));
const ESTADOS = ["tests", "reglas", "tipos", "sintaxis", "sin-funcion", "tiempo"];
const MAX_PEDIDO = 8000, MAX_CODIGO = 4000;
const TIEMPO_TOTAL_MS = 17000; // la app deja de esperar a los 20 s

const numero = (nombre, normal) => Number(process.env[nombre]) || normal;
const recortar = (valor, largo) => (typeof valor === "string" ? valor.slice(0, largo) : "");

// Deja solo lo que hace falta, con tipos y tamaños conocidos; null si no sirve.
export function leerPedido(texto) {
  if (typeof texto !== "string" || texto.length > MAX_PEDIDO) return null;
  let p;
  try { p = JSON.parse(texto); } catch { return null; }
  if (!p || typeof p !== "object" || typeof p.codigo !== "string" || !p.codigo.trim() || p.codigo.length > MAX_CODIGO) return null;
  if (!ESTADOS.includes(p.estado) || typeof p.ejercicioId !== "string") return null;
  const test = p.test && typeof p.test === "object"
    ? { texto: recortar(p.test.texto, 400), esperado: recortar(p.test.esperado, 200), obtenido: recortar(p.test.obtenido, 200) } : null;
  return {
    ejercicioId: p.ejercicioId, estado: p.estado, test,
    codigo: p.codigo.replace(/[ \t]+$/gm, "").replace(/\r/g, ""),
    nivel: [1, 2, 3].includes(p.nivel) ? p.nivel : 1,
    pistas: [0, 1, 2, 3].includes(p.pistas) ? p.pistas : 0,
    mensajes: (Array.isArray(p.mensajes) ? p.mensajes : []).slice(0, 3).map(m => recortar(m, 300)).filter(Boolean)
  };
}

export default async ({ req, res, log, error }) => {
  const no = (motivo, extra) => res.json({ ok: false, motivo, ...extra });
  if (process.env.IA_ACTIVA === "0") return no("apagada");
  const usuario = req.headers["x-appwrite-user-id"];
  if (!usuario) return no("sesion");
  const pedido = leerPedido(req.bodyText);
  if (!pedido) return no("pedido");
  const ejercicio = CATALOGO.get(pedido.ejercicioId);
  if (!ejercicio) return no("ejercicio"); // la app es más nueva que esta función

  const cupos = abrirCupos({ clave: req.headers["x-appwrite-key"], usuario, error });
  const huella = createHash("sha256").update(JSON.stringify([VERSION, pedido])).digest("hex").slice(0, 36);
  try {
    const guardada = await cupos.leerRespuesta(huella);
    if (guardada) return res.json({ ok: true, origen: "cache", ...guardada });

    const tope = numero("AYUDAS_POR_DIA", 10);
    const cupo = await cupos.reservar(tope, numero("TOPE_DIARIO", 400));
    if (!cupo.ok) return no(cupo.motivo);

    const inicio = Date.now();
    const modelos = (process.env.MODELOS || "").split(",").map(m => m.trim()).filter(Boolean);
    const respuesta = await preguntar({
      modelos, mensajes: armarMensajes(ejercicio, pedido), fin: inicio + TIEMPO_TOTAL_MS,
      pausas: await cupos.leerPausas(modelos), pausar: cupos.pausar, log
    });
    if (!respuesta) {
      await cupos.devolver();
      return no("ocupado");
    }
    const { ayuda, rechazo } = revisar(respuesta.texto, ejercicio, pedido);
    // Se registra el uso, nunca el código.
    log(JSON.stringify({ ejercicio: ejercicio.id, nivel: pedido.nivel, modelo: respuesta.modelo, tokens: respuesta.tokens, ms: Date.now() - inicio, rechazo }));
    if (rechazo) {
      await cupos.devolver();
      return no("filtro");
    }
    await cupos.guardarRespuesta(huella, ayuda);
    return res.json({ ok: true, origen: "ia", quedan: cupo.quedan, ...ayuda });
  } catch (e) {
    error("Fallo del tutor: " + e.message);
    return no("ocupado");
  }
};
