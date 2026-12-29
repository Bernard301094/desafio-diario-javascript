// Copia a vendor/prettier/ las partes de Prettier (https://prettier.io, MIT) que usa ordenar.js.
// Se vuelve a ejecutar al actualizar el paquete: npm run prettier
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), from = join(root, "node_modules", "prettier"), to = join(root, "vendor", "prettier");
mkdirSync(to, { recursive: true });
for (const file of ["standalone.js", "plugins/babel.js", "plugins/estree.js", "plugins/html.js", "plugins/postcss.js", "LICENSE"]) copyFileSync(join(from, file), join(to, file.split("/").pop()));
console.log("✓ vendor/prettier/");
