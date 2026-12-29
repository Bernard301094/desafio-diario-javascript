/* Groq y OpenRouter, con el mismo formato de pedido. Un modelo se escribe
   "groq:nombre" u "openrouter:nombre" y se prueban en el orden recibido. */

const PROVEEDORES = {
  groq: { url: () => process.env.GROQ_URL || "https://api.groq.com/openai/v1", clave: () => process.env.GROQ_API_KEY, espera: 7000 },
  openrouter: { url: () => process.env.OPENROUTER_URL || "https://openrouter.ai/api/v1", clave: () => process.env.OPENROUTER_API_KEY, espera: 11000 }
};
const MINUTO = 60000;

export function separar(modelo) {
  const corte = modelo.indexOf(":");
  return { nombre: modelo.slice(corte + 1), proveedor: PROVEEDORES[modelo.slice(0, corte)] };
}

// largo: tokens de la respuesta. Los modelos que razonan gastan otros antes de
// responder y necesitan margen.
function cuerpo(nombre, esGroq, mensajes, { largo, json = true, temperatura = 0.3, esfuerzo = "low" } = {}) {
  const base = { model: nombre, messages: mensajes, temperature: temperatura, ...(json && { response_format: { type: "json_object" } }) };
  if (/gpt-oss/.test(nombre)) return { ...base, max_tokens: largo ? largo + 1500 : 900, ...(esGroq ? { reasoning_effort: esfuerzo } : { reasoning: { effort: esfuerzo } }) };
  return { ...base, max_tokens: largo || (esGroq ? 260 : 700) };
}

// Cuánto dejar tranquilo a un modelo según la respuesta. 0: probar otro y nada más.
export function pausaPor(estado, cabeceras, ahora = Date.now()) {
  if (estado === 429) {
    const segundos = Number(cabeceras.get("retry-after"));
    const vuelve = Number(cabeceras.get("x-ratelimit-reset")); // OpenRouter: milisegundos desde 1970
    const pausa = segundos > 0 ? segundos * 1000 : vuelve > ahora ? vuelve - ahora : MINUTO;
    return Math.min(Math.max(pausa, 5000), 24 * 60 * MINUTO);
  }
  if (estado === 404) return 60 * MINUTO;              // modelo retirado
  if (estado === 401 || estado === 402 || estado === 403) return 10 * MINUTO; // clave o saldo
  return estado >= 500 ? MINUTO : 0;
}

export async function pedir(modelo, mensajes, espera, opciones) {
  const { nombre, proveedor } = separar(modelo);
  if (!proveedor || !proveedor.clave()) return { pausa: 0, motivo: "sin clave" };
  const esGroq = proveedor === PROVEEDORES.groq;
  let respuesta, datos;
  try {
    respuesta = await fetch(proveedor.url() + "/chat/completions", {
      method: "POST", signal: AbortSignal.timeout(opciones?.sinApuro ? espera : Math.min(espera, proveedor.espera)),
      headers: { authorization: "Bearer " + proveedor.clave(), "content-type": "application/json", ...(esGroq ? {} : { "x-title": "Desafio Diario JavaScript" }) },
      body: JSON.stringify(cuerpo(nombre, esGroq, mensajes, opciones))
    });
    if (!respuesta.ok) {
      // El código del proveedor (json_validate_failed, rate_limit_exceeded...) dice más que el número.
      const codigo = String((await respuesta.json().catch(() => null))?.error?.code || "").replace(/[^\w-]/g, "").slice(0, 40);
      return { pausa: pausaPor(respuesta.status, respuesta.headers), motivo: "HTTP " + respuesta.status + (codigo && codigo !== String(respuesta.status) ? " " + codigo : "") };
    }
    datos = await respuesta.json();
  } catch (e) {
    return { pausa: MINUTO, motivo: e.name === "TimeoutError" ? "tardó demasiado" : "sin conexión" };
  }
  // OpenRouter puede responder 200 con el error adentro.
  if (datos.error) return { pausa: pausaPor(Number(datos.error.code) || 500, respuesta.headers), motivo: "error " + datos.error.code };
  const texto = datos.choices?.[0]?.message?.content;
  if (!texto) return { pausa: 0, motivo: "respuesta vacía" };
  return { texto, modelo, tokens: datos.usage?.total_tokens || 0 };
}

export async function preguntar({ modelos, mensajes, opciones, fin, pausas, pausar, log }) {
  for (const modelo of modelos) {
    const queda = fin - Date.now();
    if (queda < 1500) break;
    if ((pausas.get(modelo) || 0) > Date.now()) continue;
    const r = await pedir(modelo, mensajes, queda, opciones);
    if (r.texto) return r;
    log(modelo + ": " + r.motivo);
    if (r.pausa) await pausar(modelo, Date.now() + r.pausa);
  }
  return null;
}
