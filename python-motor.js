/* El intérprete de Python de la app: CPython 3.14 completo (Pyodide) en un Worker.
   Lo usa python.js. Carga el núcleo al empezar y cada librería cuando el código la importa.
   Entre una ejecución y otra el intérprete sigue vivo, pero la carpeta de trabajo, los módulos
   de quien escribe y Django empiezan de cero. */
import { loadPyodide } from "./vendor/python/pyodide.mjs";

const MAX_LINES = 400;
let py, api, run = null, events = [], answer = null, shown = 0;

const send = (data, transfer) => self.postMessage(data, transfer || []);
function log(level, text) {
  if (!run) return;
  if (shown++ < MAX_LINES) send({ id: run.id, log: { level, text, test: run.test } });
  else if (shown === MAX_LINES + 1) send({ id: run.id, log: { level: "warn", text: "…se mostraron las primeras " + MAX_LINES + " líneas.", test: run.test } });
}
// Lo que Python puede pedirle a la app.
const puente = {
  log, test: i => { run.test = i; send({ id: run.id, alive: 0 }); },
  alive: ms => send({ id: run.id, alive: ms }), // cuánto puede pasar sin otra señal; 0, lo normal
  image: (mime, bytes, name) => send({ id: run.id, log: { level: "image", text: name ? "[gráfico: " + name + "]" : "[gráfico]", mime, bytes: bytes.slice(), test: run.test } }),
  page: (html, url, status) => send({ id: run.id, log: { level: "page", text: "[página " + url + ": " + status + "]", html, test: run.test } }),
  frame: (width, height, bytes) => { const copy = bytes.slice(); send({ id: run.id, frame: { width, height, pixels: copy.buffer } }, [copy.buffer]); },
  takeEvents: () => JSON.stringify(events.splice(0)),
  wait: ms => { send({ id: run.id, alive: 0 }); return new Promise(resolve => setTimeout(resolve, ms)); },
  ask: prompt => { send({ id: run.id, ask: prompt }); return new Promise(resolve => { answer = resolve; }); }
};

