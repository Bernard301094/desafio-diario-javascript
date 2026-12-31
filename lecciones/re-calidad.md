## Un corrector para el código
Imagina a ESLint como un revisor que lee tu código antes de compilarlo. Detecta patrones peligrosos, como variables sin usar o comparaciones débiles, que podrían causar errores difíciles de encontrar más adelante.

En el archivo `eslint.config.js`, importas configuraciones recomendadas de `@eslint/js` y `eslint-plugin-react-hooks`. También defines la regla `eqeqeq` como error, obligando a usar triple igualdad para evitar sorpresas con tipos de datos.

No ignores los avisos de ESLint. Si una regla te molesta, entiende su propósito. Usar `npm run lint` en cada guardado te ayuda a mantener el código limpio desde el inicio.

```js fijo
// eslint.config.js
import js from "@eslint/js";
import hooks from "eslint-plugin-react-hooks";

export default [
  js.configs.recommended,
  hooks.configs["recommended-latest"],
  { rules: { eqeqeq: "error" } }
];
```

? ¿Qué diferencia hay entre ESLint y Prettier?
+ ESLint busca posibles errores; Prettier solo acomoda espacios y saltos
- Son lo mismo con otro nombre | Se usan juntos porque hacen trabajos distintos.
- Prettier encuentra más errores | No busca errores: reescribe el formato.
= Prettier evita discutir sobre comillas; ESLint evita que se escape un descuido.

## La regla que más ayuda
El gancho `useEffect` necesita saber qué datos dependen de él para saber cuándo actualizar. Si olvidas incluir una variable en la lista de dependencias, el efecto se ejecuta solo una vez y queda con información obsoleta.

En el componente `Titulo`, la variable `texto` cambia dentro del efecto pero no está en la lista `[]` de dependencias. ESLint avisa porque al cambiar el estado `t` en `App`, el componente no se actualizaría correctamente.

Agrega siempre todas las variables externas que usas dentro de `useEffect` en su lista de dependencias. Si el efecto no debería reejecutarse, revisa si realmente necesita esa variable o si puedes mover la lógica.

```jsx
import { useEffect, useState } from "react";

function Titulo({ texto }) {
  const [visto, setVisto] = useState("");
  useEffect(() => {
    setVisto(texto);
  }, []); // ESLint: falta texto
  return <p>{visto}</p>;
}

function App() {
  const [t, setT] = useState("Uno");
  return (
    <>
      <Titulo texto={t} />
      <button onClick={() => setT("Dos")}>Cambiar</button>
    </>
  );
}
```
@ UnoCambiar
@ await click("Cambiar"); | UnoCambiar

?? ¿Qué se ve después de tocar el botón?
+ Sigue «Uno»: el efecto no volvió a correr
- «Dos» | Lo sería con `[texto]` en la lista.
- Nada | El componente se dibuja, con el dato viejo.
= Aquí, además, sobra el efecto entero: alcanza con mostrar `texto`.

## Cuánto está probado
La cobertura de código es como un mapa que muestra qué partes de tu aplicación se activaron durante las pruebas. No indica si el código está bien escrito, sino si fue ejecutado al menos una vez.

Al ejecutar `npx vitest run --coverage`, verás una tabla donde `carrito.js` tiene un 95% de cobertura, pero la línea 41 no se probó. En `descuento.js`, solo el 60% se cubrió, dejando las líneas 12 a 18 sin pruebas.

No busques el 100% de cobertura a toda costa. Usa este reporte para identificar funciones críticas que no tienen pruebas y prioriza escribir tests para esas áreas olvidadas.

```js fijo
// npx vitest run --coverage
//
// Archivo      | % Líneas | Sin probar
// carrito.js   |    95.00 | 41
// descuento.js |    60.00 | 12-18
```

? Un archivo tiene 100 % de cobertura. ¿Está bien probado?
+ No necesariamente: las líneas corrieron, pero quizá nadie comprobó el resultado
- Sí, no queda nada por probar | Un test sin ninguna comparación también da cobertura.
- No, el máximo real es 80 % | No hay tal límite.
= El 60 % es más útil que el 100 %: te dice dónde mirar.

