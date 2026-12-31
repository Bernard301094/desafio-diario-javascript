## No mandar todo de una vez
Imagina una biblioteca donde solo sacas el libro que vas a leer en ese momento; no llevas toda la estantería contigo. `lazy` funciona igual: recibe una función que importa un componente y lo descarga la primera vez que se dibuja. Así la app no espera a cargar pantallas que el usuario quizá nunca abra. Un error común es intentar cargar todo en un solo archivo, lo que hace que el móvil espere innecesariamente.

En el ejemplo se importa `Graficos` con `const Graficos = lazy(() => import("./Graficos"));`. Cuando `App` se renderiza, `Suspense` muestra `<p>Cargando…</p>` hasta que el módulo se resuelve y aparece `<Graficos />`.

Consejo: declara siempre los `lazy` fuera del cuerpo del componente; así se crean una sola vez y no provocan renders extra ni reinicios del fallback.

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
Mientras el componente se descarga, `Suspense` muestra lo que pongas en la propiedad `fallback`. Es como poner un cartel de "Cargando..." en la puerta mientras el libro llega. En el código, `traer` devuelve una promesa que se resuelve tras 20 ms con un componente ficticio; `Informe` se declara con `lazy(traer)`. Al pulsar el botón, `ver` pasa a `true` y `<Informe />` entra dentro del `Suspense`, mostrando el fallback hasta que la promesa termina.

El `fallback` está definido como `<p>Cargando…</p>`; mientras `ver` es `false` nada se muestra. Cuando cambia a `true`, React muestra el fallback y, al cumplirse la promesa, reemplaza el mensaje por `<p>Ventas: 120</p>`.

Tip: no olvides que el `fallback` se renderiza cada vez que la promesa está pendiente; si lo usas dentro de bucles, podrías ver varios mensajes simultáneos.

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
`lazy` debe ejecutarse una sola vez, al cargar el módulo, no dentro de la función del componente. Si lo pones dentro, React lo interpreta como un nuevo componente en cada render y desmonta el anterior, volviendo a mostrar el fallback continuamente, como cambiar de libro cada vez que lo miras.

En el primer fragmento se declara `const Mapa = lazy(() => import("./Mapa"));` dentro de `App`; cada render crea una nueva referencia y el UI parpadea. En la versión correcta, `Mapa` se declara fuera y `App` simplemente devuelve `<Mapa />`, evitando renders innecesarios.

Error típico: colocar la llamada a `lazy` dentro de condicionales o efectos; mantén siempre la declaración en el nivel superior del módulo.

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
Si la descarga falla, `lazy` lanza una excepción que `Suspense` no captura; por eso se necesita un límite de errores que envuelva al `Suspense`. Es como tener un guardia que avisa al usuario cuando el libro no se pudo conseguir.

El ejemplo crea `Roto` con una promesa rechazada. `Limite` es una clase que implementa `getDerivedStateFromError` para cambiar su estado a `fallo` y renderizar un mensaje de recarga. Cuando `Roto` falla, el límite muestra `<p>No se pudo cargar. Recarga la página.</p>` en lugar del fallback.

Consejo: siempre rodea los componentes `lazy` con un `ErrorBoundary` (límite de errores) para ofrecer una alternativa al usuario y evitar que la app se rompa.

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
Puedes iniciar la descarga antes de que el usuario haga clic, anticipándote a su acción. Es como pedir el libro al bibliotecario cuando el cliente se acerca al mostrador, de modo que ya esté listo al tocar el botón.

Se define `traerMapa = () => import("./Mapa")` y se pasa a `lazy`. Los eventos `onPointerEnter` y `onFocus` llaman a `traerMapa` sin esperar, mientras `onClick` muestra el mapa. La segunda llamada a `import()` reutiliza el módulo ya cargado, sin volver a descargarlo.

Tip: usa esta técnica solo para interacciones previsibles; iniciar demasiadas descargas anticipadas puede saturar la red y anular el beneficio del lazy loading.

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
Dividir la app en demasiadas piezas pequeñas genera muchos pedidos HTTP y muchos mensajes de "Cargando…", lo que empeora la experiencia. Es como pedir cada palabra del libro por separado en lugar de todo el capítulo.

El código muestra un caso correcto: cargar una pantalla completa (`Ajustes`) con `lazy`. El caso incorrecto carga un botón que siempre está visible; cada vez que se muestra el botón se dispara una petición y un fallback, aunque el componente es insignificante.

Recomendación: usa lazy para pantallas completas o librerías pesadas que rara vez se usan (gráficos, mapas, editores), no para componentes diminutos que aparecen en casi todas las vistas.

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
