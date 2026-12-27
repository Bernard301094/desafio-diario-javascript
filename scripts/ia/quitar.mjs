// Quita de exercises-ia.js un ejercicio que todavía no se publicó.
// Uso: node scripts/ia/quitar.mjs ID   (lo usa el comentario /quitar de los lotes)
import { escribirIA, leerIA } from "./archivo.mjs";

const id = process.argv[2] || "";
const lista = leerIA();
if (!lista.some(e => e.id === id)) { console.error("✗ No hay ningún ejercicio " + id + " en exercises-ia.js"); process.exit(1); }
escribirIA(lista.filter(e => e.id !== id));
console.log("✓ " + id + " quitado. Quedan " + (lista.length - 1));
