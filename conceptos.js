"use strict";
/* Qué se practica en cada ejercicio, con más detalle que los temas de la ruta. Lo usa elegir.js
   para que «Hoy» repase lo que ya viste con otro ejercicio, en lugar de repetir el mismo.
   Cada ejercicio lleva de 1 a 3 conceptos, del más importante al menos. Una variante
   (variantes.js) tiene los de su original. Los de exercises-ia.js pueden traer los suyos en
   el campo conceptos. "npm run conceptos" comprueba que no falte ninguno. */

const CONCEPTOS = Object.fromEntries(`
html-encabezados|títulos y párrafos
html-texto|dar importancia a un texto
html-listas|listas
html-anidar|poner una etiqueta dentro de otra
html-enlaces|enlaces
html-imagenes|imágenes con su descripción
html-secciones|las partes de una página
html-botones|botones y enlaces
html-campos|campos con su etiqueta
html-validar|validar un formulario
html-opciones|grupos de opciones
css-selectores|selectores
css-clases|clases de CSS
css-dentro|elegir lo que está dentro de otro elemento
css-caja|relleno, borde y margen
css-ancho|controlar el ancho
css-tipografia|un texto fácil de leer
css-variables|variables de CSS
css-flex|flexbox
css-centrar|centrar
css-crecer|repartir el espacio libre
css-grid|grid
css-grid-auto|columnas que se acomodan solas
css-media|adaptar la página a la pantalla
css-fluido|imágenes que se adaptan
css-desborde|contenido que se sale
css-transiciones|transiciones
css-foco|el foco del teclado
operadores|operadores y cuentas
redondear|redondear números
resto|el resto de la división
condiciones|condiciones
bucles|bucles
acumular|acumular un resultado
buscar|buscar en una lista
mayor-menor|el mayor y el menor
recursion|recursión
callbacks|funciones que reciben funciones
devolver-funciones|funciones que devuelven funciones
closures|closures
arrays-map|map
arrays-filter|filter
arrays-reduce|reduce
arrays-sort|sort
arrays-trozos|cortar y unir arrays
arrays-anidados|arrays dentro de arrays
destructuring|destructuring
valores-por-defecto|valores por defecto
objetos-contar|contar con un objeto
objetos-agrupar|agrupar con un objeto
objetos-recorrer|recorrer un objeto
objetos-copiar|copiar y comparar objetos
inmutables|cambiar sin modificar el original
textos-recorrer|recorrer un texto
textos-separar|separar y unir textos
textos-limpiar|limpiar un texto
set|Set
map|Map
pilas|pilas
dos-punteros|recorrer con dos índices
ventana|ventana deslizante
mitades|descartar la mitad en cada paso
grafos|recorrer conexiones
clases|clases
privados|datos privados
herencia|herencia
lanzar-errores|lanzar errores
atrapar-errores|try y catch
finally|finally
dato-que-falta|datos que pueden faltar
regex|expresiones regulares
regex-grupos|grupos en una expresión regular
regex-avanzadas|condiciones en una expresión regular
promesas|promesas
async-await|async y await
promesas-juntas|varias promesas a la vez
temporizadores|temporizadores
dom-cambiar|cambiar la página
dom-crear|crear elementos
eventos|eventos
eventos-subir|eventos que suben
eventos-gestos|teclado y gestos
dom-formularios|leer un formulario
dom-validar|validar con JavaScript
fetch|pedir datos con fetch
guardar|guardar en el navegador
json|JSON
convertir|convertir tipos
this|this
prototipos|prototipos
componer|unir funciones
estado|guardar un estado
iteradores|generadores
switch|switch y do…while
propiedades|propiedades que calculan o avisan
canvas|dibujar en un canvas
animar|animaciones
leer-archivos|archivos en la página
direcciones|direcciones y sus parámetros
historial|el botón Atrás
scroll|reaccionar al scroll
cancelar|cancelar pedidos
cookies|cookies
tiempo-real|datos en tiempo real
fechas|fechas
escribir-tests|escribir tests
ts-basicos|tipos de parámetros y resultados
ts-undefined|resultados que pueden faltar
ts-objetos|interfaces
ts-readonly|datos de solo lectura
ts-uniones|uniones
ts-literales|tipos literales
ts-discriminadas|uniones con una propiedad en común
ts-opcionales|parámetros opcionales
ts-funciones|tipar funciones que se reciben
ts-tuplas|tuplas
ts-enums|enums
ts-as-const|tipos a partir de valores
ts-genericos|genéricos
ts-keyof|keyof
ts-guards|estrechar un tipo
ts-never|cubrir todos los casos
ts-clases|clases con tipos
ts-contratos|cumplir una interfaz
ts-utility|Partial, Pick y Omit
ts-record|Record
ts-mapeados|tipos mapeados
ts-condicionales|tipos condicionales
ts-sobrecargas|sobrecargas
ts-decoradores|decoradores
rx-jsx|JSX
rx-props|props
rx-children|children
rx-condicional|mostrar según una condición
rx-estado|useState
rx-estado-derivado|calcular en lugar de guardar
rx-estado-objetos|objetos y arrays en el estado
rx-listas|listas con key
rx-formularios|campos controlados
rx-subir-estado|subir el estado
rx-efectos|useEffect
rx-limpieza|limpiar un efecto
rx-fetch|pedir datos en React
rx-ref|useRef
rx-reducer|useReducer
rx-contexto|contexto
rx-hooks|hooks propios
rx-patrones|componentes flexibles
rx-errores|límites de error
rx-tipos|props con TypeScript
rx-por-dentro|cómo dibuja React
rx-carga|descargar componentes al usarlos
rx-librerias|usar librerías ajenas en React
node-argumentos|argumentos de la terminal
node-entorno|variables de entorno
node-leer|leer archivos
node-escribir|escribir archivos
node-carpetas|carpetas y rutas
node-servidor|un servidor web
node-api|una API
node-seguridad|rutas seguras
node-paquetes|versiones y paquetes
node-streams|leer y escribir por partes
sql-select|elegir columnas y filas
sql-orden|ordenar y limitar
sql-distinct|quitar repetidos
sql-filtros|filtros combinados
sql-null|datos vacíos
sql-textos|textos y fechas en SQL
sql-agrupar|agrupar y resumir
sql-having|filtrar grupos
sql-case|CASE
sql-join|unir tablas
sql-left-join|encontrar lo que falta
sql-conjuntos|unir resultados
sql-autounion|unir una tabla consigo misma
sql-insertar|agregar filas
sql-actualizar|cambiar filas
sql-borrar|borrar filas
sql-transacciones|transacciones
sql-subconsultas|subconsultas
sql-ventanas|funciones de ventana
sql-crear|crear tablas
sql-reglas|reglas en una tabla
sql-alter|cambiar una tabla
sql-disenar|diseñar tablas
sql-vistas|vistas
sql-desde-js|SQL desde JavaScript
sql-todos|comparar con todos los de una lista
sql-ids|ids que pone la base
sql-cascada|qué se borra con cada cosa
leer-codigo|leer código ajeno
depurar|encontrar un error
simplificar|simplificar código
git-guardar|guardar versiones
git-historial|leer el historial
git-deshacer|deshacer cambios
git-ramas|ramas
git-conflictos|resolver conflictos
git-remoto|trabajar con el servidor
git-ordenar|un historial claro
ja-imprimir|imprimir en Java
ja-bucles|condiciones y bucles en Java
ja-numeros|números en Java
ja-switch|switch con flechas
ja-metodos|métodos en Java
ja-arrays|arrays en Java
ja-listas|listas en Java
ja-textos|textos en Java
ja-clases|clases en Java
ja-static|static
ja-encapsular|encapsular
ja-herencia|herencia en Java
ja-interfaces|interfaces en Java
ja-mapas|mapas en Java
ja-ordenar|ordenar en Java
ja-genericos|genéricos en Java
ja-lambdas|lambdas
ja-streams|streams
ja-agrupar|agrupar con streams
ja-excepciones|excepciones
ja-archivos|archivos en Java
ja-hilos|hilos
ja-records|records
ja-enums|enums en Java
ja-eventos|avisar de un cambio
ja-pilas|pilas y colas en Java
ja-comodines|límites y comodines en genéricos
ja-red|programas que hablan por la red
ja-dibujar|calcular un dibujo en Java
ja-proyecto|organizar y probar un proyecto en Java
py-programa|ejecutar un programa
py-errores-leer|leer un error de Python
py-textos|textos de Python
py-trozos|trozos de una lista o un texto
py-numeros|cuentas y restos en Python
py-convertir|convertir textos en números
py-listas|listas de Python
py-ordenar|ordenar en Python
py-for|recorrer con for en Python
py-acumular|juntar o contar resultados
py-comprension|crear una lista en una línea
py-comparar|comparar y unir condiciones
py-if|decidir con if en Python
py-dict|diccionarios
py-dict-recorrer|recorrer diccionarios y sets
py-anidar|datos dentro de datos
py-input|preguntar con input
py-while|repetir con while en Python
py-def|funciones de Python
py-return|devolver resultados
py-args|argumentos sin límite
py-modulos|módulos de Python
py-estandar|la biblioteca estándar de Python
py-clases|clases de Python
py-herencia|herencia en Python
py-archivos|leer y escribir archivos en Python
py-excepciones|excepciones de Python
py-json|guardar datos con json
py-tests|tests con unittest
py-pygame|juegos con pygame
py-matplotlib|gráficos con matplotlib
py-azar|datos al azar
py-pygal|gráficos con pygal
py-csv|leer archivos CSV
py-fechas|fechas de Python
py-apis|pedir datos a una API
py-django|sitios con Django
bash-archivos|carpetas y archivos en la terminal
bash-ver|mirar archivos en la terminal
bash-comodines|comodines y nombres de archivo
bash-permisos|permisos de un archivo
bash-tuberias|unir comandos con tuberías
bash-salidas|guardar salidas y errores
bash-grep|buscar con grep
bash-sed|cambiar textos con sed
bash-awk|columnas con awk
bash-ordenar|ordenar y contar líneas
bash-find|buscar archivos con find
bash-jq|leer JSON con jq
bash-argumentos|datos que recibe un guion
bash-variables|variables de Bash
bash-recortes|recortar textos en Bash
bash-cuentas|cuentas en Bash
bash-if|decidir en Bash
bash-case|elegir con case
bash-for|repetir con for en Bash
bash-while|repetir con while en Bash
bash-funciones|funciones de Bash
bash-arrays|listas de Bash
bash-seguro|guiones que no fallan en silencio
bash-tar|empaquetar y respaldar
`.trim().split("\n").map(line => line.split("|")));