const BASE_PY = String.raw`
import ast, builtins, copy, io, json, math, os, random, shutil, sys, time, traceback, types, warnings
import _puente as app
from pyodide.ffi import run_sync, can_run_sync, to_js

CASA = "/home/curso"
SITIO = next(p for p in sys.path if p.endswith("site-packages"))
os.environ.update(DJANGO_ALLOW_ASYNC_UNSAFE="1", MPLBACKEND="module://_graficos", SDL_AUDIODRIVER="dummy", PYGAME_HIDE_SUPPORT_PROMPT="1", HOME="/home/curso")

class Estado:
    entrada = []; vivo = False; cuadros = 0; captura = None; teclas = set(); raton = (0, 0); botones = [False] * 3
E = Estado()

class Salida(io.TextIOBase):
    encoding = "utf-8"
    def __init__(self, nivel): self.nivel, self.resto = nivel, ""
    def writable(self): return True
    def isatty(self): return False
    def write(self, texto):
        if not isinstance(texto, str): raise TypeError("write() argument must be str, not " + type(texto).__name__)
        if E.captura is not None: E.captura.append(texto)
        self.resto += texto
        *lineas, self.resto = self.resto.split("\n")
        for l in lineas: app.log(self.nivel, l.split("\r")[-1])
        return len(texto)
    def soltar(self):
        resto, self.resto = self.resto, ""
        return resto
    def cerrar(self):
        if self.resto: app.log(self.nivel, self.soltar())
sys.stdout, sys.stderr = Salida("log"), Salida("log")

def pausa(segundos):
    if E.vivo and can_run_sync(): run_sync(app.wait(max(0, segundos * 1000)))
    else: _dormir(min(segundos, 0.02))
_dormir = time.sleep
time.sleep = pausa

def pedir(mensaje=""):
    # Lo que ya estaba escrito en la línea y la pregunta van juntos, como en una terminal.
    antes = sys.stdout.soltar() + str(mensaje)
    if E.entrada: valor = E.entrada.pop(0)
    elif E.vivo and can_run_sync(): valor = str(run_sync(app.ask(antes)))
    else: raise EOFError("input() no tiene más datos")
    for linea in (antes + valor).split("\n"): app.log("log", linea)
    return valor
builtins.input = pedir

open(SITIO + "/_graficos.py", "w").write('''
import io
from matplotlib.backend_bases import FigureManagerBase as FigureManager
from matplotlib.backends.backend_agg import FigureCanvasAgg as FigureCanvas
def show(*args, **kwargs):
    import _puente as app
    import matplotlib.pyplot as plt
    from pyodide.ffi import to_js
    for numero in plt.get_fignums():
        figura, datos = plt.figure(numero), io.BytesIO()
        figura.savefig(datos, format="png", dpi=150 if figura.get_figwidth() < 12 else 80)
        app.image("image/png", to_js(datos.getvalue()), "")
        plt.close(figura)
''')
open(SITIO + "/compila.py", "w").write('''
"""Lo que agrega la app Compila para practicar."""
def ver(url, usuario=None):
    """Pide una página de tu proyecto de Django y la muestra."""
    import _puente as app
    from django.test import Client
    cliente = Client()
    if usuario: cliente.force_login(usuario)
    respuesta = cliente.get(url, follow=True)
    app.page(respuesta.content.decode(), url, respuesta.status_code)
    return respuesta
''')

# ===== pygame: la ventana es un cuadro de la app =====
def preparar_pygame():
    import pygame
    E.teclas, E.raton, E.botones, E.cuadros, E.reloj = set(), (0, 0), [False] * 3, 0, False
    if hasattr(pygame, "_compila"): return
    pygame._compila = True
    leer = pygame.event.get
    def llegan():
        for e in json.loads(app.takeEvents()):
            if e["tipo"] in ("KEYDOWN", "KEYUP"):
                tecla = getattr(pygame, e["tecla"], 0)
                pygame.event.post(pygame.event.Event(getattr(pygame, e["tipo"]), key=tecla, mod=0, unicode=e.get("letra", ""), scancode=0))
            else:
                E.raton = (e["x"], e["y"])
                datos = {"pos": E.raton}
                if e["tipo"] == "MOUSEMOTION": datos.update(rel=(0, 0), buttons=tuple(map(int, E.botones)))
                else: datos.update(button=1)
                pygame.event.post(pygame.event.Event(getattr(pygame, e["tipo"]), **datos))
    def get(*args, **kwargs):
        llegan()
        lista = leer(*args, **kwargs)
        for e in lista:
            if e.type == pygame.KEYDOWN: E.teclas.add(e.key)
            elif e.type == pygame.KEYUP: E.teclas.discard(e.key)
            elif e.type in (pygame.MOUSEBUTTONDOWN, pygame.MOUSEBUTTONUP) and 1 <= e.button <= 3: E.botones[e.button - 1] = e.type == pygame.MOUSEBUTTONDOWN
        return lista
    class Teclas:
        def __getitem__(self, tecla): return tecla in E.teclas
    class Reloj:
        def __init__(self): self.antes, self.paso = time.perf_counter(), 0
        def tick(self, fps=0):
            E.reloj = True
            ahora = time.perf_counter()
            if E.vivo: pausa(max(0, (1 / fps if fps else 0) - (ahora - self.antes)))
            ahora = time.perf_counter()
            self.paso = round((ahora - self.antes) * 1000) if E.vivo else round(1000 / (fps or 60))
            self.antes = ahora
            return self.paso
        tick_busy_loop = tick
        def get_time(self): return self.paso
        get_rawtime = get_time
        def get_fps(self): return 1000 / self.paso if self.paso else 0.0
    def cuadro(*args, **kwargs):
        ventana = pygame.display.get_surface()
        if ventana is None: raise pygame.error("video system not initialized")
        E.cuadros += 1
        if E.vivo:
            app.frame(*ventana.get_size(), to_js(pygame.image.tobytes(ventana, "RGBA")))
            pausa(0 if E.reloj else 1 / 60)
        elif E.cuadros == 300: pygame.event.post(pygame.event.Event(pygame.QUIT))
        elif E.cuadros > 400: raise SystemExit
    def espera(ms):
        pausa(ms / 1000)
        return ms
    pygame.event.get, pygame.event.pump = get, lambda: [pygame.event.post(e) for e in get()] and None
    pygame.display.flip = pygame.display.update = cuadro
    pygame.time.Clock, pygame.time.wait, pygame.time.delay = Reloj, espera, espera
    pygame.key.get_pressed = Teclas
    pygame.mouse.get_pos = lambda: E.raton
    pygame.mouse.get_pressed = lambda *a: tuple(E.botones)

# ===== requests: una API de práctica, siempre igual y sin internet =====
REPOS = [{"id": i + 1, "name": n, "owner": {"login": d}, "stargazers_count": e, "language": l, "description": t, "html_url": "https://api.practica.dev/repos/" + str(i + 1)} for i, (n, d, e, l, t) in enumerate([
    ("recetario", "ana", 4210, "Python", "Recetas con sus ingredientes"), ("clima-cli", "leo", 3875, "Python", "El tiempo, en la terminal"),
    ("tableros", "ana", 2960, "JavaScript", "Tableros para equipos"), ("pixelario", "eva", 1804, "Python", None),
    ("rutas", "iván", 950, "Java", "Rutas de transporte"), ("ajedrez", "sol", 412, "Python", "Un tablero que juega solo")])]
NOTICIAS = {101: ("Python cumple años", 87, 40), 102: ("Una base de datos en un archivo", 152, 98), 103: ("Cómo leer un error", 45, 12)}
def preparar_requests():
    import requests
    from urllib.parse import urlsplit, parse_qsl
    if hasattr(requests, "_compila"): return
    requests._compila = True
    class Practica(requests.adapters.BaseAdapter):
        def close(self): pass
        def send(self, pedido, **resto):
            partes = urlsplit(pedido.url)
            q, ruta = dict(parse_qsl(partes.query)), [p for p in partes.path.split("/") if p]
            estado, datos = 404, {"message": "No existe"}
            if ruta == ["repos"]:
                lista = [r for r in REPOS if q.get("language", r["language"]).lower() == r["language"].lower()]
                if q.get("sort") == "stars": lista.sort(key=lambda r: -r["stargazers_count"])
                estado, datos = 200, {"total_count": len(lista), "incomplete_results": False, "items": lista[:int(q.get("per_page", 30))]}
            elif ruta[:1] == ["repos"] and len(ruta) == 2 and ruta[1].isdigit() and 1 <= int(ruta[1]) <= len(REPOS): estado, datos = 200, REPOS[int(ruta[1]) - 1]
            elif ruta == ["limite"]: estado, datos = 200, {"resources": {"search": {"limit": 10, "remaining": 8, "reset": 1767225600}}}
            elif ruta == ["noticias"]: estado, datos = 200, list(NOTICIAS)
            elif ruta[:1] == ["noticias"] and len(ruta) == 2 and ruta[1].isdigit() and int(ruta[1]) in NOTICIAS:
                titulo, puntos, comentarios = NOTICIAS[int(ruta[1])]
                estado, datos = 200, {"id": int(ruta[1]), "title": titulo, "score": puntos, **({"descendants": comentarios} if comentarios > 20 else {})}
            r = requests.Response()
            r.status_code, r.url, r.request, r.encoding, r.reason = estado, pedido.url, pedido, "utf-8", "OK" if estado == 200 else "Not Found"
            r.headers["Content-Type"] = "application/json"
            r.raw = io.BytesIO(json.dumps(datos, ensure_ascii=False).encode())
            return r
    original = requests.Session.__init__
    def init(self):
        original(self)
        self.mount("https://api.practica.dev", Practica())
    requests.Session.__init__ = init

# ===== Django: un proyecto ya creado =====
DJANGO = {
"config/__init__.py": "", "diario/__init__.py": "", "diario/models.py": "",
"config/settings.py": '''SECRET_KEY = "solo-para-practicar"
DEBUG = True
ALLOWED_HOSTS = ["*"]
INSTALLED_APPS = [
    "django.contrib.admin", "django.contrib.auth", "django.contrib.contenttypes",
    "django.contrib.sessions", "django.contrib.messages", "django.contrib.staticfiles",
    "diario",
]
MIDDLEWARE = [
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
]
ROOT_URLCONF = "config.urls"
TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates", "DIRS": [], "APP_DIRS": True,
    "OPTIONS": {"context_processors": [
        "django.template.context_processors.request",
        "django.contrib.auth.context_processors.auth",
        "django.contrib.messages.context_processors.messages",
    ]},
}]
DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]  # rápido: solo para practicar
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
LANGUAGE_CODE = "es"
USE_TZ = True
STATIC_URL = "static/"
LOGIN_URL = "/entrar/"
LOGIN_REDIRECT_URL = "/"
''',
"config/urls.py": '''from django.contrib import admin
from django.urls import path

urlpatterns = [path("admin/", admin.site.urls)]
'''}
def preparar_django():
    import logging
    os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings"
    import django
    from django.core.management import call_command
    django.setup()
    logging.disable(logging.ERROR)
    call_command("migrate", run_syncdb=True, verbosity=0)

# ===== Ejecutar =====
FIJOS = dict(vars(builtins))
DE_CERO = ("django", "asgiref", "config", "diario")
def limpiar(usa):
    for nombre, modulo in list(sys.modules.items()):
        if nombre.split(".")[0] in DE_CERO or str(getattr(modulo, "__file__", None) or "").startswith(CASA): del sys.modules[nombre]
    vars(builtins).update(FIJOS)
    os.chdir("/")
    shutil.rmtree(CASA, ignore_errors=True)
    os.makedirs(CASA)
    os.chdir(CASA)
    if CASA not in sys.path: sys.path.insert(0, CASA)
    sys.path_importer_cache.pop(CASA, None)
    sys.argv = ["main.py"]
    sys.stdout.resto = sys.stderr.resto = ""
    E.captura = None
    random.seed()
    warnings.simplefilter("ignore", DeprecationWarning)  # los de las librerías, que no dependen de quien escribe
    if "matplotlib.pyplot" in sys.modules:
        sys.modules["matplotlib.pyplot"].close("all")
        sys.modules["matplotlib"].rcdefaults()
    if "unittest" in usa:
        import unittest.runner
        unittest.runner.time = types.SimpleNamespace(perf_counter=lambda: 0.0)  # «Ran 2 tests in 0.000s», siempre igual

def escribir(archivos):
    for nombre, texto in archivos.items():
        ruta = os.path.join(CASA, nombre)
        os.makedirs(os.path.dirname(ruta), exist_ok=True)
        with open(ruta, "w", encoding="utf-8") as f: f.write(texto)

def explicar(error):
    corto = lambda ruta: ruta[len(CASA) + 1:] if str(ruta).startswith(CASA) else ""
    datos = {"tipo": type(error).__name__, "mensaje": str(error)}
    if isinstance(error, SyntaxError) and (corto(error.filename) or not error.filename): datos.update(mensaje=error.msg, archivo=corto(error.filename), linea=error.lineno)
    else:
        for cuadro in traceback.extract_tb(error.__traceback__):
            if corto(cuadro.filename): datos.update(archivo=corto(cuadro.filename), linea=cuadro.lineno)
    if isinstance(error, (AttributeError, NameError, ImportError)):  # «Did you mean…?» lo agrega el traceback
        final = list(traceback.TracebackException.from_exception(error).format_exception_only())[-1].strip()
        datos["mensaje"] = final.split(": ", 1)[-1]
    return datos

def cambiar_datos(codigo, datos):
    # Un programa sin funciones se prueba con otros valores en sus primeras variables.
    arbol, faltan = ast.parse(codigo), dict(datos)
    for paso in arbol.body:
        destino = paso.targets[0] if isinstance(paso, ast.Assign) and len(paso.targets) == 1 else paso.target if isinstance(paso, ast.AnnAssign) else None
        if isinstance(destino, ast.Name) and destino.id in faltan:
            paso.value = ast.copy_location(ast.parse(repr(faltan.pop(destino.id)), mode="eval").body, paso)
            ast.fix_missing_locations(paso)
    if faltan: raise NameError("name '" + next(iter(faltan)) + "' is not defined")
    return arbol

def programa(nombre, datos=None):
    modulo = types.ModuleType("__main__")
    modulo.__file__ = nombre
    sys.modules["__main__"] = modulo
    with open(os.path.join(CASA, nombre), encoding="utf-8") as f: codigo = f.read()
    try: exec(compile(cambiar_datos(codigo, datos) if datos else codigo, CASA + "/" + nombre, "exec"), vars(modulo))
    except SystemExit: pass
    return vars(modulo)

def plano(v):
    if isinstance(v, (list, tuple)): return [plano(x) for x in v]
    if isinstance(v, (set, frozenset)):
        try: return [plano(x) for x in sorted(v)]
        except TypeError: return [plano(x) for x in v]
    if isinstance(v, dict): return {str(k): plano(x) for k, x in v.items()}
    return v if v is None or isinstance(v, (bool, int, float, str)) else repr(v)
def igual(a, b):
    if isinstance(a, bool) or isinstance(b, bool) or a is None or b is None: return a is b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)): return a == b or math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-12)
    if type(a) is not type(b): return False
    if isinstance(a, list): return len(a) == len(b) and all(map(igual, a, b))
    if isinstance(a, dict): return a.keys() == b.keys() and all(igual(a[k], b[k]) for k in a)
    return a == b
renglones = lambda texto: "\n".join(l.rstrip() for l in str(texto).strip().split("\n"))

def probar(test, fn, espacio, principal):
    if "args" in test:
        args = copy.deepcopy(test["args"])
        valor = espacio[fn](*args)
        ok = igual(plano(valor), test["expected"])
        return {"ok": ok, "actual": repr(valor), "want": repr(test["expected"]), "value": plano(valor), "noReturn": valor is None and not ok, "mutated": args != test["args"]}
    E.captura = []
    try:
        if "stdin" in test or "datos" in test:
            E.entrada = list(test.get("stdin", []))
            programa(principal, test.get("datos"))
        else: exec(compile(test["run"], "<test>", "exec"), espacio)
        sale = renglones("".join(E.captura))
    except SystemExit: sale = renglones("".join(E.captura))
    finally: E.captura = None
    sys.stdout.cerrar()
    return {"ok": sale == renglones(test["expected"]), "actual": sale or "nada", "want": str(test["expected"])}

def ejecutar(pedido):
    p = json.loads(pedido)
    limpiar(p["usa"])
    E.vivo, E.entrada, E.cuadros = p["vivo"], p["stdin"], 0
    escribir({**(DJANGO if p["base"] == "django" else {}), **p["archivos"]})
    antes = {f for c, _, fs in os.walk(CASA) for f in (os.path.join(c, x) for x in fs)}
    salida = {"status": "done", "rows": None}
    try:
        # En un teléfono, la primera vez que se carga una librería tarda varios segundos.
        app.alive(60000)
        for libreria in ("numpy", "matplotlib.pyplot", "pygal"):
            if libreria.split(".")[0] in p["usa"]: __import__(libreria)
        if "pygame" in p["usa"]: preparar_pygame()
        if "requests" in p["usa"]: preparar_requests()
        if p["base"] == "django": preparar_django()
        app.alive(0)
        # Un programa que se prueba con varias entradas solo se ejecuta en sus tests.
        espacio = {} if p["tests"] and all("stdin" in t or "datos" in t for t in p["tests"]) else programa(p["principal"])
        sys.stdout.cerrar(); sys.stderr.cerrar()
        if p["tests"]:
            if p["fn"] and not callable(espacio.get(p["fn"])): salida["status"] = "missing"
            else:
                salida["rows"] = []
                for i, test in enumerate(p["tests"]):
                    app.test(i)
                    try: salida["rows"].append(probar(test, p["fn"], espacio, p["principal"]))
                    except BaseException as error: salida["rows"].append({"ok": False, "error": explicar(error)})
    except BaseException as error:
        sys.stdout.cerrar(); sys.stderr.cerrar()
        salida.update(status="load-error", error=explicar(error))
    for carpeta, _, nombres in os.walk(CASA):
        for nombre in sorted(nombres):
            ruta, tipo = os.path.join(carpeta, nombre), {"svg": "image/svg+xml", "png": "image/png"}.get(nombre.rsplit(".", 1)[-1])
            if tipo and ruta not in antes and not p["tests"]:
                with open(ruta, "rb") as f: app.image(tipo, to_js(f.read()), ruta[len(CASA) + 1:])
    return json.dumps(salida)

# ===== Sugerencias del editor, con jedi =====
def sugerir(codigo, linea, columna):
    import jedi
    clases = {"function": "call", "class": "type", "module": "module", "keyword": "control", "param": "param", "property": "prop", "instance": "variable", "statement": "variable"}
    lista = []
    for c in jedi.Script(codigo, path=CASA + "/main.py").complete(linea, columna):
        nombre = c.name_with_symbols
        if nombre.startswith("__") and not codigo.split("\n")[linea - 1][:columna].endswith("_"): continue
        lista.append({"label": nombre, "kind": clases.get(c.type, "variable")})
        if len(lista) == 120: break
    return json.dumps(lista)
def firma(codigo, linea, columna):
    import jedi
    firmas = jedi.Script(codigo, path=CASA + "/main.py").get_signatures(linea, columna)
    if not firmas: return "null"
    f = firmas[0]
    return json.dumps({"name": f.name, "parameters": [p.to_string() for p in f.params], "active": f.index if f.index is not None else len(f.params)})
`;

