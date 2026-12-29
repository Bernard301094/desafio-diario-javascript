// Copia a vendor/ canvas-confetti (https://github.com/catdad/canvas-confetti, ISC), que usa efectos.js.
// Se vuelve a ejecutar al actualizar el paquete: npm run confeti
import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), from = join(root, "node_modules", "canvas-confetti");
await build({
  entryPoints: [join(from, "dist", "confetti.browser.js")], minify: true, legalComments: "none", target: "es2022",
  banner: { js: "/* canvas-confetti 1.9.4, licencia ISC: LICENSE-confetti.txt */" }, outfile: join(root, "vendor", "confetti.js"), logLevel: "warning"
});
copyFileSync(join(from, "LICENSE"), join(root, "vendor", "LICENSE-confetti.txt"));
console.log("✓ vendor/confetti.js");
