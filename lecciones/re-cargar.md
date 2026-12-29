## No mandar todo de una vez
Una app con diez pantallas no necesita las diez para mostrar la primera. Si todo va en un solo archivo, quien entra desde un teléfono espera por pantallas que quizá no abra.

`lazy` recibe una función que importa un componente. Se descarga la primera vez que se dibuja.

```jsx fijo
import { lazy, Suspense } from "react";

const Graficos = lazy(() => import("./Graficos"));

export default function App() {
  return (
    <Suspense fallback={<p>Cargando…</p>}>
      <Graficos />
    </Suspense>
  );
}
```

? ¿Cuándo se descarga `Graficos.js`?
+ La primera vez que se intenta dibujar `<Graficos />`
- Al ejecutar la línea de `lazy` | Ahí solo se guarda cómo traerlo.
- Cada vez que se dibuja | Una vez descargado, se reutiliza.
= `import()` con paréntesis es una función que devuelve una promesa. Vite ve esa línea y arma un archivo aparte.

## Qué se ve mientras tanto
Mientras llega, `Suspense` muestra lo que pongas en `fallback`. Aquí la descarga se imita con una promesa que tarda.

```jsx
import { lazy, Suspense, useState } from "react";

const traer = () => new Promise(listo => {
  setTimeout(() => listo({
    default: () => <p>Ventas: 120</p>
  }), 20);
});
const Informe = lazy(traer);

function App() {
  const [ver, setVer] = useState(false);
  return (
    <>
      <button onClick={() => setVer(true)}>Ver</button>
      <Suspense fallback={<p>Cargando…</p>}>
        {ver && <Informe />}
      </Suspense>
    </>
  );
}
```
@ Ver
@ await click("Ver"); | VerCargando…
@ await click("Ver"); await wait(60); | VerVentas: 120

?? ¿Por qué el botón sigue a la vista mientras carga?
+ Está fuera de `Suspense`
- Porque ya estaba dibujado | Si estuviera dentro, también se escondería.
- Porque es un botón | El tipo de elemento no importa.
= El límite de `Suspense` decide cuánto se tapa. Ponlo cerca de lo que tarda.

## Fuera del componente
`lazy` se llama una sola vez, al principio del archivo. Si lo llamas dentro de un componente, cada dibujo crea uno nuevo: React lo ve como otro componente, lo desmonta y vuelve a mostrar el `fallback`.

```jsx fijo
// Mal: se crea en cada dibujo
function App() {
  const Mapa = lazy(() => import("./Mapa"));
  return <Mapa />;
}

// Bien
const Mapa = lazy(() => import("./Mapa"));
function App() {
  return <Mapa />;
}
```

? ¿Qué le pasa a lo escrito en un campo dentro de `Mapa`, en la versión mala, cuando `App` se vuelve a dibujar?
+ Se pierde
- Se conserva, porque el archivo es el mismo | Para React es otro componente: empieza de cero.
- Se duplica | No aparecen dos: uno reemplaza al otro.
= Es la misma regla para cualquier componente: no se definen dentro de otros.

## Una descarga puede fallar
Si se corta la conexión, `lazy` lanza un error al dibujar. `Suspense` no lo atrapa: hace falta un límite de errores alrededor.

También pasa cuando publicas una versión nueva: quien tenía la página abierta pide un archivo que ya no existe. Ofrecer «Recargar» lo resuelve.

```jsx
import { Component, lazy, Suspense } from "react";

const Roto = lazy(() =>
  Promise.reject(new Error("sin conexión"))
);

class Limite extends Component {
  state = { fallo: false };
  static getDerivedStateFromError() {
    return { fallo: true };
  }
  render() {
    return this.state.fallo
      ? <p>No se pudo cargar. Recarga la página.</p>
      : this.props.children;
  }
}

function App() {
  return (
    <Limite>
      <Suspense fallback={<p>Cargando…</p>}>
        <Roto />
      </Suspense>
    </Limite>
  );
}
```
@ await wait(20); | No se pudo cargar. Recarga la página.

?? ¿Qué orden conviene?
+ El límite de errores por fuera y `Suspense` por dentro
- Solo `Suspense` | Se ocupa de la espera, no de los fallos: el error vaciaría la página.
- Ninguno: `lazy` reintenta solo | Guarda el fallo y no vuelve a intentar.
= Espera y fallo son dos casos distintos, y cada uno tiene su componente.

## Adelantarse
Si el puntero se acerca a un botón, es probable que lo toque. Puedes empezar la descarga en ese momento: cuando abra la pantalla, ya estará.

`import()` recuerda lo que ya trajo, así que llamarlo dos veces no descarga dos veces.

```jsx fijo
const traerMapa = () => import("./Mapa");
const Mapa = lazy(traerMapa);

<button
  onPointerEnter={traerMapa}
  onFocus={traerMapa}
  onClick={() => setVer(true)}
>
  Ver el mapa
</button>
```

? ¿Por qué está también `onFocus`?
+ Quien usa el teclado no pasa el puntero por encima
- Para descargarlo dos veces, por seguridad | La segunda vez usa lo que ya llegó.
- Porque `onPointerEnter` no funciona en React | Funciona; pero no todos usan un puntero.
= Son unas décimas de segundo, justo las que se notan.

## Error típico: partir demasiado
Cada pieza suma un pedido y un «Cargando…». Dividir un botón de 2 KB hace la app más lenta, no más rápida.

Parte por pantallas, o por librerías pesadas que casi nadie usa: gráficos, mapas, editores.

```jsx fijo
// Sí: una pantalla entera
const Ajustes = lazy(() => import("./Ajustes"));

// No: un componente que se ve siempre
const Boton = lazy(() => import("./Boton"));
```

? ¿Cómo sabes qué conviene separar?
+ Miras cuánto pesa cada parte en el resultado de `npm run build`
- Separas todo y ya no hay que pensarlo | Cien archivos pequeños tardan más que uno mediano.
- Cuentas las líneas de cada componente | Una sola línea que importa un mapa puede pesar 500 KB.
= Mide primero. Casi siempre hay una o dos librerías que explican la mitad del peso.