const EXTRA = [[/\bpygal(?:\.maps\.world|_maps_world)\b/, "pygal-maps-world"]];

async function start() {
  const indexURL = new URL("./vendor/python/", import.meta.url).href;
  py = await loadPyodide({ indexURL, packageBaseUrl: indexURL, stdout() {}, stderr() {} });
  py.registerJsModule("_puente", puente);
  api = py.runPython(BASE_PY + "\n(ejecutar, sugerir, firma)");
}
/* El pygame de Pyodide dibuja en un canvas de la página. Aquí no hay página: se le da uno que no
   se ve y lo poco que pregunta sobre la pantalla; cada cuadro se copia a la app (puente.frame). */
function giveScreen() {
  if (self.screen) return;
  const canvas = new OffscreenCanvas(360, 420);
  Object.assign(canvas, { style: { setProperty() {}, removeProperty() {} }, id: "canvas", focus() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: canvas.width, height: canvas.height }) });
  self.screen = { width: 1280, height: 800, availWidth: 1280, availHeight: 800 };
  self.devicePixelRatio = 1;
  self.document = { title: "", body: { style: {} }, querySelector: () => canvas, getElementById: () => canvas, createElement: () => new OffscreenCanvas(1, 1), addEventListener() {}, removeEventListener() {}, hidden: false };
  self.window = self;
  self.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  py.canvas.setCanvas2D(canvas);
}
const ready = start();
ready.then(() => send({ ready: true }), error => send({ broken: String(error && error.message || error) }));

