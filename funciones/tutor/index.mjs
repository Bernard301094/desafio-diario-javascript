/* Tutor con IA (Appwrite Function). Recibe el código que falla y devuelve una
   sola pregunta para seguir pensando, nunca la solución. Con accion "revisar",
   comenta el código de un ejercicio ya resuelto. Las claves de Groq y
   OpenRouter viven solo aquí, como variables secretas.

   La publica "npm run tutor". El enunciado y la solución salen de catalogo.mjs:
   nunca los manda la app. */
import { createHash } from "node:crypto";
import { buscarEjercicio } from "./catalogo.mjs";
import { abrirCupos } from "./cupos.mjs";
import { revisar, revisarMejora } from "./filtro.mjs";
import { armarMensajes, armarRevision, VERSION } from "./prompt.mjs";
import { preguntar } from "./proveedores.mjs";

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
  const ejercicio = await buscarEjercicio(pedido.ejercicioId, log);
  if (!ejercicio) return no("ejercicio"); // la app es más nueva que esta función

  const revision = pedido.accion === "revisar";
  const cupos = abrirCupos({ clave: req.headers["x-appwrite-key"], usuario, letra: revision ? "r" : "u", error });
  const huella = createHash("sha256").update(JSON.stringify([VERSION, pedido])).digest("hex").slice(0, 36);
  try {
    const guardada = await cupos.leerRespuesta(huella);
    if (guardada) return res.json({ ok: true, origen: "cache", ...guardada });

    // Las revisiones se cortan antes, para que nunca le falte cuota a quien se atascó.
    const tope = revision ? numero("REVISIONES_POR_DIA", 5) : numero("AYUDAS_POR_DIA", 10);
    const cupo = await cupos.reservar(tope, numero("TOPE_DIARIO", 400) * (revision ? 0.7 : 1));
    if (!cupo.ok) return no(cupo.motivo);

    const inicio = Date.now();
    const modelos = (process.env.MODELOS || "").split(",").map(m => m.trim()).filter(Boolean);
    const respuesta = await preguntar({
      modelos, fin: inicio + TIEMPO_TOTAL_MS,
      mensajes: revision ? armarRevision(ejercicio, pedido) : armarMensajes(ejercicio, pedido),
      opciones: revision ? { largo: 700 } : undefined,
      pausas: await cupos.leerPausas(modelos), pausar: cupos.pausar, log
    });
    if (!respuesta) {
      await cupos.devolver();
      return no("ocupado");
    }
    const { ayuda, rechazo } = revision ? revisarMejora(respuesta.texto, ejercicio) : revisar(respuesta.texto, ejercicio, pedido);
    // Se registra el uso, nunca el código.
    log(JSON.stringify({ ejercicio: ejercicio.id, accion: revision ? "revisar" : "ayudar", nivel: pedido.nivel, modelo: respuesta.modelo, tokens: respuesta.tokens, ms: Date.now() - inicio, rechazo }));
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