## Cobertura de ramas
La cobertura de ramas verifica que ambos lados de una condición se hayan ejecutado. Una línea puede correr, pero si nunca se prueba el caso `else` o la condición falsa, hay un camino lógico sin validar.

En la función `envio`, la primera llamada `envio(80, false)` activa la rama de envío gratis. La segunda llamada `envio(10, false)` activa la rama de pago. El `Set` `vistas` registra que ambos caminos se probaron.

Revisa las ramas no cubiertas en tu reporte. Asegúrate de tener pruebas para casos extremos, valores nulos y condiciones falsas, no solo para el flujo principal de éxito.

```js
const vistas = new Set();
function envio(total, socio) {
  if (total > 50 || socio) {
    vistas.add("gratis");
    return 0;
  }
  vistas.add("paga");
  return 5;
}

envio(80, false);
console.log(vistas.size + " de 2 caminos");
envio(10, false);
console.log(vistas.size + " de 2 caminos");
```
> 1 de 2 caminos
> 2 de 2 caminos

?? Los dos caminos están vistos. ¿Qué caso falta probar?
+ Un socio con una compra pequeña: `envio(10, true)`
- Ninguno | Si alguien borra `|| socio`, estos dos tests seguirían pasando.
- `envio(80, false)` otra vez | Ya está probado.
= Pregúntate qué podrías borrar del código sin que ningún test se queje.

## Fotos del resultado
Un snapshot es una foto instantánea del HTML que genera un componente. Guarda esta estructura en un archivo y, en la siguiente ejecución, compara si cambió algo para alertarte de modificaciones no intencionales.

El test renderiza el componente `Oferta` con un 20% de descuento. El `toMatchInlineSnapshot` guarda el HTML esperado, incluyendo la etiqueta `span` con la clase `oferta`. Si el texto o la estructura cambia, el test falla.

Usa snapshots solo para componentes pequeños y estables. En pantallas grandes, los cambios constantes hacen que ignores las alertas. Lee siempre la diferencia antes de aceptar un nuevo snapshot.

```js fijo
test("etiqueta de oferta", () => {
  const { container } = render(<Oferta porcentaje={20} />);
  expect(container).toMatchInlineSnapshot(`
    <div>
      <span class="oferta">-20 %</span>
    </div>
  `);
});
```

? Un snapshot falla porque cambiaste un texto a propósito. ¿Qué haces?
+ Revisas la diferencia y, si es la esperada, actualizas la foto con `-u`
- Borras el test | Pierdes el aviso para la próxima vez.
- Vuelves al texto anterior | El cambio era correcto: lo viejo es la foto.
= El riesgo está en usar `-u` sin leer: aceptarías también un error.

## Error típico: callar el aviso
A veces una regla de ESLint es demasiado estricta para un caso específico. Puedes apagarla temporalmente, pero debes justificar por qué es necesario para no crear una mala costumbre.

En el ejemplo, `useEffect` usa `pagina` pero no `idioma`. El comentario explica que la medición de visita debe ser única por página, independientemente del idioma. La directiva `eslint-disable-next-line` silencia la advertencia solo para esa línea.

Si necesitas desactivar la misma regla muchas veces, revisa tu configuración de ESLint. Es probable que la regla esté mal ajustada o que debas reestructurar tu código para evitar la dependencia problemática.

```jsx fijo
useEffect(() => {
  medirVisita(pagina);
  // La cuenta es una por visita: no debe
  // repetirse si cambia el idioma.
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [pagina]);
```

? ¿Dónde conviene que corran ESLint y los tests, además de tu computadora?
+ En GitHub, con cada cambio, antes de unirlo
- Solo antes de publicar | Con muchos cambios juntos, cuesta saber cuál lo rompió.
- En ningún otro lado | Un día vas a olvidarte de ejecutarlos.
= Es lo que hace el repositorio de esta app: cada cambio se comprueba solo.
