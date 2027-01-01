# Python en la app

Es CPython 3.14 compilado a WebAssembly por el proyecto [Pyodide](https://pyodide.org). No es una versión reducida: tiene la biblioteca estándar completa y las librerías del curso.

| Pieza | Qué hace |
|---|---|
| `scripts/python.mjs` | Arma `vendor/python/` al compilar. Comprueba la huella de cada paquete y quita lo que no se usa en un teléfono |
| `python-motor.js` | El intérprete, en un Worker. Ejecuta, prueba, dibuja y sugiere |
| `python.js` | Le pide cosas al motor, explica los errores y muestra gráficos, páginas y juegos |
| `exercises-python.js` | Los ejercicios, con cuatro clases de test (están al principio del archivo) |

`vendor/python/` no está en el repositorio. Después de clonar: `npm install && npm run python`. Para cambiar una versión, edita la lista de `scripts/python.mjs` y su `VERSION`.

## Cómo se comporta

- **Cada ejecución empieza de cero**: carpeta vacía, módulos propios y Django sin cargar. El intérprete sigue vivo, así que la segunda vez es rápida.
- **Varios archivos** en un mismo código: cada uno empieza con `# archivo: nombre.py`. Se ejecuta `main.py` o, si no está, el último.
- **`input()`** usa primero las líneas de «Entrada»; cuando se acaban, pregunta en la consola.
- **Gráficos**: aparecen con `plt.show()` o al guardar un `.png` o `.svg`.
- **pygame**: la ventana es un cuadro de la app, con botones para las flechas y el espacio. `display`, `event`, `time.Clock`, `key` y `mouse` están adaptados; lo demás es pygame tal cual. No hay sonido.
- **requests**: `https://api.practica.dev` es una API de práctica que responde siempre lo mismo, sin internet. Las demás direcciones salen a la red, si el servidor acepta pedidos desde una página.
- **Django** (`base: "django"`): un proyecto `config` con una app `diario`. Antes de ejecutar se crean las tablas en memoria. `from compila import ver` da una función que pide una página y la muestra.
- **Se detiene** si pasa 12 segundos sin dar señales. Cargar librerías no cuenta.
- `input()` en la consola y los juegos necesitan un navegador con JSPI (Chrome o WebView 137 o más nuevo). Sin eso, el resto funciona igual.

## Los textos

Las lecciones de `lecciones/py-*.md` salen de los temas de *Curso Intensivo de Python*, de Eric Matthes: del libro se toman el orden y los temas; el código, las preguntas y las palabras son propios. Al subirlas, `.github/workflows/enriquecer-ruta.yml` amplía las explicaciones con la IA de la app, sin tocar el código ni las preguntas, y vuelve a comprobarlo todo antes de guardarlo.
