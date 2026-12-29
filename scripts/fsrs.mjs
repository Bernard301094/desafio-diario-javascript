// Crea vendor/fsrs.js con lo único que usa memoria.js de ts-fsrs (https://github.com/open-spaced-repetition/ts-fsrs, MIT):
// el cálculo de la memoria y del próximo repaso. Se vuelve a crear al actualizar el paquete: npm run fsrs
import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
await build({
  stdin: { contents: "import { FSRSAlgorithm, generatorParameters } from 'ts-fsrs';\nwindow.FSRS = options => new FSRSAlgorithm(generatorParameters(options));", resolveDir: root },
  bundle: true, minify: true, format: "iife", target: "es2022", legalComments: "none",
  banner: { js: "/* ts-fsrs 6.0.1, licencia MIT: LICENSE-fsrs.txt */" }, outfile: join(root, "vendor", "fsrs.js"), logLevel: "warning"
});
copyFileSync(join(root, "node_modules", "ts-fsrs", "LICENSE"), join(root, "vendor", "LICENSE-fsrs.txt"));
console.log("✓ vendor/fsrs.js");
