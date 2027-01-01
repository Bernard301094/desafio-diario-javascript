/* Prepara vendor/python/: Python 3.14 completo (CPython compilado a WebAssembly por el proyecto
   Pyodide), con su biblioteca estándar y las librerías que usa el curso: matplotlib, pygame,
   pygal, requests y Django. La app y el APK lo llevan todo, así que funciona sin conexión.
   vendor/python/ no se guarda en el repositorio: la crean npm run build y las pruebas.

   Nada entra sin comprobar: los paquetes compilados tienen que coincidir con la lista de huellas
   que publica Pyodide, y los de PyPI, con las que están escritas aquí. */
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gunzipSync } from "node:zlib";
import { unzipSync, zipSync } from "fflate";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const pyodide = join(raiz, "node_modules", "pyodide");
const compilados = join(raiz, "node_modules", "@code-bude", "python", "dist", "pyodide");
const destino = join(raiz, "vendor", "python");
const VERSION = "314.0.8-3"; // cambia si cambia algo de aquí: se vuelve a preparar

const NUCLEO = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip"];
const DE_PYODIDE = ["numpy", "matplotlib", "contourpy", "cycler", "fonttools", "kiwisolver", "packaging", "pillow", "pyparsing", "python-dateutil", "pytz", "six", "pygame-ce", "jedi", "parso"];
const PYPI = "https://files.pythonhosted.org/packages/";
const DE_PYPI = [
  { name: "django", version: "6.1.4", url: "5e/fa/9d178231a76bcfbf70335e39dabdb7ab78ab31ed8b88592c2e984fc7f506/django-6.1.4-py3-none-any.whl", sha256: "941282c664a01ab88c5d895c53ddcd30bb171df880a8f21cae526823ee6ce57b" },
  { name: "asgiref", version: "3.14.0", url: "22/62/76b8e809b368d014dc5bca2da3ff766ffeb23b583eab3de8a34f40fcedb1/asgiref-3.14.0-py3-none-any.whl", sha256: "45b323f140cf35211151344b25541a7221a54ac103353dff0eb9ef3a70817bf9" },
  { name: "sqlparse", version: "0.6.1", url: "df/ff/2fee788e82e75be8f210c65c5d103bf44c880e3769c884652a4cd911b8ba/sqlparse-0.6.1-py3-none-any.whl", sha256: "3be5a72d04c873d690d7c6dedd33d6fae2ef82759881ceec02fc2efd0cba564f" },
  { name: "tzdata", version: "2025.3", url: "c7/b0/003792df09decd6849a5e39c28b513c06e84436a54440380862b5aeff25d/tzdata-2025.3-py2.py3-none-any.whl", sha256: "06a47e5700f3081aab02b2e513160914ff0694bce9947d6b76ebd6bf57cfc5d1" },
  { name: "pygal", version: "3.1.3", url: "c3/43/5441ea0f9a35a0f2d30a79712cc21c737cf959a3451565d41e09d2fd90de/pygal-3.1.3-py3-none-any.whl", sha256: "c0b9bc2d31df4094c9f65b0969b62571a47b28197aced081b1a9433c3a760f32" },
  { name: "pygal-maps-world", version: "1.0.2", url: "a0/6e/2471c9db8e5402f844cdab2e6270fb315ee83e308d4977e356a04ca76c36/pygal_maps_world-1.0.2.tar.gz", sha256: "8987fcf7f067b56f40f2f83b4f87baf9456164bbff0995715377020fc533db0f" },
  { name: "requests", version: "2.33.1", url: "d7/8e/7540e8a2036f79a125c1d2ebadf69ed7901608859186c856fa0388ef4197/requests-2.33.1-py3-none-any.whl", sha256: "4e6d1ef462f3626a1f0a0a9c42dd93c63bad33f9f1c1937509b8c5c8718ab56a" },
  { name: "charset-normalizer", version: "3.4.7", url: "db/8f/61959034484a4a7c527811f4721e75d02d653a35afb0b6054474d8185d4c/charset_normalizer-3.4.7-py3-none-any.whl", sha256: "3dce51d0f5e7951f8bb4900c257dad282f49190fdbebecd4ba99bcc41fef404d" },
  { name: "idna", version: "3.11", url: "0e/61/66938bbb5fc52dbdf84594873d5b51fb1f7c7794e9c0f5bd885f30bc507b/idna-3.11-py3-none-any.whl", sha256: "771a87f49d9defaf64091e6e6fe9c18d4833f140bd19464795bc32d966ca37ea" },
  { name: "urllib3", version: "2.6.3", url: "39/08/aaaad47bc4e9dc8c725e68f9d04865dbcb2052843ff09c97b08904852d84/urllib3-2.6.3-py3-none-any.whl", sha256: "bf272323e553dfb2e87d9bfd225ca7b0f467b919d7bbd355436d3fd37cb0acd4" },
  { name: "certifi", version: "2026.4.22", url: "22/30/7cd8fdcdfbc5b869528b079bfb76dcdf6056b1a2097a662e5e8c04f42965/certifi-2026.4.22-py3-none-any.whl", sha256: "3cb2210c8f88ba2318d29b0388d1023c8492ff72ecdde4ebdaddbb13a31b1c4a" },
];
const DEPENDEN = { django: ["asgiref", "sqlparse", "tzdata"], "pygal-maps-world": ["pygal"], requests: ["charset-normalizer", "idna", "urllib3", "certifi"] };
// Lo que no se usa en un teléfono: otros idiomas, otras bases de datos, pruebas y tipografías sueltas.
const SOBRA = {
  django: /^django\/(?:.*\/)?locale\/(?!en\/|es\/|pt\/|__init__)|^django\/(?:contrib\/(?:gis|admindocs|postgres)|conf\/locale\/(?!en\/|es\/|pt\/|__init__))\//,
  matplotlib: /\/tests\/|sample_data|\/fonts\/(?:afm|pdfcorefonts)\//,
  "pygame-ce": /^pygame\/(?:tests|examples|docs)\//,
  numpy: /\/tests\//, fonttools: /\/tests\//, pygal: /\/test\//
};
// pygal pide un paquete que Python ya trae con otro nombre.
const AGREGADO = { pygal: { "importlib_metadata.py": "from importlib.metadata import *\nfrom importlib.metadata import entry_points\n", "pygal/maps/world.py": "from pygal_maps_world.i18n import COUNTRIES\nfrom pygal_maps_world.maps import *\n" } };

