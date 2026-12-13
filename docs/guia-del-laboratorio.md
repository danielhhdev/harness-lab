# Guía del laboratorio Cuentas claras

Cuentas claras es una API de gastos compartidos. Cada ampliación de la API sirve para practicar un control y comprobar su efecto. Por ejemplo, al añadir SQLite aparece una frontera de arquitectura que podemos proteger con una guarda.

El **harness de agente** guía y limita al agente durante una sesión. Incluye las instrucciones que lee, los permisos con los que trabaja y los hooks que corren en momentos concretos. El **harness de repositorio** valida los cambios de cualquiera que contribuya. Incluye los tests, las guardas, GitHub Actions y, más adelante, las reglas de merge.

Al cerrar cada fase, apunta aquí las piezas incorporadas, el motivo de cada una y cómo reproducir la prueba. Guarda los resultados concretos y los enlaces a las ejecuciones en [LAB.md](../LAB.md).

## Fase 0 · Arranque y primer check

**Estado:** integrada en `main` mediante el [PR #1](https://github.com/danielhhdev/harness-lab/pull/1). La ejecución local y la de GitHub Actions se verificaron con el test correcto y con un fallo intencionado.

### Una API pequeña que se puede probar

[`src/app.ts`](../src/app.ts) construye la aplicación Fastify y registra `GET /salud`. La ruta devuelve HTTP 200 con `{"ok":true}`. [`src/main.ts`](../src/main.ts) usa esa aplicación para arrancar el servidor en el puerto 3000.

Separar la construcción de la aplicación de su arranque permite que [`test/salud.test.ts`](../test/salud.test.ts) haga una petición HTTP simulada con `app.inject()`. El test comprueba el estado y el cuerpo de la respuesta, y cierra la aplicación al terminar. Puedes validar la ruta sin levantar un servidor ni reservar un puerto.

### Un comando para validar el proyecto

[`package.json`](../package.json) define `npm run check`. Cada paso responde a una pregunta distinta.

| Paso | Herramienta | Qué comprueba |
| --- | --- | --- |
| `npm run lint` | Biome | Si los archivos de código incumplen las reglas estáticas de lint. |
| `npm run typecheck` | TypeScript | Si el código respeta los tipos con la configuración estricta de [`tsconfig.json`](../tsconfig.json). |
| `npm test` | Vitest | Si la API se comporta como dice el test. |
| `npm run guards` | [Runner de guardas](../tools/guards/run.mjs) | Es el punto de entrada para las reglas propias del proyecto. En esta fase solo informa de que el registro está vacío. |

El comando encadena los cuatro pasos y se detiene en el primero que falle. Tener un único punto de entrada permite añadir guardas en la siguiente fase y aprovecharlas desde cualquier sitio que ya ejecute el check.

[`.node-version`](../.node-version) fija la versión principal de Node en 24 y [`package-lock.json`](../package-lock.json) registra las versiones resueltas de las dependencias. `npm ci` instala a partir de ese registro.

### El mismo check en GitHub Actions

El [workflow de CI](../.github/workflows/check.yml) se ejecuta en pull requests dirigidos a `main` y en pushes a esa rama. Prepara Node, instala las dependencias con `npm ci` y ejecuta `npm run check`. Esto hace visible en el PR si el cambio pasa o falla. La exigencia de un check verde para fusionar se practica en la fase 2.

```mermaid
flowchart LR
    A["Agente o persona cambia la API"] --> B["npm run check en local"]
    A --> C["Pull request a main"]
    C --> D["GitHub Actions ejecuta npm run check"]
    B --> E["Resultado en la terminal"]
    D --> F["Resultado en el pull request"]
```

### Las primeras instrucciones y permisos del agente

[`AGENTS.md`](../AGENTS.md) explica dónde vive la API, cómo escribir un test HTTP y qué comando ejecutar al acabar. [`CLAUDE.md`](../CLAUDE.md) importa ese archivo para que Claude Code use las mismas instrucciones.

[`.claude/settings.json`](../.claude/settings.json) añade reglas para Claude Code. Autoriza los comandos habituales de validación y configura restricciones sobre la lectura de `.env*` y los pushes. Las instrucciones describen el procedimiento y las reglas de permisos se aplican al uso de herramientas. La aplicación de estas reglas en una sesión de Claude Code queda pendiente de prueba.

### Cómo se comprobó

1. Se ejecutó `npm run check` con el test esperando HTTP 200. Pasó en local y en el primer check del PR.
2. Se cambió solo la expectativa del test a HTTP 201. La API devolvió 200 y Vitest hizo fallar el check. [Ejecución roja en Actions](https://github.com/danielhhdev/harness-lab/actions/runs/46633466435)
3. Se restauró la expectativa a HTTP 200 y el check pasó de nuevo. [Ejecución verde en Actions](https://github.com/danielhhdev/harness-lab/actions/runs/46633737575)

Esta prueba demuestra que el circuito detecta un fallo de comportamiento en la API y que el resultado llega al PR.

Como primera tarea de banco, una sesión nueva de Codex añadió `GET /version` y su test en dos archivos. Tardó **2 min 15 s** y pasó al primer intento tanto el check local como el del PR. El [diario del laboratorio](../LAB.md) recoge el commit de partida y los resultados para compararlos con ejecuciones posteriores. [PR #2](https://github.com/danielhhdev/harness-lab/pull/2) · [CI #7](https://github.com/danielhhdev/harness-lab/actions/runs/46636762952)

## Fase 1 · Dominio y primeras guardas

**En curso.** La primera regla de [`G-LAYERS`](../tools/guards/layers.mjs) comprueba que un archivo TypeScript de `src/domain/` no importe desde `src/infra/` mediante una ruta relativa. El dominio ya incluye los tipos Grupo y Gasto y la función [calcularSaldos](../src/domain/saldos.ts). [Sus pruebas](../test/saldos.test.ts) cubren casos concretos y una propiedad de conservación sobre 1000 listas de gastos generadas. La API todavía no expone este cálculo por HTTP. Mantener fuera el acceso a datos permite probar ese cálculo por sí solo y cambiar la persistencia sin tocarlo.

### Cómo funciona la primera guarda

1. La guarda recorre `src/domain/` y usa el analizador de TypeScript de Babel para localizar imports y reexportaciones con rutas literales, incluso si ocupan varias líneas. Los comentarios quedan fuera de esa búsqueda.
2. Resuelve cada ruta relativa desde el archivo que la contiene. Si apunta a `src/infra/`, el [runner de guardas](../tools/guards/run.mjs) muestra la regla, el archivo, la línea y el import. El runner devuelve un error y `npm run check` falla.
3. Las [pruebas de la guarda](../tools/guards/layers.test.mjs) usan dos ejemplos. El [válido](../tools/guards/fixtures/g-layers/good/src/domain/saldos.ts) importa otro archivo del dominio. El [inválido](../tools/guards/fixtures/g-layers/bad/src/domain/saldos.ts) importa desde infraestructura. La segunda prueba exige que se notifique `G-LAYERS` con el import y la ubicación esperados.

Esta primera regla se puede ejecutar por separado con `npm run guards`. El comando `npm run check` también corre las pruebas de la guarda y después la aplica al código real.

### Próximas piezas

Quedan por incorporar el registro de guardas, las reglas de dinero y tamaño y el hook de fin de turno. El hook ejecutará el mismo check del repositorio para que el agente reciba el fallo y pueda corregirlo antes de entregar.

Para estudiar esta fase, abre la [ruta de formación](formacion/README.md) o ve directamente a la [práctica sobre el alcance de G-LAYERS](formacion/v2/04.md).

## Fase 2 · SQLite y checks obligatorios

**Prevista.** Con SQLite aparecerán migraciones que deben conservarse una vez integradas. Se añadirán guardas para detectar cambios a migraciones anteriores y tests omitidos. En GitHub se exigirá un PR y un check verde para fusionar en `main`.

La prueba consistirá en abrir un PR con una migración antigua modificada, verificar que GitHub bloquea el merge y corregir el cambio añadiendo una migración nueva.

## Fase 3 · Protección del propio harness

**Prevista.** Se practicarán permisos más acotados, aislamiento y revisión de cambios en guardas y workflows. Las excepciones tendrán una justificación y una fecha de caducidad para que puedan revisarse.

Se probará qué control responde cuando se omite un test, caduca una excepción o se modifica el workflow. Cada caso debe dejar una evidencia que permita señalar qué pieza intervino.

## Fase 4 · De una issue a un pull request

**Prevista.** Un workflow manual recibirá una issue acotada, lanzará al agente en una rama de trabajo y comprobará el resultado antes de abrir un PR para revisión humana. Se probará también un revisor de solo lectura con cambios que contengan errores conocidos.

La prueba será seguir una issue desde que se dispara el workflow hasta que el PR muestra el cambio y su resultado de CI.

## Fase 5 · Medición y cierre

**Prevista.** Se repetirán las mismas tareas desde estados iniciales equivalentes con dos configuraciones del agente. El check del repositorio se mantendrá fijo durante la comparación. Se registrarán intentos, tiempo, primer check y fallos detectados.

El resultado será una explicación, con enlaces a pruebas concretas, de qué piezas ayudaron, qué reglas dieron falsos positivos y qué conviene ajustar antes de trasladar lo aprendido a CRAFT.
