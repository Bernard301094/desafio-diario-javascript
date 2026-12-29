// Modelos gratuitos de Groq y OpenRouter. Cambian seguido: se pregunta cuáles
// existen hoy y se ordenan por preferencia.
import { pedir, separar } from "../../funciones/tutor/proveedores.mjs";

const PREFERIDOS = {
  groq: [/gpt-oss-120b/, /llama-3\.3-70b/, /gpt-oss-20b/, /qwen/, /llama/],
  openrouter: [/deepseek/, /qwen/, /gpt-oss-120b/, /llama-3\.3-70b/, /mistral/, /gemma/, /./]
};
const NO_SIRVEN = /whisper|guard|tts|orpheus|compound|embed|rerank|vision|-vl|audio|image|video|coder-?1/i;

export async function disponibles(proveedor) {
  const { url, clave } = separar(proveedor + ":").proveedor;
  if (!clave()) return [];
  const r = await fetch(url() + "/models", { headers: { authorization: "Bearer " + clave() }, signal: AbortSignal.timeout(20000) }).catch(e => ({ ok: false, status: e.message }));
  if (!r.ok) {
    console.log("• " + proveedor + ": no pude ver sus modelos (" + r.status + "). ¿La clave es correcta?");
    return [];
  }
  const nombres = (await r.json()).data
    .filter(m => m.active !== false && !NO_SIRVEN.test(m.id) && (proveedor === "groq" || m.id.endsWith(":free"))).map(m => m.id);
  const lugar = id => { const i = PREFERIDOS[proveedor].findIndex(p => p.test(id)); return i < 0 ? 99 : i; };
  return nombres.filter(id => lugar(id) < 99).sort((a, b) => lugar(a) - lugar(b)).map(id => proveedor + ":" + id);
}

// "groq:openai/gpt-oss-120b" y "openrouter:openai/gpt-oss-20b:free" son familia.
export const familia = modelo => (modelo.match(/gpt-oss|llama|qwen|deepseek|mistral|gemma|kimi|glm|nemotron/i) || [modelo])[0].toLowerCase();

const dormir = ms => new Promise(r => setTimeout(r, ms));
const ESPERA_MAXIMA = 70000; // si un modelo pide esperar más, se usa otro
const INTENTOS = 3;          // por modelo, en cada pedido
const PACIENCIA = 5;         // fallos seguidos de OpenRouter: después, no se usa más en esta tanda

/* Para los lotes. Si un modelo pide esperar, se prueba con otro, y solo se espera cuando
   ninguno está libre. OpenRouter gratis rechaza casi todo cuando hay mucha gente: se le dan
   unas pocas oportunidades y no se insiste. */
export function abrirCola({ fin }) {
  const pausas = new Map(), uso = {};
  let seguidos = 0;
  const deOpenRouter = m => m.startsWith("openrouter:"), sirve = m => !deOpenRouter(m) || seguidos < PACIENCIA;
  return {
    uso,
    // Devuelve { texto, modelo } del primer modelo que responda, o null.
    async pedir(modelos, mensajes, opciones = {}) {
      const intentos = {}, sinJson = new Set();
      for (;;) {
        const posibles = modelos.filter(m => sirve(m) && (intentos[m] || 0) < INTENTOS);
        const falta = m => Math.max(0, (pausas.get(m) || 0) - Date.now());
        const modelo = posibles.find(m => !falta(m)) || posibles.sort((a, b) => falta(a) - falta(b))[0];
        if (!modelo || falta(modelo) > ESPERA_MAXIMA || Date.now() + falta(modelo) > fin) return null;
        if (falta(modelo)) await dormir(falta(modelo));
        intentos[modelo] = (intentos[modelo] || 0) + 1;
        const r = await pedir(modelo, mensajes, deOpenRouter(modelo) ? 45000 : 90000, { ...opciones, ...(sinJson.has(modelo) && { json: false }), sinApuro: true });
        uso[modelo] ??= { pedidos: 0, tokens: 0, fallos: 0 };
        uso[modelo].pedidos++;
        if (r.texto) {
          uso[modelo].tokens += r.tokens;
          if (deOpenRouter(modelo)) seguidos = 0;
          return r;
        }
        uso[modelo].fallos++;
        console.log("  · " + modelo + ": " + r.motivo);
        if (deOpenRouter(modelo) && ++seguidos === PACIENCIA) console.log("  · OpenRouter no está respondiendo: sigo sin él.");
        if (r.pausa) pausas.set(modelo, Date.now() + r.pausa);
        // Algunos modelos no logran el modo JSON: se les pide lo mismo como texto.
        if (/HTTP 400/.test(r.motivo) && opciones.json !== false && !sinJson.has(modelo)) sinJson.add(modelo);
        else if (!/429/.test(r.motivo)) intentos[modelo] = INTENTOS;
      }
    }
  };
}