// ejercicio: conceptos
const CONCEPTOS_DE = Object.fromEntries(`
html-presentacion: html-encabezados html-texto
html-lista: html-listas
html-anidar: html-anidar html-listas
html-enlace: html-enlaces
html-imagen: html-imagenes
html-pagina: html-secciones
html-articulo: html-secciones html-imagenes
html-boton: html-botones
html-campo: html-campos
html-registro: html-validar html-campos
html-opciones: html-opciones html-campos
css-colores: css-selectores
css-clase: css-clases css-selectores
css-dentro: css-dentro css-selectores
css-tarjeta: css-caja
css-ancho-total: css-ancho css-caja
css-centrar-columna: css-ancho css-centrar
css-lectura: css-tipografia
css-variables: css-variables
css-menu: css-flex
css-centrar: css-centrar css-flex
css-buscador: css-crecer css-flex
css-dos-columnas: css-grid
css-galeria: css-grid-auto css-grid
css-lateral: css-grid
css-media: css-media
css-imagen: css-fluido css-ancho
css-desborde: css-desborde css-ancho
css-boton-vivo: css-transiciones
css-foco: css-foco
temperatura: operadores
intercambiar: destructuring
dividir-cuenta: redondear operadores
suma-digitos: textos-recorrer acumular convertir
dias-entre: fechas redondear
suma-pares: acumular bucles resto
bisiesto: condiciones resto
fizzbuzz: condiciones bucles resto
numero-mayor: mayor-menor bucles
buscar-indice: buscar bucles
factorial: acumular bucles
rango: mayor-menor bucles
segundo-mayor: mayor-menor bucles
aplicar-operacion: callbacks
contador: closures devolver-funciones
mi-map: callbacks bucles
componer: componer devolver-funciones
memoizar: closures devolver-funciones map
filtrar-positivos: arrays-filter
suma-cuadrados: arrays-reduce acumular
promedio: arrays-reduce acumular
sin-duplicados: set
aplanar: arrays-anidados bucles
ordenar-longitud: arrays-sort inmutables
interseccion: set arrays-filter
rotar-array: arrays-trozos resto
mover-ceros: arrays-filter arrays-trozos
aplanar-profundo: recursion arrays-anidados
rotar-matriz: arrays-anidados bucles
presentar: destructuring valores-por-defecto
frecuencia: objetos-contar bucles
pares-impares: objetos-agrupar bucles resto
carrito: arrays-reduce valores-por-defecto destructuring
invertir-objeto: objetos-recorrer destructuring
agrupar-por: objetos-agrupar bucles
clonar: objetos-copiar recursion
contar-vocales: textos-recorrer acumular
invertir-texto: textos-separar
contar-palabras: textos-separar textos-limpiar
es-palindromo: textos-limpiar textos-separar
capitalizar: textos-separar arrays-map
anagrama: textos-limpiar arrays-sort
primera-no-repetida: objetos-contar textos-recorrer
slug: textos-limpiar regex
comprimir: textos-recorrer bucles
romanos: textos-recorrer acumular objetos-contar
cesar: textos-recorrer resto
diferencia: set arrays-filter
mas-frecuente: map mayor-menor
cache-lru: map closures
es-primo: bucles resto
fibonacci: bucles acumular
mcd: resto bucles
parentesis: pilas textos-recorrer
dos-sumas: map buscar
busqueda-binaria: mitades buscar
fusionar: dos-punteros bucles
suma-maxima: acumular mayor-menor
sin-repetir: ventana set
permutaciones: recursion textos-recorrer
cuenta-atras: recursion
contar-archivos: recursion objetos-recorrer
combinaciones: recursion arrays-trozos
clase-rectangulo: clases
clase-pila: clases pilas
clase-cuenta: privados clases lanzar-errores
clase-animales: herencia clases
dividir: lanzar-errores condiciones
leer-ciudad: dato-que-falta
parsear-json: atrapar-errores json
validar-edad: lanzar-errores condiciones
con-limpieza: finally atrapar-errores
validar-todos: atrapar-errores bucles
error-propio: herencia lanzar-errores
es-pin: regex
hashtags: regex-grupos regex
ocultar-correo: regex-grupos regex
esperar: promesas temporizadores
nombre-async: async-await atrapar-errores
en-orden: async-await bucles
solo-exitosos: promesas-juntas async-await
cargar-todos: promesas-juntas async-await
reintentar: async-await atrapar-errores bucles
tiempo-limite: promesas-juntas temporizadores
en-tandas: promesas-juntas async-await arrays-trozos
dom-saludo: dom-cambiar
dom-contador: eventos dom-cambiar
dom-letras: eventos dom-cambiar
dom-lista: dom-crear
dom-formulario: dom-validar eventos
dom-filtrar: dom-cambiar eventos
dom-pestanas: eventos dom-cambiar
dom-tabla: dom-crear acumular
dom-delegacion: eventos-subir dom-crear
dom-cargar: fetch dom-crear finally
a-numero: convertir textos-limpiar
sumar-mezcla: convertir acumular
una-vez: closures devolver-funciones
atar: this devolver-funciones
contar-seguro: prototipos map
saltos-cadena: prototipos bucles
cambiar-dentro: inmutables objetos-copiar
tubo-de-pasos: componer arrays-reduce
tienda-de-estado: estado closures
generar-rango: iteradores
tomar: iteradores bucles
clase-paginas: iteradores clases
dias-del-mes: fechas
sumar-dias: fechas
calcular-edad: fechas condiciones
leer-config: json atrapar-errores
iguales-profundo: objetos-copiar recursion
en-calma: temporizadores closures
compartir-pedido: promesas closures
primer-fallo: escribir-tests objetos-copiar
mini-tests: escribir-tests atrapar-errores
crear-historial: pilas estado
amigos-de-amigos: grafos set
camino-corto: grafos
negritas: regex-grupos regex
plantilla: regex-grupos objetos-recorrer
clave-segura: regex-avanzadas regex
separar-miles: regex-avanzadas regex
contar-palabra: regex-avanzadas regex
dom-teclado: eventos-gestos eventos
dom-tarjeta: eventos-subir eventos
dom-deslizar: eventos-gestos eventos
dom-pedido: dom-formularios eventos-subir
dom-form-datos: dom-formularios json
dom-form-errores: dom-validar dom-formularios
dom-recordar-tema: guardar eventos
dom-notas: guardar dom-crear json
dom-ajustes: guardar json atrapar-errores
ts-saludar: ts-basicos
ts-mayor: ts-undefined ts-basicos
ts-activos: ts-basicos ts-objetos
ts-producto: ts-objetos
ts-empleado: ts-objetos
ts-solo-lectura: ts-readonly ts-objetos
ts-inventario: ts-record ts-objetos
ts-combinar: ts-genericos ts-objetos
ts-id: ts-uniones
ts-semaforo: ts-literales
ts-figuras: ts-discriminadas ts-uniones
ts-resultado: ts-discriminadas ts-uniones
ts-url: ts-opcionales
ts-filtrar: ts-funciones
ts-etiquetas: ts-funciones
ts-min-max: ts-tuplas
ts-estado: ts-enums
ts-tallas: ts-as-const ts-tuplas
ts-primero: ts-genericos
ts-obtener: ts-keyof ts-genericos
ts-agrupar: ts-genericos ts-funciones
ts-guard: ts-guards
ts-exhaustivo: ts-never ts-discriminadas
ts-desconocido: ts-guards
ts-clase: ts-clases
ts-abstracta: ts-clases
ts-implements: ts-contratos ts-clases
ts-contar: ts-record
ts-actualizar: ts-utility
ts-resumen: ts-utility
ts-publico: ts-utility
ts-ordenar-por: ts-keyof ts-genericos
ts-tallas-validas: ts-as-const ts-guards
ts-solo-lectura-total: ts-mapeados ts-readonly
ts-validador: ts-mapeados ts-keyof
ts-a-lista: ts-condicionales ts-genericos
ts-ruta-con-datos: ts-condicionales ts-literales
rx-saludo: rx-jsx
rx-perfil-fijo: rx-jsx
rx-bienvenida: rx-props
rx-panel: rx-children rx-props
rx-stock: rx-condicional rx-props
rx-boton: rx-props rx-children
rx-contador: rx-estado
rx-detalle: rx-estado rx-condicional
rx-entradas: rx-estado-derivado rx-estado
rx-formulario: rx-estado-objetos rx-formularios
rx-carpetas: rx-por-dentro rx-listas
rx-compras: rx-listas rx-condicional
rx-notas: rx-estado-objetos rx-listas
rx-buscador: rx-formularios rx-estado-derivado
rx-hechas: rx-estado-objetos rx-listas
rx-tareas: rx-formularios rx-estado-objetos
rx-estrellas: rx-subir-estado rx-props
rx-dos-monedas: rx-subir-estado rx-estado-derivado
rx-titulo: rx-efectos
rx-cronometro: rx-limpieza rx-efectos
rx-conexion: rx-limpieza rx-efectos
rx-usuarios: rx-fetch rx-efectos
rx-reintentar: rx-fetch rx-efectos
rx-perfil: rx-fetch rx-limpieza
rx-foco: rx-ref
rx-cronica: rx-ref rx-estado
rx-reductor: rx-reducer
rx-deshacer: rx-reducer
rx-tema: rx-contexto
rx-sesion: rx-contexto rx-hooks
rx-use-interruptor: rx-hooks rx-estado
rx-use-lista: rx-hooks rx-estado-objetos
rx-use-retardo: rx-hooks rx-limpieza
rx-lista-flexible: rx-patrones rx-listas
rx-limite: rx-errores rx-children
rx-tienda: rx-hooks rx-patrones
rx-ts-aviso: rx-tipos rx-props
rx-ts-lista: rx-tipos rx-listas
rx-ts-opciones: rx-tipos rx-listas
rx-a-texto: rx-por-dentro rx-jsx
node-entorno: node-entorno
node-argumentos: node-argumentos
node-contar-lineas: node-leer
node-registro: node-escribir
node-leer-o-crear: node-leer node-escribir
node-por-extension: node-carpetas
node-ordenar: node-carpetas
node-buscar: node-carpetas
node-hola: node-servidor
node-rutas: node-servidor
node-api: node-api node-servidor
node-archivos-web: node-seguridad node-servidor
node-faltantes: node-paquetes node-leer
node-version: node-paquetes
sql-economicos: sql-select sql-orden
sql-valor-stock: sql-orden sql-select
sql-ciudades: sql-distinct sql-orden
sql-reponer: sql-filtros sql-select
sql-contactos: sql-null sql-orden
sql-por-vencer: sql-filtros sql-orden
sql-oferta: sql-filtros
sql-etiquetas: sql-textos
sql-dias-para-vencer: sql-textos sql-filtros
sql-por-categoria: sql-agrupar
sql-clientes-fieles: sql-having sql-agrupar
sql-ventas-mes: sql-agrupar sql-textos
sql-saldo: sql-case sql-agrupar
sql-pedidos-nombre: sql-join
sql-nunca-vendidos: sql-left-join sql-join
sql-lugar-libre: sql-left-join sql-join
sql-total-cliente: sql-left-join sql-agrupar
sql-agenda: sql-conjuntos
sql-mismo-lugar: sql-autounion sql-join
sql-dejaron-de-comprar: sql-conjuntos
sql-alta: sql-insertar
sql-aumento: sql-actualizar
sql-cancelados: sql-borrar sql-subconsultas
sql-salida: sql-transacciones sql-actualizar
sql-sobre-promedio: sql-subconsultas
sql-semaforo: sql-case
sql-vacias: sql-subconsultas sql-left-join
sql-parte-total: sql-ventanas sql-agrupar
sql-acumulado: sql-ventanas
sql-mas-caro: sql-ventanas sql-subconsultas
sql-proveedores: sql-crear sql-reglas
sql-compras: sql-crear sql-reglas
sql-pais: sql-alter
sql-separar-categorias: sql-alter sql-disenar
sql-favoritos: sql-disenar sql-crear
sql-vista-saldo: sql-vistas sql-agrupar
sql-reglas-reserva: sql-reglas sql-crear
js-consulta-segura: sql-desde-js
js-agrupar-filas: sql-desde-js map
leer-filtro: leer-codigo
leer-pasos: leer-codigo
arreglar-paginas: depurar
arreglar-total: depurar
arreglar-ranking: depurar inmutables
arreglar-agenda: depurar condiciones
arreglar-guardado: depurar async-await
arreglar-cache: depurar
mejorar-envio: simplificar condiciones
mejorar-acceso: simplificar condiciones
mejorar-resumen: simplificar
probar-maximo: escribir-tests
probar-cuenta: escribir-tests
probar-usuario: escribir-tests lanzar-errores
git-primer-commit: git-guardar
git-dos-commits: git-guardar
git-buscar-cambio: git-historial git-deshacer
git-amend: git-deshacer git-guardar
git-revert: git-deshacer
git-rescate: git-deshacer git-historial
git-rama-nueva: git-ramas
git-rama-equivocada: git-ramas git-deshacer
git-conflicto: git-conflictos git-ramas
git-tomar-uno: git-conflictos
git-subir-rama: git-remoto git-ramas
git-push-rechazado: git-remoto
git-al-dia: git-ordenar git-conflictos
git-arreglo-urgente: git-ordenar git-ramas
ja-presentar: ja-imprimir
ja-cuenta-atras: ja-bucles ja-imprimir
ja-promedio: ja-numeros
ja-duracion: ja-numeros
ja-total-grande: ja-numeros
ja-dias-mes: ja-switch
ja-primo: ja-bucles
ja-mayor: ja-metodos ja-bucles
ja-precio-final: ja-metodos ja-numeros
ja-invertir: ja-arrays
ja-sin-repetidos: ja-listas
ja-segundo-mayor: ja-arrays ja-bucles
ja-palindromo: ja-textos
ja-iniciales: ja-textos
ja-ticket: ja-textos
ja-termo: ja-clases
ja-numerar: ja-static ja-clases
ja-cuenta: ja-encapsular ja-excepciones
ja-carrito: ja-encapsular ja-listas
ja-empleados: ja-herencia
ja-historial: ja-herencia ja-encapsular
ja-figuras: ja-interfaces
ja-envio-barato: ja-interfaces ja-bucles
ja-contar-palabras: ja-mapas
ja-ordenar-productos: ja-ordenar ja-listas
ja-cola-turnos: ja-genericos ja-pilas
ja-filtrar: ja-lambdas ja-genericos
ja-cadena: ja-lambdas
ja-nombres-largos: ja-streams
ja-ventas-vendedor: ja-agrupar ja-streams
ja-mas-vendidos: ja-agrupar ja-streams
ja-leer-edad: ja-excepciones
ja-reintentar: ja-excepciones ja-lambdas
ja-sumar-archivo: ja-archivos
ja-bitacora: ja-archivos
ja-en-paralelo: ja-hilos
ja-stock-seguro: ja-hilos
ja-rango: ja-records ja-excepciones
ja-semaforo: ja-enums ja-switch
ja-calculadora: ja-records ja-switch
ja-termometro: ja-eventos ja-lambdas
ja-deshacer: ja-pilas
puntuacion-del-jugador: valores-por-defecto acumular
mover-ficha: switch inmutables
a-binario: switch resto
congelar-todo: propiedades recursion
vigilar-cambios: propiedades callbacks
paso-pelota: animar condiciones
leer-filtros: direcciones set
tareas-con-corte: cancelar async-await
leer-cookie: cookies textos-separar
esperas-reconexion: tiempo-real mayor-menor
dom-grafico-barras: canvas mayor-menor
dom-reloj-progreso: canvas eventos
dom-auto: animar eventos
dom-leer-csv: leer-archivos dom-crear
dom-descargar-notas: leer-archivos textos-limpiar
dom-pestanas-url: historial eventos-subir
dom-barra-lectura: scroll eventos
dom-lista-infinita: scroll fetch finally
dom-buscar-ultimo: cancelar fetch
dom-aviso-cookies: cookies eventos
dom-chat-vivo: tiempo-real json
node-linea-larga: node-streams mayor-menor
node-limpiar-registro: node-streams node-escribir
node-servir-archivo: node-streams node-servidor node-seguridad
ts-buscar-varios: ts-sobrecargas ts-guards
ts-recordar-resultado: ts-decoradores ts-clases
rx-con-carga: rx-carga rx-patrones
rx-grafico-ajeno: rx-librerias rx-ref rx-limpieza
sql-mas-que-bebidas: sql-todos sql-subconsultas sql-null
sql-solo-entregados: sql-todos sql-subconsultas
sql-cliente-nuevo: sql-ids sql-insertar
sql-borrar-en-cadena: sql-cascada sql-crear sql-reglas
ja-mayor-generico: ja-comodines ja-genericos
ja-pasar-datos: ja-comodines ja-genericos ja-lambdas
ja-sala-chat: ja-red ja-mapas ja-switch
ja-difundir: ja-red ja-hilos ja-eventos
ja-acomodar: ja-dibujar ja-records
ja-mini-junit: ja-proyecto ja-excepciones`.trim().split("\n").map(line => { const [id, list] = line.split(": "); return [id, list.split(" ")]; }));

const NO_CONCEPTS = [];
const conceptsOf = exercise => exercise.conceptos || CONCEPTOS_DE[exercise.varianteDe] || CONCEPTOS_DE[exercise.id] || NO_CONCEPTS;

// Cada variante es también un ejercicio por su cuenta, con su propio id y su progreso.
const VARIANT_EXERCISES = [...Object.values(VARIANTES), ...MAS_VARIANTES].map(v => ({ ...v, id: v.variante, variante: undefined, varianteDe: v.id }));
