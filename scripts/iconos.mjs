// Los iconos de la app salen de Lucide (https://lucide.dev, ISC): un solo juego, con el mismo
// trazo. Los de la lista se copian dentro de index.html, entre las dos marcas, y se usan con
// <svg aria-hidden="true"><use href="#i-play"/></svg>, o con icon("play") en JavaScript.
// Para agregar uno: súmalo aquí y ejecuta npm run iconos.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), page = join(root, "index.html");
const ICONS = `
  arrow-left-right arrow-right arrow-up calendar-check chart-column check chevron-down chevron-left chevron-right clock code-xml flame lightbulb moon
  notebook-pen book-marked play rotate-ccw route square-terminal sun volume-2 volume-x x
  clipboard-paste copy scissors text-select
  app-window atom book-check book-open braces brain briefcase-business building-2 coffee compass crown database
  dumbbell gamepad-2 gem git-branch globe graduation-cap hammer infinity landmark library microscope mountain palette rocket shapes
  shield-check sparkles sprout star target terminal trophy warehouse wrench zap`.trim().split(/\s+/);

// Que no falte ninguno de los que se usan, ni sobre uno que ya no.
const code = readdirSync(root).filter(f => f.endsWith(".js")).map(f => readFileSync(join(root, f), "utf8")).join("\n");
const html = readFileSync(page, "utf8");
const used = new Set([...html.matchAll(/href="#i-([\w-]+)"/g), ...code.matchAll(/\bicon\("([\w-]+)"/g), ...code.matchAll(/\bicon: "([\w-]+)"/g)].map(m => m[1]));
const missing = [...used].filter(n => !ICONS.includes(n)), spare = ICONS.filter(n => !used.has(n));
if (missing.length || spare.length) {
  console.error("✗ " + [missing.length && "faltan en la lista: " + missing.join(", "), spare.length && "sobran: " + spare.join(", ")].filter(Boolean).join("; "));
  process.exit(1);
}

const symbols = ICONS.map(name => {
  const file = join(root, "node_modules", "lucide-static", "icons", name + ".svg");
  if (!existsSync(file)) throw new Error("Lucide no tiene el icono " + name);
  const shapes = readFileSync(file, "utf8").replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, "").replace(/\s+/g, " ").replace(/> </g, "><").replace(/ \/>/g, "/>").trim();
  return "    <symbol id=\"i-" + name + "\" viewBox=\"0 0 24 24\">" + shapes + "</symbol>";
});
const block = "<!-- iconos: npm run iconos (Lucide 1.96.0, licencia ISC) -->\n  <svg class=\"icons\" aria-hidden=\"true\">\n" + symbols.join("\n") + "\n  </svg>\n  <!-- /iconos -->";
const next = html.replace(/<!-- iconos:[\s\S]*?<!-- \/iconos -->/, () => block);
if (process.argv.includes("--revisar")) {
  if (next !== html) { console.error("✗ index.html no está al día: ejecuta npm run iconos"); process.exit(1); }
} else writeFileSync(page, next);
console.log("✓ " + ICONS.length + " iconos de Lucide");
