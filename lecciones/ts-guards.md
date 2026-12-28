## TypeScript sigue tu lógica
Cuando compruebas un valor, TypeScript va descartando posibilidades. Se llama estrechar el tipo, y funciona con `typeof`, `===`, `in`, `instanceof` y `Array.isArray`.

Un `return` temprano también cuenta: lo que sigue ya no puede ser ese caso.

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
Los datos de fuera, como `JSON.parse` o una API, pueden ser cualquier cosa. `unknown` lo dice con honestidad: no te deja usarlos hasta que compruebes qué son.

`any` acepta lo mismo, pero no te obliga a nada. Ahí nacen los fallos.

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
Una función que devuelve `valor is Tipo` le enseña a TypeScript qué significa que dé `true`. Así reutilizas la comprobación, incluso con `filter`.

La responsabilidad es tuya: TypeScript confía en lo que dices.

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
Si agregas una opción a una unión, ¿cómo encuentras todos los lugares que hay que cambiar? Con `never`, el tipo de lo imposible.

Si llegaste al `default` y todavía queda una opción, asignarla a `never` es un error. El ejemplo olvidó `"triangulo"`: agrégale su caso.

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
