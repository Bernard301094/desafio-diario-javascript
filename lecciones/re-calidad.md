## Un corrector para el código
ESLint lee tu código sin ejecutarlo y señala lo que suele traer problemas: variables sin usar, comparaciones raras, código que nunca corre.

Vite lo instala con el proyecto. `npm run lint` lo ejecuta, y el editor subraya mientras escribes.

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
`react-hooks/exhaustive-deps` avisa cuando un efecto usa algo que no está en su lista. Casi siempre tiene razón: el efecto se quedaría con un dato viejo.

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
La cobertura dice qué líneas de tu código corrieron durante los tests. `npx vitest run --coverage` muestra una tabla y pinta de rojo lo que nadie ejecutó.

Úsala para encontrar olvidos, no como una nota.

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
Una línea puede correr y dejar un camino sin probar. La cobertura de ramas cuenta los dos lados de cada `if`, cada `? :` y cada `??`.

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
Un snapshot guarda lo que dibujó un componente en un archivo. La próxima vez compara: si cambió, el test falla y muestra la diferencia.

Sirve para cosas pequeñas y estables. Con pantallas grandes, falla en cada cambio y todos terminan aceptándolo sin mirar.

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
`// eslint-disable-next-line` apaga una regla en una línea. A veces hace falta, pero escribe por qué. Si te encuentras apagando la misma regla muchas veces, o está mal configurada o tiene razón.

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
