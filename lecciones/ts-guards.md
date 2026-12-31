## TypeScript sigue tu lógica
Al comprobar un valor, le dices a TypeScript qué posibilidades ya no son válidas. Imagina que separas frutas: al ver una manzana, sabes que ya no es una naranja. Con `typeof`, `===`, `in`, `instanceof` o `Array.isArray` haces esa separación. Un `return` temprano actúa igual: sale del flujo y lo que sigue no puede ser ese caso.

En el ejemplo `describir`, la función recibe `string | number[] | null`. Primero verifica `x === null` y devuelve "nada"; esa rama elimina `null` del resto. Luego `Array.isArray(x)` detecta un arreglo y devuelve su longitud; al pasar esa condición, TypeScript ya sabe que `x` es `number[]`. Finalmente, el `return` final trata a `x` como `string`, usando `x.length` sin errores.

Consejo: no mezcles varios guardas en una sola condición compleja; mantenlas claras y separadas. Un error frecuente es olvidar el `return` temprano, lo que deja a TypeScript sin información y genera advertencias de tipo.

```ts
function describir(x: string | number[] | null): string {
  if (x === null) return "nada";
  if (Array.isArray(x)) return `lista de ${x.length}`;
  return `texto de ${x.length} letras`;
}

console.log(describir(null));
console.log(describir([1, 2]));
console.log(describir("hola"));
```
> nada
> lista de 2
> texto de 4 letras

?? ¿Qué tipo tiene `x` en la última línea de `describir`?
+ `string`
- `string | number[] | null` | Ese es el tipo al entrar. Los otros dos ya salieron con `return`.
- `string | null` | `null` se descartó en la primera línea.
= Cada comprobación quita una opción. Al final queda una sola y no hace falta preguntar más.

## unknown: primero comprueba
Los datos que vienen de fuera, como una respuesta JSON, pueden ser cualquier cosa. `unknown` es como una caja cerrada que no puedes abrir hasta que pruebes su contenido, obligándote a validar antes de usarlo. En cambio, `any` es una caja sin cierre: puedes sacarle lo que sea, pero pierdes la seguridad.

En `leerEdad`, el JSON se parsea a `unknown`. Luego se comprueba que sea un objeto, que no sea `null`, que tenga la propiedad `edad` y que esa propiedad sea un `number`. Sólo si todas esas condiciones se cumplen se devuelve `datos.edad`; de lo contrario se retorna 0. Así evitamos usar una cadena como número o un `null` inesperado.

Tip: siempre usa `unknown` para valores externos y nunca `any`. Un error típico es olvidar una de las comprobaciones (por ejemplo, no verificar `datos !== null`), lo que puede producir errores en tiempo de ejecución.

```ts
function leerEdad(json: string): number {
  const datos: unknown = JSON.parse(json);
  if (
    typeof datos === "object" && datos !== null &&
    "edad" in datos && typeof datos.edad === "number"
  ) {
    return datos.edad;
  }
  return 0;
}

console.log(leerEdad('{"edad":30}'));
console.log(leerEdad('{"edad":"treinta"}'));
console.log(leerEdad("null"));
```
> 30
> 0
> 0

? ¿Qué pasa si usas un `unknown` directamente?
```ts
const dato: unknown = "hola";
console.log(dato.length);
```
! 2 18046
+ Error: hay que comprobar el tipo antes
- Imprime 4 | Lo haría en JavaScript. TypeScript no sabe todavía que es un texto.
- `length` vale `undefined` | No llega a ejecutarse.
= Con `if (typeof dato === "string")` alrededor, funciona.

## Tus propias comprobaciones
Una función que devuelve `x is Tipo` le dice a TypeScript que, cuando la función devuelve `true`, el argumento cumple con la forma del tipo indicado. Es como crear tu propio detector de perros que puedes reutilizar en cualquier parte del código.

En el ejemplo, `esPerro` verifica que `x` sea un objeto no nulo y que tenga las propiedades `nombre` y `raza`. Al usar `cosas.filter(esPerro)`, TypeScript infiere que el resultado es `Perro[]`, permitiendo acceder a `p.raza` sin castings. La lógica de la comprobación está centralizada en una sola función.

Cuidado: la función debe ser exhaustiva; si olvidas comprobar alguna propiedad, TypeScript confiará en tu afirmación y podrías obtener valores incompletos. Además, no uses `any` dentro del guard; mantén los tipos lo más precisos posible.

```ts
interface Perro { nombre: string; raza: string }

function esPerro(x: unknown): x is Perro {
  return typeof x === "object" && x !== null
    && "nombre" in x && "raza" in x;
}

const cosas: unknown[] = [
  { nombre: "Toby", raza: "galgo" }, 42, null
];
const perros = cosas.filter(esPerro);

console.log(perros.map(p => p.raza));
```
> ["galgo"]

? ¿Qué va en el hueco para que `textos` sea `string[]`?
```ts
function esTexto(x: unknown): ____ {
  return typeof x === "string";
}
const mezcla: unknown[] = ["a", 1, "b"];
const textos = mezcla.filter(esTexto);
console.log(textos.map(t => t.toUpperCase()));
```
> ["A", "B"]
+ `x is string`
- `boolean` | Filtra bien al ejecutar, pero el resultado seguiría siendo `unknown[]`.
- `string` | La función devuelve `true` o `false`, no el texto.
= Con `x is string`, el resultado del `filter` ya es una lista de textos.

## Error típico: olvidar un caso
`never` representa un valor que nunca ocurre. Sirve para detectar casos que olvidaste manejar en una unión o enumeración. Si el compilador llega a una rama donde el tipo es `never`, te avisa que falta cubrir alguna opción.

En `lados`, la unión `Figura` incluye "circulo", "cuadrado" y "triangulo". El `switch` cubre los dos primeros, y el `default` asigna `f` a una constante `falta` de tipo `never`. Como `triangulo` no está manejado, el compilador muestra un error, obligándote a añadir su caso.

Error habitual: confiar en que el `default` cubre todo sin usar `never`. Si añades una nueva opción a la unión y no actualizas el `switch`, el código compila pero falla en tiempo de ejecución. Usa siempre la asignación a `never` para que el compilador te recuerde los casos faltantes.

```ts
type Figura = "circulo" | "cuadrado" | "triangulo";

function lados(f: Figura): number {
  switch (f) {
    case "circulo": return 0;
    case "cuadrado": return 4;
    default: {
      const falta: never = f;
      return falta;
    }
  }
}
console.log(lados("cuadrado"));
```
! 8 2322

? ¿Qué gana quien usa `never` en el `default`?
+ TypeScript le señala cada `switch` incompleto al agregar una opción
- El programa corre más rápido | Los tipos no afectan la velocidad.
- Puede borrar los demás casos | Al contrario: obliga a escribirlos todos.
= Es una alarma para tu yo del futuro: el error aparece justo donde falta código.
