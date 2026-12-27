/* Cupos, pausas y respuestas guardadas, en las tablas ia_uso e ia_cache. Los
   usuarios no tienen permisos sobre ellas: solo entra esta función, con la clave
   temporal que Appwrite le da en cada ejecución. */
import { createHash } from "node:crypto";

const DIA = 86400000;
const GUARDAR_DIAS = 30;

// letra: "u" para las ayudas y "r" para las revisiones, que tienen otro cupo.
export function abrirCupos({ clave, usuario, letra, error }) {
  const base = process.env.APPWRITE_FUNCTION_API_ENDPOINT + "/tablesdb/" + (process.env.BASE_DATOS || "desafio") + "/tables/";
  async function llamar(metodo, ruta, datos) {
    const r = await fetch(base + ruta, {
      method: metodo, signal: AbortSignal.timeout(5000), body: datos && JSON.stringify(datos),
      headers: { "x-appwrite-project": process.env.APPWRITE_FUNCTION_PROJECT_ID, "x-appwrite-key": clave, "content-type": "application/json" }
    });
    if (r.ok) return r.status === 204 ? null : r.json();
    const detalle = await r.json().catch(() => ({}));
    throw Object.assign(new Error(metodo + " " + ruta.split("/")[0] + ": " + (detalle.message || r.status)), { codigo: r.status });
  }
  // Suma uno de forma atómica: dos pedidos a la vez no se pisan.
  async function sumar(fila) {
    const uno = async () => (await llamar("PATCH", "ia_uso/rows/" + fila + "/pedidos/increment", { value: 1 })).pedidos;
    try {
      return await uno();
    } catch (e) {
      if (e.codigo !== 404) throw e;
    }
    try {
      await llamar("POST", "ia_uso/rows", { rowId: fila, data: { pedidos: 0 } });
    } catch (e) {
      if (e.codigo !== 409) throw e; // la creó otro pedido
    }
    return uno();
  }
  // Nada de esto debe impedir que la persona reciba su ayuda.
  const sinFallar = async accion => { try { return await accion(); } catch (e) { error(e.message); return null; } };

  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()).replace(/\D/g, "");
  const miFila = letra + "_" + usuario + "_" + hoy, filaGlobal = "dia_" + hoy;
  const filaModelo = modelo => "m_" + createHash("sha256").update(modelo).digest("hex").slice(0, 30);

  return {
    async reservar(tope, topeGlobal) {
      const usados = await sumar(miFila);
      if (usados > tope) return { ok: false, motivo: "cupo" };
      if (await sumar(filaGlobal) > topeGlobal) return { ok: false, motivo: "ocupado" };
      return { ok: true, quedan: tope - usados };
    },
    // El total del día no se devuelve: cuenta los intentos, también los fallidos.
    devolver: () => sinFallar(() => llamar("PATCH", "ia_uso/rows/" + miFila + "/pedidos/decrement", { value: 1 })),
    async leerPausas(modelos) { // en la tabla van en segundos
      const pausas = new Map();
      await Promise.all(modelos.map(async m => {
        try {
          pausas.set(m, Number((await llamar("GET", "ia_uso/rows/" + filaModelo(m))).hasta) * 1000 || 0);
        } catch (e) { if (e.codigo !== 404) error(e.message); }
      }));
      return pausas;
    },
    pausar: (modelo, hasta) => sinFallar(() => llamar("PUT", "ia_uso/rows/" + filaModelo(modelo), { data: { hasta: Math.ceil(hasta / 1000) } })),
    async leerRespuesta(huella) {
      try {
        const fila = await llamar("GET", "ia_cache/rows/" + huella);
        return Date.now() - Date.parse(fila.$updatedAt) < GUARDAR_DIAS * DIA ? JSON.parse(fila.respuesta) : null;
      } catch (e) {
        if (e.codigo !== 404) error(e.message);
        return null;
      }
    },
    guardarRespuesta: (huella, ayuda) => sinFallar(() => llamar("PUT", "ia_cache/rows/" + huella, { data: { respuesta: JSON.stringify(ayuda) } }))
  };
}
