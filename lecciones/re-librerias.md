## Código que no sabe de React
Muchas librerías útiles, como las de mapas, gráficos o editores, trabajan directamente sobre un elemento de la página. React no sabe que existen.

La receta es siempre la misma: una `ref` para darles un elemento, un efecto para arrancarlas y la limpieza para apagarlas.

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
El elemento que le das a la librería es suyo. Déjalo vacío en tu JSX: si React pone algo ahí y la librería lo borra, los dos se pisan y aparecen errores raros.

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
Crear un mapa cuesta. Si solo cambian los datos, no lo destruyas: usa un efecto para crearlo, una sola vez, y otro para pasarle los cambios.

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
En el otro sentido, la librería avisa con sus propios eventos: tocaron un punto del mapa. Ahí llamas a la función que te pasaron por props.

Esa función cambia en cada dibujo. Guárdala en una `ref` para no tener que volver a crear todo.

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
Antes de instalar, mira cuánto pesa, cuándo fue su última versión y si ya hay una hecha para React: `react-leaflet` es Leaflet con componentes.

Y pregúntate si la necesitas. Un gráfico de cinco barras son cinco `div`.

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
Si el efecto no devuelve la limpieza, al salir de la pantalla la librería sigue viva: con sus temporizadores, sus eventos y su memoria. En desarrollo, React monta dos veces a propósito para que lo notes.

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
