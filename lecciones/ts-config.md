## Las reglas del proyecto
En un proyecto TypeScript el archivo `tsconfig.json` actúa como un mapa: indica al compilador qué carpetas observar y con qué nivel de exigencia. El editor también lo lee para ofrecerte autocompletado y resaltado de errores. Así, todo el proyecto sigue las mismas normas sin que tengas que escribirlas en cada archivo.

El ejemplo muestra un objeto JSON con la sección `compilerOptions`. Allí activamos `strict`, fijamos el objetivo de JavaScript a `ES2022`, usamos módulos `ESNext` y la resolución de módulos tipo `bundler`. Con `noEmit: true` le decimos a TypeScript que solo revise tipos y no genere archivos. Finalmente, `include` limita la inspección a la carpeta `src`.

Consejo: coloca siempre `tsconfig.json` en la raíz del repositorio; de lo contrario el compilador podría no encontrarlo y usar la configuración por defecto, lo que suele producir comportamientos inesperados.

```json fijo
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "noEmit": true
  },
  "include": ["src"]
}
```

? ¿Qué hace `"include": ["src"]`?
+ Limita la revisión a los archivos de esa carpeta
- Copia `src` al resultado final | No copia nada: solo indica dónde mirar.
- Instala las dependencias de `src` | De eso se ocupa npm con `package.json`.
= Sin `include`, revisaría todos los archivos de TypeScript que encuentre en el proyecto.

## strict: siempre encendido
`strict` es como poner el cinturón de seguridad en tu coche: obliga a pensar en los peligros antes de arrancar. Cuando está activo, TypeScript te obliga a manejar explícitamente valores `null` o `undefined` y a declarar tipos para los parámetros, evitando sorpresas en tiempo de ejecución.

En el código se declara `const nombres = ["Ana", "Leo"]`. Luego `find` busca un nombre corto y el resultado se guarda en `corto`. Sin `strict`, si `find` devuelve `undefined` el siguiente `corto.toUpperCase()` pasaría silenciosamente y fallaría al ejecutar. Con `strict` TypeScript te advierte que `corto` puede ser `undefined` y debes tratar ese caso.

Error frecuente: asumir que `strict` está desactivado y omitir comprobaciones de nulidad. Siempre revisa el mensaje de error y añade una verificación (`if (corto) …`) o usa el operador de encadenamiento opcional (`corto?.toUpperCase()`).

```ts
const nombres = ["Ana", "Leo"];

const corto = nombres.find(n => n.length < 3);
console.log(corto.toUpperCase());
```
! 4 18048

? ¿Cuándo conviene activar `strict`?
+ Desde el primer día del proyecto
- Al final, cuando ya funciona todo | Aparecerían cientos de errores juntos.
- Solo en proyectos grandes | Los pequeños crecen, y activarlo al principio es gratis.
= En un proyecto viejo se puede activar por partes, pero cuesta mucho más.

## Quién genera el JavaScript
El navegador no entiende TypeScript; necesita que alguien elimine los tipos y produzca JavaScript. Herramientas modernas como Vite hacen esa transformación rápidamente y, al usar `noEmit`, delegan la generación del código a Vite mientras TypeScript solo verifica tipos.

El fragmento JSON muestra scripts npm: `dev` ejecuta Vite en modo desarrollo, `revisar` corre `tsc --noEmit` para validar tipos sin crear archivos, y `build` primero ejecuta `revisar` y, si todo está bien, lanza `vite build` para producir el bundle final.

Truco: nunca confíes en que el código se compila solo; incluye siempre el script de revisión (`tsc --noEmit`) en tu flujo de CI/CD. Así detectarás errores de tipos antes de que Vite intente empaquetar el proyecto.

```json fijo
{
  "scripts": {
    "dev": "vite",
    "revisar": "tsc --noEmit",
    "build": "npm run revisar && vite build"
  }
}
```

? La app abre bien con `vite`, pero hay un error de tipos. ¿Por qué no se nota?
+ Vite quita los tipos sin comprobarlos
- Vite corrige el error solo | No lo ve: ni lo busca ni lo arregla.
- Porque `strict` está apagado | Ni siquiera con `strict` lo comprobaría Vite.
= Lo verás en el editor o al ejecutar `tsc`. Con ese `build`, un error de tipos impide publicar.

## Error típico: callar los avisos
A veces surge la tentación de silenciar un error con `// @ts-ignore`. Ese comentario oculta cualquier aviso en la línea siguiente, incluso si el problema cambia con el tiempo, lo que puede generar bugs ocultos.

En el ejemplo, la función `area` espera un número, pero se llama con una cadena. Se usa `// @ts-expect-error` para indicar que se espera un error y se añade una razón. Cuando el error desaparece, TypeScript avisa que el comentario ya no es necesario, ayudándote a mantener el código limpio.

Recomendación: usa `// @ts-expect-error` solo cuando realmente no puedes evitar el error y siempre escribe una breve explicación. Evita `// @ts-ignore` porque oculta problemas y dificulta su detección futura.

```ts
function area(lado: number): number {
  return lado * lado;
}

// @ts-expect-error: probamos un dato incorrecto
console.log(area("3"));
```
> 9

? ¿Qué pasa si corriges el código y dejas `@ts-expect-error`?
```ts
// @ts-expect-error
const n: number = 3;
```
! 1 2578
+ TypeScript marca que ese comentario ya no hace falta
- Nada, se ignora | Eso pasa con `@ts-ignore`, y por eso se quedan para siempre.
- Vuelve a aparecer el error anterior | El error ya no existe.
= Un aviso silenciado tiene que tener fecha de salida, y este la tiene.