const quiet = { messageCallback() {}, errorCallback() {} };
async function execute({ id, files, stdin = "", fn = "", tests = null, base = "", live = false }) {
  run = { id, test: -1 };
  shown = 0;
  events = [];
  const all = Object.values(files).join("\n") + "\n" + (tests || []).map(t => t.run || "").join("\n");
  const uses = (base === "django" ? "import django\n" : "") + all;
  const needed = EXTRA.filter(([pattern]) => pattern.test(all)).map(([, name]) => name);
  await py.loadPackagesFromImports(uses.replace(/^\s*from\s+\./gm, "#"), quiet).catch(() => {}); // un error de sintaxis se explica al ejecutar
  // Un fallo de sintaxis impide leer los import: se buscan a mano.
  for (const [, name] of uses.matchAll(/^\s*(?:import|from)\s+(pygame|matplotlib|pygal|requests|django|numpy)\b/gm)) needed.push(name === "pygame" ? "pygame-ce" : name);
  if (needed.length) await py.loadPackage([...new Set(needed)], quiet);
  if (/\bpygame\b/.test(uses)) giveScreen();
  const names = Object.keys(files);
  const ask = JSON.stringify({
    archivos: files, principal: names.includes("main.py") ? "main.py" : names.filter(n => n.endsWith(".py")).at(-1) || "main.py",
    stdin: stdin ? String(stdin).replace(/\r/g, "").replace(/\n$/, "").split("\n") : [], fn, tests, base, vivo: !!live && !tests, usa: ["pygame", "requests", "unittest", "numpy", "matplotlib", "pygal"].filter(n => new RegExp("\\b" + n + "\\b").test(uses))
  });
  const main = api.get(0);
  const out = await (main.callPromising && self.WebAssembly.Suspending ? main.callPromising(ask) : main(ask));
  return JSON.parse(out);
}

self.onmessage = async ({ data }) => {
  if (data.event) { events.push(data.event); return; }
  if ("answer" in data) { if (answer) { const reply = answer; answer = null; reply(data.answer); } return; }
  const { id } = data;
  try {
    await ready;
    if (data.complete || data.signature) {
      if (run) return send({ id, result: null });
      await py.loadPackagesFromImports(data.code.split("\n").filter(l => /^\s*(?:import|from)\s+\w/.test(l)).map(l => l.trim()).join("\n") + "\nimport jedi", quiet).catch(() => py.loadPackage("jedi", quiet));
      const lines = data.code.slice(0, data.pos).split("\n");
      return send({ id, result: JSON.parse(api.get(data.complete ? 1 : 2)(data.code, lines.length, lines.at(-1).length)) });
    }
    const result = await execute(data);
    run = null;
    send({ id, result });
  } catch (error) {
    run = null;
    send({ id, result: { status: "crash", message: String(error && error.message || error).split("\n").filter(Boolean).slice(-1)[0] || "" } });
  }
};