const huella = datos => createHash("sha256").update(datos).digest("hex");

async function descargar({ name, url, sha256 }) {
  let fallo;
  for (let intento = 1; intento <= 4; intento++) {
    try {
      const respuesta = await fetch(PYPI + url, { signal: AbortSignal.timeout(60000) });
      if (!respuesta.ok) throw new Error("respondió " + respuesta.status);
      const datos = Buffer.from(await respuesta.arrayBuffer());
      if (huella(datos) === sha256) return datos;
      throw new Error("la huella no coincide");
    } catch (error) {
      fallo = error;
      await new Promise(listo => setTimeout(listo, intento * 1500));
    }
  }
  throw new Error("No se pudo descargar " + name + " para Python: " + fallo.message);
}

// Un .tar.gz de PyPI, como { ruta: contenido } sin su carpeta principal.
function abrirTar(datos) {
  const tar = gunzipSync(datos), archivos = {};
  for (let i = 0; i + 512 <= tar.length && tar[i];) {
    const nombre = tar.toString("utf8", i, i + 100).replace(/\0.*$/s, ""), largo = parseInt(tar.toString("utf8", i + 124, i + 136), 8) || 0;
    if (tar[i + 156] === 48 || tar[i + 156] === 0) archivos[nombre.replace(/^[^/]+\//, "")] = new Uint8Array(tar.subarray(i + 512, i + 512 + largo));
    i += 512 + Math.ceil(largo / 512) * 512;
  }
  return archivos;
}

function empaquetar(name, archivos) {
  const sobra = SOBRA[name], quedan = Object.entries(archivos).filter(([ruta]) => !ruta.endsWith("/") && !(sobra && sobra.test(ruta)));
  for (const [ruta, texto] of Object.entries(AGREGADO[name] || {})) quedan.push([ruta, new TextEncoder().encode(texto)]);
  return Buffer.from(zipSync(Object.fromEntries(quedan), { level: 9, mtime: new Date(2026, 0, 1) }));
}

export async function prepararPython() {
  const listo = join(destino, "listo");
  if (existsSync(listo) && readFileSync(listo, "utf8") === VERSION) return destino;
  if (!existsSync(pyodide) || !existsSync(compilados)) throw new Error("Falta Python: ejecuta npm install");
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  for (const nombre of NUCLEO) cpSync(join(pyodide, nombre), join(destino, nombre));

  const oficial = JSON.parse(readFileSync(join(pyodide, "pyodide-lock.json"), "utf8")), packages = {};
  const agregar = (name, version, imports, depends, datos) => {
    const file_name = name + "-" + version + "-py3-none-any.whl";
    writeFileSync(join(destino, file_name), datos);
    packages[name] = { name, version, file_name, install_dir: "site", sha256: huella(datos), imports, depends, package_type: "package", unvendored_tests: false };
  };
  for (const name of DE_PYODIDE) {
    const paquete = oficial.packages[name], datos = readFileSync(join(compilados, paquete.file_name));
    if (huella(datos) !== paquete.sha256) throw new Error("El paquete " + paquete.file_name + " no es el que publica Pyodide");
    const limpio = SOBRA[name] ? empaquetar(name, unzipSync(datos)) : datos;
    writeFileSync(join(destino, paquete.file_name), limpio);
    packages[name] = { ...paquete, sha256: huella(limpio) };
  }
  for (const [i, datos] of (await Promise.all(DE_PYPI.map(descargar))).entries()) {
    const { name, version, url } = DE_PYPI[i], modulo = name.replace(/-/g, "_");
    let archivos;
    if (url.endsWith(".whl")) archivos = unzipSync(datos);
    else {
      archivos = Object.fromEntries(Object.entries(abrirTar(datos)).filter(([ruta]) => ruta.startsWith(modulo + "/")));
      const info = modulo + "-" + version + ".dist-info/", texto = t => new TextEncoder().encode(t);
      archivos[info + "METADATA"] = texto("Metadata-Version: 2.1\nName: " + modulo + "\nVersion: " + version + "\n");
      archivos[info + "WHEEL"] = texto("Wheel-Version: 1.0\nRoot-Is-Purelib: true\nTag: py3-none-any\n");
      archivos[info + "entry_points.txt"] = texto("[pygal.maps]\nworld = pygal_maps_world.maps\n");
    }
    agregar(name, version, [modulo], DEPENDEN[name] || [], empaquetar(name, archivos));
  }
  writeFileSync(join(destino, "pyodide-lock.json"), JSON.stringify({ info: oficial.info, packages }));
  writeFileSync(listo, VERSION);
  return destino;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  await prepararPython();
  console.log("✓ vendor/python/ listo: Python completo y sus librerías");
}
