// Crea vendor/motion.js con lo único que la app usa de Motion (https://motion.dev, MIT):
// animate en su versión mínima, que deja el movimiento al navegador, y los resortes.
// Se vuelve a crear al actualizar el paquete: npm run motion
import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
await build({
  stdin: {
    contents: "import { animate } from 'motion/mini';\nimport { spring } from 'motion';\nwindow.Motion = { animate, spring };",
    resolveDir: root
  },
  bundle: true, minify: true, format: "iife", target: "es2022", define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "none", banner: { js: "/* Motion 15.0.3, licencia MIT: LICENSE-motion.txt */" },
  outfile: join(root, "vendor", "motion.js"), logLevel: "warning"
});
copyFileSync(join(root, "node_modules", "motion", "LICENSE.md"), join(root, "vendor", "LICENSE-motion.txt"));
console.log("✓ vendor/motion.js");
