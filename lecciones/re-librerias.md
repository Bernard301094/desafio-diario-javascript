## Código que no sabe de React
En el mundo real, las librerías de mapas y gráficos quieren controlar un bloque del documento. React no conoce ese bloque, por lo que le pasamos una `ref` vacía y la inicializamos en un efecto. Así la librería escribe en su propio espacio y React sigue controlando el resto.

El código crea una función ficticia `crearMapa` que escribe en el elemento pasado por `caja`. En el componente `Mapa`, `useRef` guarda el div, y `useEffect` llama a `crearMapa` una vez, devolviendo una función de limpieza que borra el contenido. El componente `App` simplemente pasa la ciudad.

Evita colocar contenido dentro del div que recibe la ref. Si React escribe algo y la librería lo borra, se producen errores inesperados. Mantén el div vacío y delega todo a la librería.

```jsx
import { useEffect, useRef } from "react";

// Una librería ajena, de mentira
function crearMapa(caja, ciudad) {
  caja.textContent = "Mapa de " + ciudad;
  return { quitar: () => { caja.textContent = ""; } };
}

function Mapa({ ciudad }) {
  const caja = useRef(null);
  useEffect(() => {
    const mapa = crearMapa(caja.current, ciudad);
    return () => mapa.quitar();
  }, [ciudad]);
  return <div ref={caja} />;
}

function App() {
  return <Mapa ciudad="Lima" />;
}
```
@ Mapa de Lima

?? ¿Por qué se arranca dentro de un efecto?
+ El `div` tiene que existir en la página
- Para que corra más rápido | Corre después de dibujar: es una cuestión de orden, no de velocidad.
- Porque las librerías son asíncronas | Esta no lo es, y necesita el efecto igual.
= Mientras React dibuja, `caja.current` todavía es `null`.

## Un dueño para cada elemento
El elemento que le das a la librería es suyo. Si React escribe dentro de él, la librería lo borra y ambos se pisan. Por eso debes dejar el div vacío y, si necesitas mostrar algo, colócalo fuera de ese div.

El ejemplo muestra dos formas: la primera, con contenido dentro del div, provoca conflictos; la segunda, separa el contenido de la ref y evita que la librería lo sobrescriba.

Recuerda que cualquier elemento que quieras que la librería controle debe estar vacío. Si necesitas mostrar un mensaje de carga, colócalo antes o después del div que recibe la ref.

```jsx fijo
// Mal: los dos escriben en el mismo lugar
<div ref={caja}>
  {cargando && <p>Cargando…</p>}
</div>

// Bien: cada uno en el suyo
<>
  {cargando && <p>Cargando…</p>}
  <div ref={caja} />
</>
```

? React dice «no se puede quitar el nodo: no es hijo de este». ¿Qué suele ser?
+ Una librería cambió algo que dibujó React
- Falta una `key` | Eso da un aviso, no este error.
- El componente se dibujó dos veces | Dibujar dos veces es normal y no rompe nada.
= Las extensiones que traducen la página causan lo mismo: cambian textos que son de React.

## Actualizar sin volver a crear
Crear un mapa o gráfico es costoso. Si solo cambian los datos, no lo destruyas. Se crea una instancia una sola vez y luego se actualizan con un efecto separado.

El código crea un gráfico con `crearGrafico`, guardándolo en `grafico.current`. Un efecto sin dependencias inicializa el gráfico; otro efecto con `[valor]` llama a `grafico.current.datos(valor)` para actualizarlo. Así se evita recrear el gráfico en cada render.

No incluyas la creación dentro del efecto que actualiza los datos. Si lo haces, el gráfico se recreará cada vez que cambie `valor`, perdiendo rendimiento y estado interno.

```jsx
import { useEffect, useRef, useState } from "react";

const registro = [];
function crearGrafico(caja) {
  registro.push("crear");
  return {
    datos(n) {
      registro.push("datos " + n);
      caja.textContent = registro.join(", ");
    },
    quitar() {}
  };
}

function Grafico({ valor }) {
  const caja = useRef(null), grafico = useRef(null);
  useEffect(() => {
    grafico.current = crearGrafico(caja.current);
    return () => grafico.current.quitar();
  }, []);
  useEffect(() => {
    grafico.current.datos(valor);
  }, [valor]);
  return <p ref={caja} />;
}

function App() {
  const [n, setN] = useState(1);
  useState(() => { registro.length = 0; });
  return (
    <>
      <Grafico valor={n} />
      <button onClick={() => setN(n + 1)}>+</button>
    </>
  );
}
```
@ crear, datos 1+
@ await click("+"); await click("+"); | crear, datos 1, datos 2, datos 3+

