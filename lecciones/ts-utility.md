## Un tipo a partir de otro
En TypeScript, un tipo utilitario transforma otro tipo para adaptarlo a nuevas necesidades. `Partial<T>` convierte todas las propiedades de `T` en opcionales, útil cuando solo quieres actualizar partes de un objeto. Al usarlo, cualquier cambio futuro en `T` se refleja automáticamente en `Partial<T>`.

En el ejemplo, la función `cambiar` recibe un objeto `t` de tipo `Tarea` y un objeto `cambios` de tipo `Partial<Tarea>`. Al hacer `return { ...t, ...cambios }`, se combinan las propiedades, sobrescribiendo solo las que se incluyan en `cambios`.

Tip: No copies la definición de `Tarea` para crear una versión opcional; usa siempre `Partial<T>` para mantener la coherencia y evitar duplicaciones.

```ts
interface Tarea {
  id: number;
  texto: string;
  hecha: boolean;
}

function cambiar(t: Tarea, cambios: Partial<Tarea>): Tarea {
  return { ...t, ...cambios };
}

const t = { id: 1, texto: "Leer", hecha: false };
console.log(cambiar(t, { hecha: true }));
```
> { id: 1, texto: "Leer", hecha: true }

? ¿Qué es el tipo `Cambios`?
```ts
type Punto = { x: number; y: number };
type Cambios = Partial<Punto>;
```
+ `{ x?: number; y?: number }`
- `{ x: number } | { y: number }` | Eso obliga a tener al menos una. `Partial` permite que falten todas.
- `{ x: undefined; y: undefined }` | Pueden faltar o tener un número.
= `Required` hace lo contrario: vuelve todo obligatorio.

## Elegir y quitar
`Pick<T, K>` y `Omit<T, K>` son herramientas para seleccionar o excluir propiedades específicas de un tipo. `Pick` mantiene solo las propiedades nombradas, mientras `Omit` elimina las indicadas, dejando el resto.

En el código, `UsuarioNuevo` se define con `Omit<Usuario, "id">`, eliminando la propiedad `id`. Luego `Publico` usa `Pick<Usuario, "id" | "nombre">` para conservar solo `id` y `nombre`. La función `crear` combina un nuevo usuario con un `id` generado y devuelve solo las propiedades públicas.

Evita confundir `Pick` y `Omit`: recuerda que `Pick` selecciona y `Omit` excluye. Usar el tipo incorrecto puede hacer que la función reciba o devuelva propiedades inesperadas.

```ts
interface Usuario {
  id: number;
  nombre: string;
  clave: string;
}
type UsuarioNuevo = Omit<Usuario, "id">;
type Publico = Pick<Usuario, "id" | "nombre">;

function crear(datos: UsuarioNuevo): Publico {
  const usuario: Usuario = { id: 7, ...datos };
  return { id: usuario.id, nombre: usuario.nombre };
}

console.log(crear({ nombre: "Ana", clave: "secreta" }));
```
> { id: 7, nombre: "Ana" }

? ¿Qué va en el hueco para quitar solo la clave?
```ts
type User = { id: number; clave: string };
type Seguro = ____;

const u: Seguro = { id: 1 };
console.log(u.id);
```
> 1
+ `Omit<User, "clave">`
- `Pick<User, "clave">` | Se queda justo con la que quieres quitar.
- `Partial<User, "clave">` | `Partial` recibe un solo tipo y no quita nada.
= Si la lista de lo que quieres es corta, usa `Pick`; si es más corta la de lo que sobra, `Omit`.

## Diccionarios
`Record<Claves, Valor>` describe un objeto cuyo conjunto de claves es fijo y cada clave tiene un valor del mismo tipo. Es ideal para crear diccionarios con claves conocidas.

El ejemplo define `Nivel` como una unión de cadenas y luego crea `colores` como `Record<Nivel, string>`, obligando a proporcionar un color para cada nivel. El segundo bloque muestra un `Record<string, number>` usado para contar letras en una cadena.

Consejo: Cuando uses `Record` con una unión, TypeScript te obligará a cubrir todas las claves. No olvides agregar la nueva clave si la unión cambia, de lo contrario obtendrás un error de tipo.

```ts
type Nivel = "bajo" | "medio" | "alto";

const colores: Record<Nivel, string> = {
  bajo: "verde",
  medio: "amarillo",
  alto: "rojo"
};

const cuenta: Record<string, number> = {};
for (const letra of "ana") {
  cuenta[letra] = (cuenta[letra] ?? 0) + 1;
}

console.log(colores.alto);
console.log(cuenta);
```
> rojo
> { a: 2, n: 1 }

? ¿Qué está mal?
```ts
type Nivel = "bajo" | "alto";
const puntos: Record<Nivel, number> = { bajo: 1 };
```
! 2 2741
+ Falta la clave `alto`
- Las claves tienen que ser `string` | Pueden ser una unión de textos, y es mejor.
- `1` no es un número válido | Lo es. El problema es lo que no está.
= `Record` con una unión exige todas las claves. Si pueden faltar, usa `Partial<Record<Nivel, number>>`.

## Error típico: repetir la definición
Repetir manualmente la definición de un tipo puede causar inconsistencias, ya que los cambios no se reflejan en ambos lugares. Para evitarlo, extrae el tipo de un valor existente con `typeof` o de una función con `ReturnType`.

En el ejemplo, `PREDETERMINADO` es un objeto y `Ajustes` se obtiene con `typeof PREDETERMINADO`. La función `cargar` combina valores por defecto con los guardados usando `Partial<Ajustes>`. `Resultado` se infiere con `ReturnType<typeof cargar>`.

Tip: Usa `typeof` y `ReturnType` siempre que necesites un tipo derivado de un valor o función existente. Así garantizas que los tipos estén sincronizados y reduces la posibilidad de errores silenciosos.

```ts
const PREDETERMINADO = { tema: "claro", tamano: 14 };
type Ajustes = typeof PREDETERMINADO;

function cargar(guardado: Partial<Ajustes>): Ajustes {
  return { ...PREDETERMINADO, ...guardado };
}
type Resultado = ReturnType<typeof cargar>;

const r: Resultado = cargar({ tamano: 18 });
console.log(r);
```
> { tema: "claro", tamano: 18 }

? ¿Qué es el tipo `Ajustes` del ejemplo?
```ts
const PREDETERMINADO = { tema: "claro", tamano: 14 };
type Ajustes = typeof PREDETERMINADO;
```
+ `{ tema: string; tamano: number }`
- `{ tema: "claro"; tamano: 14 }` | Eso sería con `as const`. Las propiedades de un objeto pueden cambiar.
- `object` | `typeof` conserva la forma completa.
= Una sola fuente de verdad: el valor. El tipo lo sigue.