?? ¿Por qué el efecto que crea va antes que el de los datos?
+ Los efectos corren en el orden en que están escritos
- El orden no importa | Al revés, `grafico.current` sería `null` la primera vez.
- Porque el primero tiene `[]` | Eso dice cuántas veces corre, no cuándo.
= La primera vez corren los dos; después, solo el que tiene algo que actualizar.

## Avisos de la librería hacia React
Las librerías pueden emitir eventos propios, como un clic en el mapa. Para que React responda, se guarda la función de callback en una `ref` y se actualiza en cada render sin recrear el efecto que crea la librería.

El componente `Mapa` mantiene una referencia `ultima` a la función `onElegir`. Un efecto sin dependencias crea el mapa y registra un listener de clic que llama a `ultima.current`. Otro efecto actualiza `ultima.current` cada vez que cambia `onElegir`.

Evita pasar la función directamente al listener de la librería, ya que cambiaría en cada render y provocaría que se vuelva a registrar el evento. Usa una ref para mantener la misma referencia.

```jsx fijo
function Mapa({ onElegir }) {
  const caja = useRef(null);
  const ultima = useRef(onElegir);
  useEffect(() => { ultima.current = onElegir; });

  useEffect(() => {
    const mapa = crearMapa(caja.current);
    mapa.on("click", e => ultima.current(e.lugar));
    return () => mapa.quitar();
  }, []);
  return <div ref={caja} />;
}
```

? ¿Qué pasaría con `mapa.on("click", e => onElegir(e.lugar))` y `[]`?
+ Llamaría siempre a la función del primer dibujo, con datos viejos
- No funcionaría nunca | Funciona, y por eso el error tarda en notarse.
- Volvería a crear el mapa en cada dibujo | Con `[]` se crea una sola vez.
= Es un closure: el efecto recuerda las variables del momento en que corrió.

## Elegir una librería
Antes de instalar una librería, revisa su tamaño, fecha de actualización y si existe una versión hecha para React. A veces un simple componente de `div` es suficiente para gráficos simples.

El ejemplo muestra cómo dibujar barras con `div` sin ninguna librería externa. Calcula el ancho relativo y aplica estilo inline. Si la librería es pesada, considera esta solución simple.

No te precipites a usar librerías pesadas para tareas sencillas. Evalúa siempre la complejidad del problema y la necesidad real de una librería.

```jsx
function Barras({ datos }) {
  const mayor = Math.max(...datos.map(d => d.valor));
  return datos.map(d => (
    <div key={d.mes} style={{
      width: d.valor / mayor * 100 + "%",
      background: "#f7c948"
    }}>
      {d.mes}
    </div>
  ));
}

function App() {
  return <Barras datos={[
    { mes: "Enero", valor: 40 },
    { mes: "Febrero", valor: 80 }
  ]} />;
}
```
@ EneroFebrero

? Necesitas dar formato a una fecha. ¿Qué pruebas primero?
+ `Intl.DateTimeFormat`, que ya viene en el navegador
- La librería de fechas más descargada | Puede hacer falta después, pero suma peso a cada visita.
- Copiar una función de internet | Tendrías que mantenerla, y es probable que olvide algún idioma.
= Cada dependencia es código que no escribiste pero del que respondes tú.

## Error típico: no limpiar
Si no limpias la librería en el efecto, seguirá activa tras desmontar el componente, consumiendo memoria y eventos. React ejecuta el montaje dos veces en desarrollo para que notes este error.

El código muestra un efecto que crea un editor pero no devuelve la función de limpieza. Al desmontar, el editor sigue existiendo, lo que puede provocar fugas de memoria y comportamientos inesperados.

Siempre devuelve una función de limpieza en `useEffect` cuando la librería crea recursos externos. Esto garantiza que se liberen correctamente al desmontar el componente.

```jsx fijo
useEffect(() => {
  const editor = crearEditor(caja.current);
  // Falta: return () => editor.destruir();
}, []);
```

? En desarrollo aparecen dos mapas, uno sobre otro. ¿Qué haces?
+ Escribir la limpieza que quita el primero
- Quitar `StrictMode` | Esconde el aviso: el mapa que sobra quedará igual al cambiar de pantalla.
- Crear el mapa solo si no existe, con una variable | Funciona a medias: nunca se apagaría al salir.
= Ese segundo montaje es una prueba gratis: si la limpieza está bien, no se nota.
