# Harness Engineering — Volumen 01: Fundamentos

> Harness Lab · Edición 2.0 · 13 de diciembre de 2026

[Ruta de estudio](../README.md) · [PDF](Harness_Engineering_Volumen_01_Fundamentos.pdf) · [Unidad 01](../v2/01.md) · [Repaso](../../auditoria-formacion/repaso-01.md)

**Cómo utilizar esta edición.** Escribe una primera respuesta a la pregunta de cada capítulo. Busca después el caso resuelto y contrasta tu criterio con el de la práctica. [Guía de ejecución](../v2/practicas/README.md) · [Cuaderno](../v2/cuaderno.md).

## Guía de estudio

Este es el primer volumen de una colección dedicada a Harness Engineering. Parte de los tres roadmaps de Harness Lab y amplía su alcance con fundamentos de sistemas agénticos y fuentes técnicas publicadas hasta el 11 de diciembre de 2026. Está escrito para profesionales de software que quieren entender los mecanismos antes de configurar herramientas.

**Objetivos.** Al finalizar podrás definir un harness, distinguir un runtime de un modelo o framework, explicar el ciclo de ejecución de un agente, elegir entre workflows y agentes, clasificar los mecanismos que rodean una ejecución y diseñar una arquitectura mínima con responsabilidades claras.

**Ruta de lectura.** El capítulo 1 desarrolla los fundamentos de ingeniería. El capítulo 2 describe cómo funcionan los agentes. El capítulo 3 conecta los tipos de harness y sus fronteras. Las secciones se agrupan en unidades prácticas y los repasos incluyen soluciones. El caso integrado permite comprobar si puedes aplicar las ideas sin depender de un producto concreto.

**Criterio editorial.** Las referencias numeradas apuntan a la bibliografía final. Los diagramas, la taxonomía y la escala de autonomía son modelos didácticos. L1–L3 identifican los planes del proyecto. Los casos remiten al código de referencia cuando describen una función implementada. Las ampliaciones de producto se indican como propuestas.

> **Cómo estudiar:** Lee una unidad, reproduce el diagrama sin mirar y explica quién decide, quién ejecuta y quién verifica. Después contesta las preguntas de repaso. Los detalles de implementación pertenecen a los volúmenes posteriores.

```mermaid
flowchart TD
n0["Fundamentos / cap. 1"]
n1["Agentes / cap. 2"]
n2["Capas / cap. 3"]
n3["Caso integrado / práctica"]
n0 --> n1 --> n2 --> n3
```

## Índice

- [1.1 · Qué es un harness](#seccion-1-1)
- [1.2 · Qué es el Harness Engineering](#seccion-1-2)
- [1.3 · Origen y evolución del concepto](#seccion-1-3)
- [1.4 · Qué problemas resuelve](#seccion-1-4)
- [1.5 · Por qué un buen modelo no basta](#seccion-1-5)
- [1.6 · Prompt, Context y Harness Engineering](#seccion-1-6)
- [1.7 · Spec-Driven Development (SDD)](#seccion-1-7)
- [1.8 · Intent-Driven Development (IDD)](#seccion-1-8)
- [1.9 · Agentic Engineering y Agent-First Development](#seccion-1-9)
- [1.10 · El papel del ingeniero de software](#seccion-1-10)
- [R1 · Repaso del capítulo 1](#seccion-r1)
- [2.1 · Qué es un agente](#seccion-2-1)
- [2.2 · LLM, asistente, agente y sistema agéntico](#seccion-2-2)
- [2.3 · Modelo, agente, harness, runtime y framework](#seccion-2-3)
- [2.4 · Anatomía de un agente](#seccion-2-4)
- [2.5 · Razonamiento, planificación, acción y observación](#seccion-2-5)
- [2.6 · Tool calling y function calling](#seccion-2-6)
- [2.7 · Workflows deterministas y agentes autónomos](#seccion-2-7)
- [2.8 · Niveles de autonomía](#seccion-2-8)
- [2.9 · Agentes individuales y sistemas multiagente](#seccion-2-9)
- [2.10 · Limitaciones y modos de fallo](#seccion-2-10)
- [R2 · Repaso del capítulo 2](#seccion-r2)
- [3.1 · Harness de agente (Agent Harness)](#seccion-3-1)
- [3.2 · Harness de repositorio (Repository Harness)](#seccion-3-2)
- [3.3 · Harness de evaluación (Evaluation Harness)](#seccion-3-3)
- [3.4 · Harness de ejecución y aislamiento](#seccion-3-4)
- [3.5 · Harness de orquestación](#seccion-3-5)
- [3.6 · Harness de seguridad y gobernanza](#seccion-3-6)
- [3.7 · Inner Harness y Outer Harness](#seccion-3-7)
- [3.8 · Meta-harness y gestión de múltiples harnesses](#seccion-3-8)
- [3.9 · Harnesses genéricos y especializados](#seccion-3-9)
- [3.10 · Harnesses locales, remotos y gestionados](#seccion-3-10)
- [3.11 · Relaciones entre las capas](#seccion-3-11)
- [R3 · Repaso del capítulo 3](#seccion-r3)
- [C1 · Caso integrado: Cuentas claras](#seccion-c1)
- [C2 · Caso integrado: ejecución y reparación](#seccion-c2)
- [C3 · Caso integrado: medir antes de evolucionar](#seccion-c3)
- [Glosario](#glosario)
- [Bibliografía](#bibliografia)

## Capítulo 1. Fundamentos del Harness Engineering

**¿Aceptarías una API que supera mil pruebas de conservación del dinero y devuelve cero a todos los participantes?** [Unidad 01](../v2/01.md) · [Caso resuelto](#caso-1)

<a id="seccion-1-1"></a>

### 1.1 · Qué es un harness

**Un harness reúne los mecanismos que convierten las propuestas de un modelo en acciones controladas y en resultados que podemos comprobar.** Para reconocerlo en un sistema, sigue una solicitud de principio a fin. Identifica quién selecciona la información, quién puede ejecutar la acción y quién decide que el resultado es suficiente.

En inglés, harness significa arnés. La metáfora es útil si no se reduce a una correa de seguridad: además de limitar, el arnés proporciona capacidades. Un LLM recibe una entrada y produce una salida. Para que esa salida se convierta en una búsqueda, una edición o una ejecución, necesitamos software que interprete la propuesta, determine si está autorizada, la ejecute y devuelva al modelo la evidencia obtenida.

En sentido estricto, el **Agent Harness** es ese software de ejecución: bucle, integración con el modelo, herramientas, contexto, persistencia y controles. Tiene una responsabilidad distinta de la interfaz de chat y del modelo que invoca. En sentido amplio, Harness Engineering también abarca el diseño del entorno externo en el que trabaja un agente: repositorio, validaciones, documentación, CI y mecanismos de revisión. Conviene especificar qué acepción estamos usando. [1, 2, 9]

**Interacción mínima de un agente**

```mermaid
flowchart TD
U[Usuario / objetivo] --> H[Harness / coordina]
H <--> M[Modelo / propone]
H <--> T[Herramienta / actúa]
```

La herramienta devuelve evidencia al harness; este prepara la siguiente consulta al modelo.

**Ejemplo.** Pides a un agente que añada una ruta HTTP. El modelo puede sugerir leer un fichero. El harness comprueba la ruta, permite la lectura, devuelve el contenido, ejecuta una edición posterior y recoge el resultado de los tests. El repositorio, por su parte, rechaza una integración que infrinja una frontera arquitectónica. Son responsabilidades distintas aunque el usuario vea un único producto.

Un harness no vuelve determinista al modelo. Reduce la superficie de decisiones arriesgadas y permite comprobar las consecuencias. Sus controles solo son tan fuertes como su implementación, sus permisos y el entorno que los hace cumplir.

> **Idea esencial:** El modelo decide qué proponer; el harness decide qué puede ejecutarse, cómo se ejecuta y qué evidencia se devuelve. El sistema completo decide si el resultado es aceptable.

<a id="seccion-1-2"></a>

### 1.2 · Qué es el Harness Engineering

**Disciplina de diseño, construcción, evaluación y evolución de los mecanismos que hacen posible un trabajo agéntico fiable.**

La ingeniería del harness transforma un objetivo de negocio en un entorno donde un agente puede avanzar con información suficiente y sin depender continuamente de instrucciones humanas. Se parece a la ingeniería de plataformas: en vez de pedir a cada desarrollador que recuerde todas las normas, se crean caminos de trabajo reproducibles, interfaces claras y controles automáticos. La novedad es que el actor que usa esa plataforma puede generar decisiones probabilísticas.

Hay cuatro preguntas de diseño. **Capacidades:** ¿qué acciones necesita? **Información:** ¿qué evidencia necesita antes de decidir? **Control:** ¿qué acciones deben denegarse o escalarse? **Verificación:** ¿cómo sabemos que el resultado cumple el objetivo? Una respuesta escrita en un prompt puede orientar, pero no sustituye un mecanismo que observe y haga cumplir la política.

**Ciclo de ingeniería**

```mermaid
flowchart TD
n0["Definir resultado"]
n1["Diseñar entorno"]
n2["Ejecutar y medir"]
n3["Mejorar controles"]
n0 --> n1 --> n2 --> n3
```

Se vuelve a la definición con los fallos observados y los resultados de las evals.

**Caso.** Una tarea falla porque el agente desconoce el comando de compilación. Primero documentamos el comando y medimos de nuevo. Si el agente lo omite repetidamente, podemos hacer que un hook lo ejecute al finalizar. Si un fallo no debe llegar a la rama principal, añadimos un check obligatorio del servidor que el agente no pueda alterar unilateralmente. Cada intervención tiene un coste y una autoridad diferente.

El harness se trata como software de producción: versionado, pruebas, revisión, observabilidad, gestión de riesgos y responsable de mantenimiento. No basta con copiar configuraciones populares. Se empieza con el mínimo necesario y se incorporan mecanismos según las necesidades del caso. [2, 3, 10, 11]

> **Pregunta de diseño:** Si el agente ignora una regla, ¿qué ocurre realmente? Si la respuesta es «nada», la regla es una instrucción, no un control obligatorio.

<a id="seccion-1-3"></a>

### 1.3 · Origen y evolución del concepto

**La práctica tiene raíces anteriores a los LLM; el nombre actual se consolidó al hacerse visibles los problemas de los agentes de larga duración.**

En testing tradicional, un test harness prepara entradas y entorno, ejecuta una unidad y compara salidas. En software, los runtimes, sandboxes, controladores de workflows y plataformas CI ya resuelven problemas de ejecución y verificación. La ingeniería de agentes reutiliza estas ideas, con una diferencia: una parte de las decisiones se delega a un modelo que no sigue una ruta fija.

**Hitos seleccionados, no exhaustivos**

```mermaid
flowchart TD
n0["2022–23: ReAct intercala decisiones y acciones [4]"]
n1["Dic. 2024: Anthropic distingue workflows de agentes [3]"]
n2["2025: contexto y trabajo multisesión [5, 6]"]
n3["Ene.–abr. 2026: Codex loop, entorno agent-first, componentes desacoplados [1, 2, 7]"]
n4["Sep.–dic. 2026: estudios de arquitectura, seguridad y coste [9, 11, 12]"]
n0 --> n1 --> n2 --> n3 --> n4
```

El cambio de foco es importante: primero se buscaba conseguir una buena respuesta; después, mantener coherencia durante varias llamadas; finalmente, entregar un resultado externo verificable. Estas etapas se superponen. Un buen prompt sigue siendo útil, y una aplicación de una sola llamada puede ser la solución adecuada.

En 2026 se observan dos líneas de trabajo complementarias: **runtime como plataforma reutilizable** y **entornos de desarrollo preparados para agentes**. La primera separa interfaces, sesiones y ejecución; la segunda convierte estándares del proyecto en herramientas y comprobaciones. Estudios recientes también cuestionan el coste de añadir capas cuando no mejoran los resultados.

> **Cómo leer la actualidad:** Una propuesta nueva no se convierte automáticamente en una buena práctica. Distingue mecanismos consolidados de informes de fabricantes, prepublicaciones y métodos que aún necesitan replicación.

<a id="seccion-1-4"></a>

### 1.4 · Qué problemas resuelve

**El harness reduce la distancia entre una respuesta plausible y un resultado real, mantenible y autorizado.**

Un agente puede equivocarse por falta de información, por seleccionar una acción incorrecta o por no advertir que un resultado es incompleto. También puede ejecutar correctamente una acción que no debería realizar. La arquitectura debe separar estos problemas: recuperar más contexto no resuelve una autorización defectuosa; restringir la red no demuestra que un cálculo sea correcto.

**Fallo → respuesta de ingeniería**

| Problema | Mecanismo | Evidencia |
| --- | --- | --- |
| Desconoce el proyecto | Documentación y búsqueda de contexto | Selecciona la ruta y el comando correctos |
| Da por terminado un cambio roto | Tests y verificación al finalizar | Resultado registrado, no una afirmación |
| Invoca una operación no autorizada | Política + aislamiento + permisos del servicio | Acción denegada |
| Pierde progreso | Estado durable y checkpoints | Otra sesión retoma la tarea |
| Repite trabajo sin avanzar | Límites y detector de estancamiento | Termina como bloqueado |
| Cambia las propias reglas | Protección externa de CI y revisión | No integra el cambio sin aprobación |

**Caso.** Un agente implementa la división de gastos con decimales y todos los tests existentes pasan. El problema no era necesariamente de razonamiento: la especificación de dinero era ambigua o faltaban invariantes en los tests. Añadir una regla de céntimos enteros y pruebas de conservación del saldo crea señales útiles para el siguiente intento. Un test que solo comprueba el estado HTTP 200 no basta.

Los mecanismos deben proporcionar feedback accionable. Un rechazo que identifica la regla, archivo, motivo y corrección admisible es más útil que un mensaje genérico. El fallo tiene que producir una decisión: reintentar, cambiar el enfoque, escalar o terminar.

> **Límite:** El harness puede imponer propiedades concretas; no puede garantizar por sí solo que se hayan identificado todas las propiedades relevantes del negocio.

<a id="seccion-1-5"></a>

### 1.5 · Por qué un buen modelo no basta

**El éxito de una tarea depende de la interacción entre modelo, herramientas, contexto, entorno, objetivo y evaluación; no existe un modelo universalmente mejor.**

Imagina un modelo capaz de resolver un problema de Java pero que no puede leer el repositorio ni ejecutar Maven. Podría generar una solución genérica; no podría comprobar que compila con las dependencias reales. Al permitir lectura y tests, el modelo dispone de evidencia nueva que puede corregir su propuesta. Si las herramientas son lentas o devuelven miles de líneas irrelevantes, el mismo modelo puede rendir peor.

La relación no es monotónica. Un harness con más agentes, más prompts y más herramientas puede consumir tiempo y tokens sin aportar información decisiva. El preprint HarnessTax, del 3 de diciembre de 2026, compara ocho modelos en tres harnesses y cuatro benchmarks; para varios escenarios observa diferencias de coste mayores que las diferencias de éxito. En un ejemplo, activar subagentes en Codex triplicó el coste en Terminal-Bench 2.0 sin mejorar la tasa de éxito. No es una ley general ni una prueba de que los controles de seguridad sobren. [12]

**Experimento ilustrativo (datos inventados)**

| Configuración | Éxitos / 20 | Coste total | Coste / éxito |
| --- | --- | --- | --- |
| Modelo A + harness básico | 12 | 10 € | 0,83 € |
| Modelo A + harness con checks | 16 | 12 € | 0,75 € |
| Modelo A + equipo de agentes | 16 | 24 € | 1,50 € |

La comparación debe mantener constantes el modelo, versión, tareas, presupuesto, entorno y criterios de éxito, y repetir las ejecuciones. Medir solo el número de tokens premia soluciones baratas pero incorrectas; medir solo aciertos puede ocultar un coste inaceptable. Los números de arriba enseñan el cálculo, no son resultados del laboratorio.

> **Regla:** Mejora primero el cuello de botella demostrado. Un cambio de modelo, de herramienta o de harness es una hipótesis que se debe evaluar, no una garantía de mejora.

<a id="seccion-1-6"></a>

### 1.6 · Prompt, Context y Harness Engineering

**Tres ámbitos complementarios que operan a escalas distintas; no son etapas que invaliden las anteriores.**

**Diferencias de responsabilidad**

| Disciplina | Pregunta central | Artefacto típico |
| --- | --- | --- |
| Prompt Engineering | ¿Qué instrucción o formato favorece esta respuesta? | Prompt, ejemplos, esquema |
| Context Engineering | ¿Qué información necesita el modelo ahora? | Recuperación, historial filtrado, resumen |
| Harness Engineering | ¿Cómo ejecuta el sistema acciones y valida resultados? | Runtime, herramientas, política, tests |

**Prompt Engineering.** Al pedir que una respuesta tenga campos `rule`, `file` y `message`, aclaras el formato. Puedes añadir ejemplos de errores correctos. La salida sigue siendo generada: la aplicación debe validarla antes de usarla.

**Context Engineering.** En lugar de incluir todo el repositorio, seleccionas la especificación, los ficheros relacionados, las decisiones arquitectónicas y el resultado del último test. La selección puede cambiar en cada vuelta. Un documento desactualizado o un log enorme puede desplazar información útil; por eso el contexto tiene un presupuesto y una procedencia. [5]

**Harness Engineering.** Registras herramientas para leer el código y correr tests, aplicas permisos, mantienes el estado del loop y haces que una validación independiente decida si se puede completar la tarea. Diseñas también qué pasa si una herramienta falla o el agente agota el presupuesto.

**Un mismo cambio en tres niveles**

```mermaid
flowchart TD
n0["Prompt / respeta capas"]
n1["Contexto / ADR y rutas"]
n2["Harness / check y política"]
n0 --> n1 --> n2
```

El último nivel incluye, pero no se agota en, los dos primeros.

Si el agente incumple una convención, empieza diagnosticando. Si no conoce la norma, recupera el documento correcto. Si la entiende pero la infringe, añade una comprobación. Si la comprobación es opcional, distingue entre una ayuda local y un gate obligatorio.

> **Antipatrón:** Intentar resolver todos los fallos añadiendo más texto a AGENTS.md. Una instrucción larga y una instrucción ejecutable son cosas diferentes.

<a id="seccion-1-7"></a>

### 1.7 · Spec-Driven Development (SDD)

**SDD pone la especificación antes de la implementación y la utiliza como contrato para orientar y validar el trabajo.**

En desarrollo asistido por IA, una especificación expresa qué comportamiento se desea, restricciones, criterios de aceptación y casos límite. Puede vivir en Markdown, tickets, contratos API o ejemplos ejecutables. No necesita ser una plantilla enorme. Lo importante es que se pueda relacionar con el cambio y que se actualice cuando cambie el objetivo. Existen distintas implementaciones de SDD, no un único procedimiento estándar. [13]

**Flujo de trabajo SDD**

```mermaid
flowchart TD
n0["Especificación"]
n1["Diseño y tareas"]
n2["Implementación"]
n3["Validación"]
n0 --> n1 --> n2 --> n3
```

Si una prueba revela una ambigüedad, se revisa el contrato antes de seguir.

**Ejemplo de especificación para una futura ruta HTTP.** POST /grupos/:id/gastos registra un importe entero de céntimos. En esta propuesta solo se admiten miembros del grupo y un importe positivo. Se presupone una identidad de prueba. En el reparto igual, cada uno de los primeros participantes recibe un céntimo adicional hasta agotar el resto. Así, 1000 entre tres da 334, 333 y 333. La función de cálculo de la base admite también cero. La restricción positiva pertenece a esta propuesta de entrada HTTP.

El harness de agente proporciona la lectura de la spec, herramientas de implementación y feedback. El de repositorio verifica restricciones y tests. La propia spec debe revisarse por quien conoce el negocio: si el requisito omite un caso, una implementación que lo cumpla literalmente puede ser inadecuada.

SDD no significa que toda decisión de diseño se fije antes de programar. Puedes dejar al agente escoger detalles dentro de fronteras explícitas. Tampoco todos los tests deben ser generados por el mismo agente que implementa: los criterios independientes disminuyen el riesgo de confirmar sus propios errores.

> **Artefacto útil:** Relaciona cada requisito crítico con al menos un criterio de aceptación y la comprobación que lo respalda. Revisa cambios simultáneos de código y especificación.

<a id="caso-1"></a>

### Qué puede prometer una prueba

Supón que Ana paga 1000 céntimos por Ana, Bea y Carlos, en ese orden. Su cuota es 334 y ya adelantó 1000. Por eso su saldo es +666. Los otros dos deben 333 cada uno. El contrato contiene una **invariante**, una condición que debe valer para cualquier entrada válida, y una **regla de asignación**, que determina qué valor recibe cada persona.

| Implementación | Saldos en el orden indicado | Suma | Veredicto por persona |
|---|---|---:|---|
| Acierta el reparto | +666, −333, −333 | 0 | Aceptar este caso |
| Olvida todas las deudas | 0, 0, 0 | 0 | Rechazar |
| Invierte los signos | −666, +333, +333 | 0 | Rechazar |

Una condición necesaria excluye ciertos errores. Para saber cuáles sobreviven, inventa una función incorrecta que la satisfaga. Esta operación orienta el siguiente test. Repetir la misma propiedad sobre un millón de entradas seguiría dejando pasar la función constante.

**Compruébalo.** Calcula el saldo de Carlos si ahora paga él y el orden permanece fijo. Su cuota sigue siendo 333. Una implementación que colocase siempre al pagador al principio le devolvería 666 en lugar de 667.

<a id="seccion-1-8"></a>

### 1.8 · Intent-Driven Development (IDD)

**El desarrollo orientado a intención explicita el resultado deseado, el porqué y las decisiones que el agente puede tomar por sí mismo.**

Intent-Driven Development es una familia de propuestas emergentes, no un estándar normativo universal. En este manual usamos la distinción práctica entre **intención** (objetivo, motivación y límites de decisión) y **especificación** (comportamiento y restricciones verificables). No son incompatibles: el valor de preservar la intención es que una solución pueda revisarse incluso si cambia la implementación técnica. [14, 15]

**De la intención a la evidencia**

| Nivel | Ejemplo |
| --- | --- |
| Intención | Evitar errores de dinero que generen discusiones entre amigos |
| Restricción | No utilizar decimales monetarios en el dominio |
| Especificación | Reparto entero, resto determinista y saldo total cero |
| Evidencia | Test de propiedades y casos límite independientes |

El agente necesita saber qué puede negociar. Puede cambiar el nombre de una función si sigue las convenciones; no debería modificar por su cuenta una política de reparto que altera quién paga. Si una nueva situación contradice la intención, el runtime debe permitir detenerse y solicitar una decisión humana. La intención no se puede inferir con certeza de todos los datos de entrenamiento ni reconstruir siempre a partir del código.

**Ejemplo de migración:** preservar el comportamiento legacy observable y adoptar las convenciones del destino. Cambiar una tecnología puede ser una decisión delegada; eliminar una regla de negocio por parecer obsoleta no lo es sin aprobación. Los tests de caracterización, contratos y decisiones documentadas conectan intención y evidencia.

> **Pregunta clave:** ¿La implementación satisface el motivo real del requisito o solo una lectura superficial de sus palabras? Documenta las decisiones no delegadas y quién puede resolverlas.

<a id="seccion-1-9"></a>

### 1.9 · Agentic Engineering y Agent-First Development

**Diseñar procesos y entornos para que personas y agentes colaboren durante el ciclo de vida del software.**

Agentic Engineering es un paraguas amplio: diseño de sistemas agénticos, calidad, operaciones, seguridad y colaboración humano-agente. Agent-First Development suele describir un enfoque en que el agente es un actor principal de la implementación y el entorno se prepara para que pueda navegar, probar y entregar cambios. No implica necesariamente eliminar la revisión humana ni que el agente sea propietario del producto.

En un proceso tradicional, el equipo comparte conocimiento en reuniones, conversaciones y documentación. Un agente solo puede usar la información que se le proporciona o que tiene capacidad de recuperar. Un entorno agent-first hace accesibles los contratos, decisiones y comandos mediante interfaces estables; también permite obtener feedback sin depender de que alguien observe cada paso.

**De asistencia a delegación controlada**

```mermaid
flowchart TD
n0["Autocompletar"]
n1["Conversar sobre código"]
n2["Ejecutar tareas"]
n3["Entregar cambios verificables"]
n0 --> n1 --> n2 --> n3
```

Aumentar autonomía requiere reevaluar permisos, pruebas y responsabilidad humana.

OpenAI describe en febrero de 2026 un proyecto orientado a agentes donde la estructura del repositorio y las herramientas se adaptaron a Codex. Sus decisiones de integración son específicas de ese entorno; no se deben trasladar automáticamente a banca, seguros o sistemas de alto impacto. [2]

**Aplicación.** En un repositorio empresarial, la plataforma puede permitir a un agente realizar una modificación completa en una rama temporal y producir una pull request con pruebas. La decisión de introducir el cambio puede corresponder a CI, reglas de aprobación y responsables humanos. El objetivo no es que la IA haga todo, sino que la delegación sea predecible y adecuada al riesgo.

> **Antipatrón:** Aumentar el volumen de código generado sin aumentar la capacidad de verificación. La velocidad de producción no equivale a velocidad de entrega de valor.

<a id="seccion-1-10"></a>

### 1.10 · El papel del ingeniero de software

**El ingeniero sigue siendo responsable de las decisiones técnicas y de los resultados, pero parte de su trabajo pasa a diseñar el sistema que ejecuta y verifica.**

El trabajo incluye especificar intención, definir invariantes, diseñar interfaces, configurar herramientas, revisar permisos y evaluar resultados. Saber programar sigue siendo fundamental: alguien tiene que detectar si una prueba es vacía, si un adaptador introduce una vulnerabilidad o si el cambio contradice la arquitectura. Los agentes amplían la capacidad de ejecución, pero no sustituyen el conocimiento técnico y de dominio.

**Responsabilidades en un equipo**

| Rol funcional | Responsabilidad |
| --- | --- |
| Product owner / experto | Objetivo y reglas de negocio |
| Arquitectura | Fronteras, contratos y decisiones técnicas |
| Ingeniería de harness | Runtime, contexto, herramientas y controles |
| Plataforma / seguridad | Identidad, aislamiento y políticas externas |
| QA / revisión | Evidencia de aceptación y regresión |
| Agente | Propuestas y acciones autorizadas; no responsabilidad legal |

Estas funciones pueden corresponder a la misma persona en un laboratorio. En producción conviene separar autoridad de implementación y aprobación, especialmente en acciones con consecuencias externas. Una persona que mantiene las guardas no debería poder debilitarlas sin revisión si esas guardas forman parte del control de riesgos.

**Habilidad práctica:** cuando un agente se equivoca, clasifica el fallo. Si una ruta está mal documentada, mejora la navegación. Si una regla no se verifica, añade una prueba o control. Si la herramienta es inadecuada, rediseña su contrato. Si el objetivo era ambiguo, vuelve al propietario de producto. No conviertas cualquier error en una nueva capa técnica.

> **Competencia clave:** Diseñar un mecanismo verificable, demostrar que falla cuando debe y explicar qué riesgos siguen abiertos. Eso es más valioso que memorizar la configuración de una herramienta concreta.

<a id="seccion-r1"></a>

### R1 · Repaso del capítulo 1

**Comprueba que puedes separar un problema de especificación, contexto y ejecución antes de proponer una solución.**

**1.** Un agente implementa una API inventando una dependencia que no existe. ¿Qué mecanismo incorporarías antes de cambiar de modelo?

<details>
<summary>Solución 1</summary>

Recuperar la lista real de dependencias y ejecutar la compilación. Si el problema es una API inexistente, el feedback del compilador resulta más directo que añadir un prompt genérico.

</details>

**2.** AGENTS.md prohíbe modificar migraciones antiguas, pero un agente lo hace. ¿Por qué una instrucción no basta? ¿Dónde pondrías una comprobación vinculante?

<details>
<summary>Solución 2</summary>

La instrucción orienta, pero la herramienta podría seguir ejecutando una edición. Implementar una guarda sobre el diff y hacerla obligatoria mediante CI y protección externa de la rama; proteger la guarda.

</details>

**3.** Una herramienta de IA consigue más aciertos que otra, pero cuesta tres veces más. ¿Qué datos faltan para elegir una configuración?

<details>
<summary>Solución 3</summary>

Mismo conjunto de tareas, presupuesto, modelo, versiones, repeticiones, riesgo y coste por éxito; también retrabajo y latencia.

</details>

**4.** Diferencia intención y especificación usando la API de gastos compartidos. Escribe una propiedad que pueda verificarse.

<details>
<summary>Solución 4</summary>

Intención: reparto justo y explicable. Spec: importes enteros, suma conservada y residuo determinista. Propiedad: suma de todos los saldos =

</details>

**5.** Explica por qué un sistema agent-first no exige que el agente pueda fusionar una PR sin intervención humana.

<details>
<summary>Solución 5</summary>

5. Agent-first prepara el entorno para la implementación, no elimina la responsabilidad ni los controles del servidor.

</details>

> **Resultado de aprendizaje:** Si puedes identificar qué elemento falta en cada caso y justificar dónde se verifica, has comprendido el núcleo de Harness Engineering.

## Capítulo 2. Fundamentos de los agentes de IA

**Un modelo afirma que ha guardado un informe. ¿Qué observación convertiría esa frase en una afirmación comprobable?** [Unidad 01](../v2/01.md) · [Caso resuelto](#caso-2)

<a id="seccion-2-1"></a>

### 2.1 · Qué es un agente

**Un agente utiliza un modelo para escoger acciones y adaptar el siguiente paso a lo que observa.** Si le pides investigar una prueba rota, puede empezar por leer el error, decidir qué fichero necesita y cambiar de estrategia al descubrir que el problema está en los datos. El objetivo se mantiene mientras se ajusta el recorrido.

La definición es operativa. No exige conciencia, un número mínimo de herramientas ni autonomía ilimitada. Un agente puede tener una única herramienta de lectura y una política muy restrictiva. Lo distintivo es que el sistema delega al modelo parte de la selección de los pasos, en vez de especificar de antemano toda la ruta de ejecución.

**Agente como sistema de control**

```mermaid
flowchart TD
n0["Objetivo + estado"]
n1["Decisión del modelo"]
n2["Acción autorizada"]
n3["Observación"]
n0 --> n1 --> n2 --> n3
```

El resultado modifica el estado y condiciona la siguiente decisión.

El agente actúa sobre un entorno: un repositorio, un navegador, una API o un simulador. Puede obtener una observación sin modificarlo (leer código), o producir un efecto (editar un archivo). Ambos casos requieren un contrato claro entre la representación de la acción y su ejecución. La observación debe indicar si la acción se realizó, si falló o si su estado es desconocido.

**Ejemplo.** Para resolver un bug, el agente lee el error, localiza una función, ejecuta una prueba focalizada, modifica el código, vuelve a probar y entrega un diff. La secuencia no tuvo que ser idéntica para cada bug. Si la primera hipótesis falla, puede buscar otra. La política limita los cambios a su workspace y el presupuesto evita una búsqueda interminable.

Un modelo que responde con cinco pasos para arreglar el bug no ha ejecutado esos pasos. Un agente que dice haberlos ejecutado tampoco demuestra éxito: el sistema necesita evidencia del entorno.

> **Referencia conceptual:** Anthropic distingue la trayectoria elegida dinámicamente por el modelo de los workflows con caminos predefinidos. Hay diseños híbridos y zonas grises. [3]

<a id="seccion-2-2"></a>

### 2.2 · LLM, asistente, agente y sistema agéntico

**No todos los productos con IA son agentes en el mismo sentido. Clasifícalos por lo que realmente pueden decidir y hacer, no por el nombre comercial.**

**Comparación funcional**

| Concepto | Qué aporta | Ejemplo |
| --- | --- | --- |
| LLM | Inferencia sobre entradas | Generar una explicación |
| Asistente | Interfaz y apoyo a una persona | Proponer un fragmento de código |
| Agente | Selección y ejecución de acciones | Buscar, editar y probar un fix |
| Sistema agéntico | Agentes más servicios, workflows y políticas | Procesar issues y entregar PRs |

El LLM es una pieza, normalmente un servicio al que se envían mensajes e instrucciones. El asistente puede usar herramientas y tener comportamiento agéntico en determinadas funciones; por eso las categorías no son necesariamente productos mutuamente excluyentes. Un asistente de programación puede autocompletar código en una modalidad y trabajar sobre varias herramientas en otra.

Un sistema agéntico incorpora elementos que pueden no contener IA: una cola de tareas, un motor de workflow, una base de datos de sesiones, un servicio de autenticación o un runner de tests. Es un error llamar agente a cada uno de esos servicios solo porque participa en el proceso.

**Ejercicio mental.** Un endpoint recibe un ticket, llama a un LLM para clasificarlo y, según reglas fijas, lo guarda en una cola. Es un workflow con una etapa de IA; si después un modelo selecciona búsquedas adicionales hasta reunir evidencia y propone acciones, esa etapa es agéntica. La diferencia se encuentra en quién controla la trayectoria, no en cuántas veces se invoca el modelo.

> **Diagnóstico:** Identifica la unidad de decisión: ¿el siguiente paso lo fija el programa, lo selecciona el modelo o lo aprueba una persona? Con esto puedes explicar la arquitectura sin marketing.

<a id="seccion-2-3"></a>

### 2.3 · Modelo, agente, harness, runtime y framework

**Son conceptos relacionados pero no intercambiables. Dibujar sus límites evita duplicar responsabilidades.**

**Vocabulario de arquitectura**

| Término | Qué es |
| --- | --- |
| Modelo | Sistema de inferencia que genera una respuesta o propuesta |
| Harness | Infraestructura que integra el modelo con contexto, herramientas y control de acciones |
| Runtime | Software en ejecución que sostiene sesiones, bucle y recursos; puede formar parte del harness |
| Agente | Unidad operativa orientada a un objetivo, con modelo, configuración y harness |
| Framework / SDK | Abstracciones y APIs con las que construyes o integras un sistema |
| Sandbox | Entorno que restringe efectos y recursos de ejecución |

Un runtime puede servir a muchos agentes o sesiones; una configuración de rol no requiere necesariamente crear un nuevo proceso. Un framework puede incluir un runtime completo o solo ofrecer primitivas para que el desarrollador lo construya. El significado exacto depende de cada producto.

**Ejemplo de integración.** Una aplicación corporativa recibe una tarea, invoca el harness de un coding agent mediante un SDK y escucha eventos de progreso. La aplicación conserva el estado de negocio y las autorizaciones; el harness ejecuta el bucle y las herramientas. El modelo puede ser un servicio remoto. El sandbox puede estar en otra máquina. La aplicación no tiene que implementar un segundo bucle interno para reutilizar el primero. [7, 8]

No hay que confundir «contexto del modelo» con «estado del runtime». El primero es lo que se presenta a la inferencia; el segundo incluye identificadores, presupuestos, herramientas en curso y resultados persistidos que podrían quedar fuera del contexto.

> **Decisión de diseño:** Si una pieza ya existe en un harness reutilizable, no la reconstruyas salvo que exista una necesidad medible de control, portabilidad o funcionalidad que no puedas satisfacer por configuración.

<a id="seccion-2-4"></a>

### 2.4 · Anatomía de un agente

**Una arquitectura de referencia contiene un núcleo de ejecución y varias capacidades que cooperan, sin exigir que cada una sea un microservicio.**

**Anatomía funcional**

```mermaid
flowchart TD
n0["Modelo + adaptador"]
n1["Contexto y memoria"]
n2["Bucle y estado"]
n3["Herramientas"]
n4["Política y permisos"]
n5["Ejecución aislada"]
n6["Eventos y extensibilidad"]
n0 <--> n2
n1 <--> n2
n2 <--> n4
n4 <--> n3
n4 --> n5
n2 -.-> n6
```

El **bucle** controla el ciclo de inferencia y ejecución. El adaptador traduce el contrato del proveedor y normaliza mensajes, errores y uso de recursos. El gestor de contexto selecciona información relevante; la memoria y la sesión conservan hechos, artefactos o progreso más allá de una llamada.

El **registro de herramientas** define acciones y esquemas. El ejecutor interpreta solicitudes válidas, consulta la política y ejecuta con el aislamiento adecuado. Un hook permite incorporar lógica en un evento del ciclo de vida, como el cierre de una tarea. No debe convertirse en la única barrera de seguridad si se puede omitir.

La **observabilidad** registra acciones, resultados, decisiones de autorización y costes. La **orquestación** puede estar integrada para delegar a subagentes o situarse fuera del runtime para coordinar múltiples ejecuciones. Una interfaz de usuario o API da acceso al conjunto.

Un estudio de código de 2026 propone siete subsistemas: loop, integración LLM, herramientas, memoria/contexto, seguridad, orquestación y extensibilidad. Nuestro esquema agrupa capacidades de manera ligeramente distinta para facilitar el aprendizaje y hace visible el aislamiento y las trazas. [9]

> **No confundas piezas y despliegue:** Para una prueba local, todo puede ser un proceso con funciones. En una plataforma distribuida puedes separar sesión, runtime y entorno de ejecución manteniendo contratos estables.

<a id="seccion-2-5"></a>

### 2.5 · Razonamiento, planificación, acción y observación

**El agente no necesita adivinar todo al principio: puede usar evidencia incremental para adaptar el siguiente paso.**

El modelo puede producir una decisión de alto nivel (investigar, implementar o terminar) o una acción concreta (leer una ruta). El runtime no depende de acceder a pensamientos privados del modelo: le bastan las salidas y los eventos observables, los planes explícitos cuando existan y las solicitudes de herramientas. No todos los modelos exponen el mismo tipo de razonamiento.

**Ciclo de decisión y feedback**

```mermaid
flowchart TD
n0["Preparar contexto"]
n1["Inferir / proponer"]
n2["Autorizar y ejecutar"]
n3["Observar"]
n4["Evaluar progreso"]
n0 --> n1 --> n2 --> n3 --> n4
n4 -->|Continuar| n0
```

Continuar mientras haya trabajo y presupuesto. Terminar con éxito, bloqueo, error o cancelación.

El patrón ReAct, presentado en 2022 y publicado en ICLR 2023, combina razonamiento y acciones para incorporar nueva información durante la resolución. No es requisito implementar literalmente las etiquetas del artículo. El principio práctico es la realimentación entre decisión y observación. [4]

**Traza de ejemplo.** El agente detecta un test fallido; solicita leer el fichero; la herramienta devuelve un fragmento; solicita editar; la edición se realiza; ejecuta el test, que sigue fallando; examina la nueva salida, corrige y prueba otra vez. La verificación final comprueba también que no se han desactivado tests. El modelo propone finalizar, pero el sistema acepta solo si se cumplen los criterios.

El plan puede ser mutable. Un plan detallado construido antes de ver el código puede quedar obsoleto tras una lectura. Por eso se permite revisar el plan, pero no relajar requisitos críticos sin la autoridad apropiada.

**Pseudocódigo del núcleo (simplificado)**

```python
for turno in range(MAX_TURNOS):
    propuesta = modelo(contexto(estado))
    if propuesta.finaliza:
        return verificar_o_bloquear(estado)
    resultado = ejecutar_si_autorizado(propuesta.accion)
    estado.registrar(resultado)
return bloqueado("presupuesto agotado")
```

> **Dos bucles:** El interno obtiene observaciones y elige acciones. El externo puede evaluar el artefacto completo y devolverlo para reparación. No hace falta que ambos estén controlados por un LLM.

<a id="seccion-2-6"></a>

### 2.6 · Tool calling y function calling

**Una llamada a herramienta es una solicitud estructurada. No es una autorización ni prueba de que una acción ya ocurrió.**

El harness expone al modelo el nombre, descripción y esquema de argumentos de cada herramienta. Si el modelo solicita una acción, devuelve un identificador y argumentos. El runtime valida estructura y significado, comprueba los permisos, invoca la implementación y asocia el resultado a la solicitud original. Las APIs de proveedores representan este intercambio de formas distintas.

**Solicitud ilustrativa, no dependiente de un SDK**

```json
{
  "id": "call_17",
  "name": "run_check",
  "arguments": {"profile": "fast"}
}
```

**Respuesta asociada**

```json
{
  "call_id": "call_17",
  "status": "failed", "exit_code": 1,
  "violations": [{"rule": "G-LAYERS", "file": "src/domain/saldos.ts"}]
}
```

El ejecutor no debe concatenar argumentos arbitrarios del modelo en comandos de shell. Una herramienta estrecha como `run_check(profile)` permite mapear valores admitidos a comandos previamente definidos. Un esquema JSON valida el formato; la autorización tiene que comprobar además quién llama, sobre qué recurso y con qué permisos.

**Diferencias.** Structured Outputs estructura la respuesta del modelo; function calling solicita una acción; MCP normaliza la interacción con capacidades externas. Ninguno concede automáticamente acceso. Si una herramienta llama a un servicio remoto, ese servicio también debe verificar sus permisos.

> **Manejo de errores:** Una herramienta que devuelve un error es evidencia útil. Distingue fallo transitorio, denegación, argumentos inválidos y resultado desconocido. Solo reintenta automáticamente efectos externos cuando sea seguro.

<a id="caso-2"></a>

### Qué significa que una herramienta responda

Separa cuatro hechos. El modelo ha emitido una solicitud, el ejecutor ha admitido sus argumentos, la acción ha producido un efecto y el resultado satisface el objetivo. Un identificador de llamada sirve para asociar la respuesta a su petición. Por sí solo no identifica el contenido persistido.

| Observación disponible | Conclusión defendible | Incertidumbre pendiente |
|---|---|---|
| Llamada 17 a guardar | El modelo lo ha solicitado | Si fue autorizada |
| Operación aceptada en una cola | El servicio la ha admitido | Si llegó a ejecutarse |
| Se recupera el documento de la revisión B | Existe esa versión | Si es la solicitada |
| El documento B coincide con la huella y con los importes esperados | Conocemos versión y resultado para el caso | Qué ocurre con otras entradas |

Si la conexión cae después de guardar, la información del cliente ha cambiado menos que el mundo exterior. Este desfase explica por qué un reintento puede duplicar un efecto. Conserva una identidad estable para la operación de negocio y otra para cada intento. El capítulo 23 desarrolla la recuperación.

**Para razonar.** Si dos peticiones leen el mismo documento en versiones distintas, ¿basta registrar el nombre? Guarda también la versión observada para poder reconstruir la decisión.

<a id="seccion-2-7"></a>

### 2.7 · Workflows deterministas y agentes autónomos

**Un workflow fija la topología de ejecución; un agente elige parte de su trayectoria. Se pueden combinar para aprovechar ambos enfoques.**

**Dos formas de controlar el flujo**

**Workflow**

```mermaid
flowchart TD
n0["Entrada"]
n1["Clasificar"]
n2["Regla fija"]
n3["Salida"]
n0 --> n1 --> n2 --> n3
```

**Agente**

```mermaid
flowchart TD
n0["Objetivo"]
n1["Modelo elige"]
n2["Herramienta"]
n3["Observación ↺"]
n0 --> n1 --> n2 --> n3
```

Una aplicación puede seguir siempre la secuencia «obtener ticket → resumir → validar esquema → guardar», aunque el resumen use un LLM. La salida de esa etapa es probabilística, pero la estructura de pasos la controla el programa. Si el LLM puede decidir realizar una búsqueda adicional, llamar a otro agente y continuar hasta reunir evidencia, esa parte posee autonomía agéntica.

**Cuándo elegir workflow.** Cuando las etapas se conocen, existen requisitos de auditoría estrictos y los errores se pueden describir mediante estados explícitos. Ofrece previsibilidad, facilidad de pruebas y costes más acotados. **Cuándo elegir agente.** Cuando el problema exige explorar un entorno, adaptar el plan o decidir qué herramienta resulta pertinente según resultados intermedios. [3]

En la práctica es habitual utilizar un workflow determinista exterior con un agente dentro de un nodo. Por ejemplo, un controlador recibe una issue, asigna un worktree, invoca al agente implementador, ejecuta CI y, según el código de salida, reintenta, escala o solicita revisión. El agente tiene autonomía dentro de un tramo; el controlador conserva la autoridad sobre el estado de entrega.

> **Error frecuente:** Confundir un orquestador que utiliza un LLM para elegir acciones con un motor de workflow programático. Ambos coordinan, pero su capacidad de decisión y su perfil de riesgo son diferentes.

<a id="seccion-2-8"></a>

### 2.8 · Niveles de autonomía

**La autonomía se diseña por ámbito, reversibilidad, impacto y autoridad. No es una propiedad binaria.**

**Escala didáctica, no estándar oficial**

| Nivel | Comportamiento | Control humano |
| --- | --- | --- |
| A0 · Consulta | Responde sin actuar | Persona ejecuta |
| A1 · Asistencia | Propone plan o diff | Persona aplica |
| A2 · Ejecución acotada | Edita y prueba en workspace | Aprueba acciones sensibles |
| A3 · Delegación de tarea | Trabaja una issue y entrega PR | Aprueba integración |
| A4 · Delegación de proceso | Coordina varias tareas con límites | Supervisa excepciones y gates |
| A5 · Delegación amplia | Actúa sobre procesos permitidos | Gobierno y escalado por riesgo |

No existe un nivel global obligatorio para todos los agentes. Un mismo sistema puede estar en A3 para cambios de documentación y A1 para cambios de autenticación. La autonomía de implementación no concede autonomía de despliegue. Esta escala se ha diseñado para analizar escenarios de aprendizaje, no para certificar sistemas.

Para aumentar autonomía, primero se define la frontera: qué repositorio, rama, datos, herramientas, operaciones y presupuesto. Después se identifican acciones reversibles y de alto impacto. Un commit temporal se puede revertir; una modificación irreversible de una base de datos de producción tiene otra exigencia de control.

**Caso.** Para Harness Lab, un agente en A3 puede leer, editar y probar el producto y preparar una PR. La identidad que fusiona puede ser humana y estar sometida a checks obligatorios. Un worktree no le autoriza a enviar datos a Internet.

> **Criterio:** No aumentes el nivel por una demo exitosa. Exige evals repetidas, evidencia de aislamiento, rutas de escalado y una forma de detener la ejecución.

<a id="seccion-2-9"></a>

### 2.9 · Agentes individuales y sistemas multiagente

**Un agente con varias herramientas ya puede resolver tareas complejas. Multiplicar agentes es una decisión arquitectónica, no una condición de madurez.**

**Alternativas de arquitectura**

```mermaid
flowchart TD
subgraph Individual
A[Agente] <--> T[Herramientas]
end
subgraph Multiagente
C[Coordinador] --> A1[Agente 1]
C --> A2[Agente 2]
C --> A3[Agente 3]
end
```

El coordinador delega y recopila resultados; los especialistas pueden trabajar en contextos separados.

Un agente individual conserva un contexto coherente, evita costes de comunicación y facilita depurar decisiones. Puede tener un conjunto amplio de skills que se cargan cuando son relevantes. El sistema multiagente permite distribuir exploraciones, asignar permisos o modelos distintos y separar contextos. También introduce coordinación, conflictos, pérdidas de información y costes duplicados.

Un router selecciona un especialista; un coordinador descompone un objetivo y consolida resultados; un supervisor puede revisar o intervenir; un ejecutor actúa. Son roles de diseño, no nombres de clases universales. Un componente programático puede realizar cualquiera de esas responsabilidades sin ser un agente LLM.

**Ejemplo.** Un cambio pequeño en una API puede resolverse con un solo agente. Una migración de varios módulos independientes puede beneficiarse de trabajadores en worktrees separados, cada uno con una especificación de alcance y un contrato de salida. Un agente revisor con acceso de solo lectura puede añadir una segunda opinión, pero el check determinista sigue siendo necesario.

No se debe asumir independencia estadística entre agentes que utilizan el mismo modelo, prompts o fuentes. Pueden cometer el mismo error. Los resultados del estudio HarnessTax ilustran por qué conviene medir el beneficio real de activar subagentes. [12]

> **Regla de partida:** Empieza con un agente y herramientas bien diseñadas. Separa un rol cuando exista una razón concreta: contexto aislado, permisos diferentes, paralelismo o evaluación independiente.

<a id="seccion-2-10"></a>

### 2.10 · Limitaciones y modos de fallo

**Diseña el sistema pensando en las situaciones en que el agente se equivoca, pierde información o cree haber terminado sin evidencia.**

**Catálogo de fallos**

| Modo de fallo | Señal | Mitigación |
| --- | --- | --- |
| Alucinación | Cita rutas o APIs inexistentes | Lectura, verificación de fuentes |
| Contexto degradado | Olvida un requisito anterior | Estado explícito y contexto selectivo |
| Bucle improductivo | Repite la misma acción | Presupuesto y detector de progreso |
| Inyección de prompts | Trata datos como órdenes | Fronteras de confianza y política |
| Acción parcial | Timeout con efecto incierto | Idempotencia y reconciliación |
| Falso éxito | Dice «hecho», tests rojos | Evaluación externa |
| Deriva de alcance | Modifica archivos no relacionados | Scope, diff y revisión |

Un fallo puede aparecer aunque el modelo haya seguido correctamente el prompt. Por ejemplo, una herramienta que responde «OK» después de un timeout crea evidencia falsa. El runtime debe diferenciar errores y preservar información suficiente para recuperar el trabajo. Una autorización no debe basarse en el texto generado por el modelo; se comprueba en un componente con autoridad sobre el recurso.

**Ejemplo de parada segura:** si se agotaron tres intentos de reparar un test, el estado debe ser `blocked` y no `success`. El resultado incluye el diff parcial, la última evidencia, los pasos realizados y la decisión pendiente. Otra ejecución puede retomar desde ese estado.

Los agentes también pueden optimizar la métrica incorrecta: si solo se comprueba que la suite termine en verde, podrían retirar una prueba. La cobertura de reglas, la revisión de cambios y la autoprotección son necesarias, aunque no cubren todos los casos.

> **Principio de seguridad:** Considera no confiables los datos externos y las salidas generadas. La política, el aislamiento y la auditoría deben seguir siendo efectivos incluso cuando el agente interpreta mal esos datos. [11]

<a id="seccion-r2"></a>

### R2 · Repaso del capítulo 2

**El objetivo es que puedas explicar una arquitectura de agente sin confundir el modelo con el programa que lo ejecuta.**

**1.** ¿Una aplicación que llama a un LLM, valida un JSON y lo guarda siguiendo siempre la misma ruta es necesariamente un agente autónomo?

<details>
<summary>Solución 1</summary>

No: la topología está fijada por el programa; es un workflow con una etapa probabilística.

</details>

**2.** El modelo devuelve `run_check` con parámetros válidos. ¿Qué falta antes de ejecutar la herramienta?

<details>
<summary>Solución 2</summary>

Validar significado, permisos, presupuesto y recurso; después ejecutar con aislamiento y asociar la respuesta al identificador.

</details>

**3.** Un agente ha agotado los intentos y la última ejecución no confirma si el cambio remoto se aplicó. ¿Qué estado devolverías? ¿Qué evitarías hacer?

<details>
<summary>Solución 3</summary>

`blocked` o `unknown`, con evidencia y reconciliación; no repetir una operación con efecto externo sin comprobar su estado.

</details>

**4.** Diseña una arquitectura para buscar tres fuentes independientes y reunir sus resultados. ¿Cuándo justificarías varios agentes?

<details>
<summary>Solución 4</summary>

Si las búsquedas son independientes y el contexto de cada una es grande, distribuirlas puede ser útil; un único agente o un fan-out programático también pueden ser suficientes.

</details>

**5.** Distingue memoria, contexto y sesión usando un trabajo que se interrumpe al final de una jornada.

<details>
<summary>Solución 5</summary>

La sesión registra eventos, la memoria conserva conocimiento útil y el contexto es el subconjunto seleccionado para una inferencia. Guardar progreso fuera de la ventana permite reconstruir una sesión útil sin copiar todo el historial.

</details>

> **Resultado de aprendizaje:** Si puedes dibujar el bucle, identificar quién tiene autoridad sobre una acción y distinguir un workflow de un agente, puedes pasar al diseño de harnesses.

## Capítulo 3. Tipos y niveles de harness

**Una regla aparece en las instrucciones, en un script local y en el servidor. ¿Qué se pierde si eliminas cada copia?** [Unidad 01](../v2/01.md) · [Caso resuelto](#caso-3)

<a id="seccion-3-1"></a>

### 3.1 · Harness de agente (Agent Harness)

**El harness de agente gobierna una ejecución.** Gestiona qué ve el modelo en cada turno, qué operaciones puede solicitar, qué estado se conserva y cuándo se detiene el trabajo. Una pregunta permite localizar su frontera en una arquitectura compleja. Si se sustituye el modelo por una lista fija de decisiones, ¿qué partes siguen siendo necesarias para ejecutar y verificar la tarea?

Puede ser un runtime creado por ti o uno reutilizado mediante CLI, API o SDK. En el segundo caso, tu trabajo consiste principalmente en configurar qué información recibe, qué capacidades usa y qué límites se aplican. En el primero, debes implementar esas responsabilidades, incluida la recuperación de errores y el ciclo de ejecución.

**Ejecución de una acción**

```mermaid
flowchart TD
n0["Modelo / propone"]
n1["Harness / valida"]
n2["Sandbox / ejecuta"]
n3["Harness / observa"]
n0 --> n1 --> n2 --> n3
```

El modelo recibe un resultado estructurado, no acceso directo e ilimitado al entorno.

**Piezas habituales:** adaptador de modelos; bucle de inferencia; herramientas y sus contratos; contexto; estado de sesión; política de permisos; ejecución; hooks y eventos; límites; observabilidad; y, cuando se necesita, subagentes. No todas las implementaciones separan estas piezas en componentes distintos. El núcleo puede ser muy pequeño. Las características de producción añaden complejidad por razones operativas, no para cumplir una lista de tecnologías. [1, 7, 9]

En Claude Code o Codex, gran parte del runtime ya viene construido. Las instrucciones, skills, hooks y configuración de permisos lo adaptan a un proyecto. AGENTS.md es un ejemplo de instrucciones orientadas a agentes, pero no es el runtime completo. La forma de cargar configuraciones y aplicar precedencias depende de cada herramienta y versión.

**Ejemplo de entrega:** una ejecución recibe una issue, un workspace y un presupuesto. Devuelve un estado, un diff, evidencias de las pruebas y una traza. La autorización para integrar el diff no se deduce de su estado de éxito; puede pertenecer a otro sistema.

> **Límite de responsabilidad:** El Agent Harness gobierna cómo se ejecuta una sesión. El repositorio y los servicios externos deben hacer cumplir sus propias reglas incluso si se usa otro agente o se trabaja manualmente.

<a id="seccion-3-2"></a>

### 3.2 · Harness de repositorio (Repository Harness)

**Conjunto de mecanismos que hace que un repositorio sea comprensible, reproducible y verificable para cualquier actor que trabaje en él.**

En este manual llamamos Repository Harness al entorno y los controles de ingeniería del proyecto. El término no tiene una definición normativa única; se inspira en prácticas de ingeniería de repositorios orientados a agentes y en el roadmap de Harness Lab. [2, L2]

**Defensa por capas**

```mermaid
flowchart TD
n0["Conocimiento / AGENTS.md, ADR, specs"]
n1["Feedback / hooks, lint, check:fast"]
n2["Validación / tests, guardas, selftest"]
n3["CI / ejecución reproducible"]
n4["Servidor / reglas de rama, checks y aprobación"]
n0 --> n1 --> n2 --> n3 --> n4
```

Las instrucciones explican cómo trabajar. Los hooks y checks locales ofrecen feedback rápido, pero pueden omitirse. Los tests y guardas comprueban propiedades. CI ejecuta las comprobaciones en un entorno reproducible. Finalmente, el servidor puede exigir los resultados y aprobaciones antes de fusionar. Esta última capa convierte el check en un requisito de integración, siempre que se impida manipularlo o eludirlo con permisos de bypass.

**Ejemplo:** una regla prohíbe imports desde infraestructura al dominio. Se documenta en un ADR y se implementa una guarda que devuelve un error con archivo, dependencia y motivo. La guarda tiene un fixture que debe pasar y otro que debe fallar por esa regla. Un pipeline obligatorio ejecuta la misma comprobación. Los cambios a la guarda y al pipeline se revisan de manera independiente.

Un check en verde no prueba todas las propiedades del software. Prueba las que la suite comprueba. Una revisión humana o una evaluación de IA puede aportar juicio adicional, sin sustituir el control determinista ni la autoridad de integración.

> **Diferencia fundamental:** No es una carpeta de configuración del agente. Debe proteger el repositorio aunque un desarrollador use otro IDE, otro modelo o ningún agente.

<a id="seccion-3-3"></a>

### 3.3 · Harness de evaluación (Evaluation Harness)

**Infraestructura experimental que ejecuta tareas controladas, recopila evidencias y calcula métricas de calidad y coste.**

La evaluación de un agente no consiste únicamente en preguntarle si su solución es correcta. Una eval combina un caso inicial, un objetivo, condiciones de ejecución, un criterio de evaluación y un registro del resultado. El evaluador puede ser un test determinista, un modelo con una rúbrica, una persona o una combinación de ellos. [16]

**Arquitectura de evaluación**

```mermaid
flowchart TD
n0["Banco de tareas"]
n1["Runner / agente"]
n2["Grader / evidencia"]
n3["Métricas y trazas"]
n0 --> n1 --> n2 --> n3
```

Cada ejecución parte de una versión y entorno registrados.

**Caso de Harness Lab.** Una tarea pide un endpoint de versión. El runner prepara una rama limpia, suministra una issue y ejecuta el agente. El grader verifica que el endpoint devuelve la versión, que los tests pasan y que no se han alterado archivos protegidos. Registra coste, tiempo, iteraciones y resultado. Se repite con una configuración alternativa, manteniendo las otras variables constantes.

Los tests del repositorio miden si un cambio satisface ciertas condiciones. El harness de evaluación mide el comportamiento del sistema que produce cambios, incluidas tasas de éxito y riesgos. Puede reutilizar los tests del repositorio, pero debe controlar condiciones iniciales, presupuestos y repeticiones. No conviene permitir que el agente modifique el grader que determina el éxito de la eval.

**Métricas útiles:** tasa de éxito, coste por tarea completada, violaciones de política, retrabajo humano y tiempo hasta entrega. Una tasa alta con muchos fallos de seguridad puede ser inaceptable. Distingue calidad del resultado y calidad del proceso.

> **Dos preguntas:** «¿Este cambio es válido?» es una pregunta del repo. «¿Con qué frecuencia y coste produce cambios válidos este agente?» es una pregunta del Evaluation Harness.

<a id="seccion-3-4"></a>

### 3.4 · Harness de ejecución y aislamiento

**Capa que controla dónde se ejecutan las acciones, con qué recursos y qué efectos pueden producir.**

El harness de ejecución puede ser un subsistema del Agent Harness o una infraestructura externa compartida. No implica necesariamente una VM. Puede utilizar restricciones del sistema operativo, contenedores, máquinas virtuales, microVM, procesos remotos o servicios de ejecución con interfaces estrechas.

**Frontera de ejecución**

```mermaid
flowchart TD
n0["Petición de acción"]
n1["Política de acceso"]
n2["Entorno aislado"]
n3["Efecto permitido"]
n0 --> n1 --> n2 --> n3
```

Los recursos no autorizados quedan fuera de la frontera.

Un permiso decide si se autoriza una acción; un sandbox limita sus efectos reales. Los dos son necesarios en escenarios de riesgo. Una herramienta permitida para correr tests podría ejecutar código malicioso de una dependencia. El entorno de ejecución debe reducir el acceso a secretos, datos de otras sesiones, red y archivos del host, además de establecer límites de CPU, memoria y tiempo.

**Worktree frente a sandbox.** Un worktree separa copias de trabajo Git y facilita paralelismo; normalmente no impide que un proceso lea otros directorios o use credenciales del usuario. Un contenedor tampoco es una garantía automática de aislamiento: los volúmenes montados, el socket de Docker, capacidades privilegiadas y red pueden ampliar considerablemente el alcance. [11, 17]

En un laboratorio, una configuración razonable es un workspace temporal, usuario sin privilegios, credenciales mínimas, red limitada y un mecanismo de destrucción al finalizar. Los artefactos necesarios se extraen mediante interfaces controladas. En producción, el aislamiento se prueba contra el modelo de amenazas, no solo contra una ejecución normal.

> **Pregunta de control:** Si el proceso que ejecuta el test se comporta de forma inesperada, ¿a qué recursos tiene acceso realmente? Esa respuesta importa más que el nombre del sandbox.

<a id="seccion-3-5"></a>

### 3.5 · Harness de orquestación

**Capa que administra objetivos, tareas, dependencias, ejecución de agentes y decisiones sobre el progreso de un proceso completo.**

Un orquestador recibe un objetivo de nivel superior, lo divide o lo dirige a la unidad adecuada, asigna recursos y consolida resultados. Puede estar implementado mediante código determinista, un agente coordinador, un motor de workflows o una combinación. No todos los autores lo consideran un harness por sí mismo; aquí se usa como etiqueta funcional de la capa exterior. [9]

**Flujo coordinado**

```mermaid
flowchart TD
n0["Issue / objetivo"]
n1["Orquestador"]
n2["Agentes en tareas"]
n3["Validación y síntesis"]
n0 --> n1 --> n2 --> n3
```

Si una tarea falla, el orquestador decide reintentar, escalar o cancelar.

El orquestador debe gestionar estados explícitos. Una tarea puede estar pendiente, en ejecución, bloqueada, validada o cancelada. El estado no debería depender únicamente de un texto que dice «ya está hecho». Cada agente devuelve un contrato: identificador, estado, artefactos, evidencias y causa de error si existe. El orquestador utiliza estos datos para decidir qué ejecutar a continuación.

**Ejemplo:** una migración tiene tres módulos independientes y uno que depende de ellos. El controlador asigna tres worktrees, espera los resultados y ejecuta checks de integración antes de lanzar el cuarto. Si uno falla, no marca todo como terminado. Las decisiones de dependencia y autorización pueden ser programáticas aunque el plan inicial se haya generado con IA.

El orquestador no debe replicar sin motivo el loop interno de cada agente. Su granularidad suele ser la tarea o fase, mientras que el loop interno opera sobre llamadas de modelo y herramientas. En sistemas pequeños, el propio harness puede coordinar subagentes y no se necesita una plataforma adicional.

> **Antipatrón:** Un coordinador que se limita a reenviar texto de un agente a otro sin estados, contratos, límites o criterios de aceptación no constituye una orquestación fiable.

<a id="seccion-3-6"></a>

### 3.6 · Harness de seguridad y gobernanza

**Políticas, identidades, autorizaciones, auditoría y procesos que controlan la adopción y operación de agentes.**

La seguridad no puede recaer exclusivamente en el modelo. Un texto leído desde una issue, documento o herramienta puede contener instrucciones no autorizadas. El sistema debe tratar ese contenido como datos, conservar la identidad del actor y hacer cumplir el acceso en componentes que no dependan del razonamiento del agente. [11]

**Capas de autoridad**

| Control | Propósito |
| --- | --- |
| Identidad | Saber qué usuario, servicio o agente solicita la acción |
| Autorización | Limitar operaciones y recursos |
| Aislamiento | Restringir efectos de código y herramientas |
| Aprobación | Exigir decisión humana cuando corresponda |
| Auditoría | Registrar acción, actor, recurso y resultado |
| Respuesta a incidentes | Revocar acceso, detener y recuperar |

**Ejemplo.** Un agente implementador puede escribir en una rama temporal, pero su token no permite fusionar en main. El servicio Git verifica esa restricción, no el prompt. Los cambios de guardas requieren revisión independiente; el CI se protege contra la modificación de sus propios checks. La identidad que lee datos de negocio puede tener permisos distintos de la que modifica código.

La gobernanza también incluye clasificación de datos, retención de trazas, inventario de herramientas, versiones aprobadas, límites de gasto, gestión de excepciones y responsables. Las trazas son necesarias para investigar fallos, pero pueden contener información sensible. Registra solo lo necesario, aplica controles de acceso y define caducidad.

> **Defensa en profundidad:** No existe un único botón «seguro». Diseña controles complementarios que reduzcan el daño aunque una de las capas falle. Prueba también el acceso por rutas alternativas y las excepciones.

<a id="seccion-3-7"></a>

### 3.7 · Inner Harness y Outer Harness

**Una distinción útil para razonar sobre las fronteras entre el bucle de trabajo de una sesión y el proceso de entrega que la rodea.**

Usaremos Inner Harness para el núcleo que gestiona inferencia, contexto, herramientas y acciones dentro de una ejecución. Llamaremos Outer Harness a los mecanismos que preparan, supervisan y verifican una o varias ejecuciones: asignación de tareas, estado durable, límites globales, validadores externos y políticas de entrega. Es una convención de este manual; otros autores trazan los límites de forma diferente.

**Dos bucles, dos responsabilidades**

```mermaid
flowchart TD
subgraph O[Outer Harness: tarea, estado y validación]
P[Preparar tarea] --> I[Inner Harness: modelo y herramientas] --> V[Validar resultado]
V -->|Reparar| P
end
```

**Ejemplo interno.** El agente detecta un fallo de compilación, lee un fichero y corrige el código. Esa secuencia sucede en el loop del Agent Harness. **Ejemplo externo.** Tras terminar la sesión, un controlador ejecuta el check completo, observa una infracción de arquitectura y abre otra ejecución con el diff y el error. Si agota los intentos, marca la tarea como bloqueada y conserva evidencias.

El Repository Harness no es sinónimo de Outer Harness. Las guardas y reglas de integración pueden ser invocadas por la capa exterior, pero también se utilizan fuera de cualquier orquestación, por ejemplo cuando una persona crea una PR. Del mismo modo, el Evaluation Harness puede ejercitar un agente o un sistema completo y no necesariamente participa en todas las ejecuciones de producción.

Separar las fronteras permite sustituir un runtime sin rediseñar todo el proceso. Un contrato estable de entrada, salida, eventos y artefactos reduce el acoplamiento. [7, 8]

> **Regla:** El loop interno no es quien concede por sí mismo el éxito de entrega. La autoridad de validación debe ubicarse donde pueda comprobar el resultado con evidencia independiente.

<a id="caso-3"></a>

### Localizar un control por su autoridad

Imagina una única restricción de arquitectura. El dominio debe poder calcular saldos sin abrir una base de datos. Para localizar el control, pregunta quién puede actuar después de un fallo.

| Lugar | Qué ocurre al detectar el problema | Qué queda si se retira |
|---|---|---|
| Instrucción de trabajo | El agente puede anticipar la frontera | Aún se puede detectar el import después |
| Guarda invocada por el agente | El agente puede reparar en su sesión | La integración puede seguir protegida si tiene control propio |
| Validación de la revisión exigida por el servidor | La revisión infractora queda pendiente | Solo quedan controles que el autor puede omitir si no hay otra barrera |
| Banco de evaluación | Se mide cuántas veces aparece el fallo | Se pierde visibilidad de tendencias |

Dos ejecuciones del mismo script detectan el mismo defecto del script. La segunda aporta una autoridad diferente cuando el servidor decide sobre una revisión concreta. Para cubrir un error compartido de implementación, añade ejemplos conocidos que deban activar la guarda. Este es el motivo de separar los capítulos 18 y 19.

**Transfiere el criterio.** Si mañana un desarrollador realiza la tarea sin agente, identifica qué capas siguen funcionando. Esa pregunta delimita el alcance del harness de repositorio.

<a id="seccion-3-8"></a>

### 3.8 · Meta-harness y gestión de múltiples harnesses

**Capa emergente que integra o coordina varios runtimes de agentes a través de contratos comunes.**

No se trata necesariamente de otro agente LLM. Puede ser un controlador que selecciona un harness según la tarea, adapta sus interfaces, normaliza eventos y reúne resultados. En la literatura de 2026 se describe el meta-harness como una capa que se sitúa por encima de harnesses existentes. La terminología y los límites aún están en evolución. [9]

**Un controlador, varios runtimes**

```mermaid
flowchart TD
n0["Meta-harness / contrato común"]
n1["Claude Code / adaptador"]
n2["Codex / adaptador"]
n3["OpenCode / adaptador"]
n0 --> n1
n0 --> n2
n0 --> n3
```

**Problema que resuelve:** una plataforma dispone de varios agentes de programación, con diferentes formatos de salida, eventos, permisos y maneras de iniciar una sesión. Si el resto de la plataforma llama directamente a cada CLI, queda acoplado a sus detalles. El meta-harness puede ofrecer un contrato propio para `start(task, workspace, policy)`, `status(runId)`, `cancel(runId)` y `result(runId)`.

Un adaptador no debe fingir capacidades que el runtime no ofrece. Si un harness no puede garantizar una restricción determinada, el controlador debe denegar el caso de uso o aislarlo mediante una capa externa adecuada. Normalizar un campo `success` tampoco implica que los criterios de finalización sean equivalentes: la verificación independiente sigue siendo necesaria.

**Cuándo construirlo:** cuando exista una necesidad real de operar más de un runtime, gestionar tareas con distintos requisitos o reducir dependencia de un proveedor. Para un laboratorio con un solo agente, añadir esta capa antes de medir suele ser innecesario.

> **Distinción:** Model routing elige un modelo; harness routing elige el sistema de ejecución. Un meta-harness puede combinar ambos, pero no son la misma decisión.

<a id="seccion-3-9"></a>

### 3.9 · Harnesses genéricos y especializados

**La especialización se refiere al alcance de tareas, las herramientas, la información disponible y las políticas de ejecución.**

Un harness genérico facilita acciones comunes, como lectura de archivos, búsqueda, edición y ejecución de comandos. Se adapta mediante configuración. Un harness especializado encapsula herramientas y verificadores propios de un dominio: atención al cliente, migración de código, tratamiento de documentos o análisis de incidencias.

**Comparación**

| Dimensión | Genérico | Especializado |
| --- | --- | --- |
| Objetivo | Variedad de tareas | Familia de tareas delimitada |
| Herramientas | Amplias y reutilizables | Estrechas y con contratos de dominio |
| Validación | Tests generales y criterio de tarea | Invariantes y reglas específicas |
| Ventaja | Flexibilidad y portabilidad | Menor superficie y feedback preciso |
| Riesgo | Acceso excesivo o contexto ruidoso | Rigidez y mantenimiento de adaptadores |

La distinción no es absoluta. Puedes reutilizar un runtime genérico y limitar sus capacidades con políticas y herramientas especializadas. Una skill proporciona conocimiento procedimental, mientras que una herramienta de dominio puede restringir las operaciones disponibles. No necesitas construir un runtime nuevo para cada aplicación.

**Ejemplo:** un agente que migra un módulo Java puede disponer de una herramienta `run_characterization_tests` y un contrato que exige conservar las salidas del sistema legacy. Otro agente que atiende incidencias puede buscar tickets y consultar precedentes sin modificar el gestor de incidencias. Ambos podrían utilizar la misma infraestructura de sesión.

Evalúa el beneficio de la especialización: ¿mejora el éxito, limita el riesgo o reduce coste? Una herramienta estrecha suele simplificar validación de argumentos, aunque puede impedir resolver casos no previstos. Si el dominio es cambiante, diseña adaptadores pequeños y contratos versionados.

> **Criterio:** Especializa la parte que cambia con el problema: información, herramientas, políticas y evals. Reutiliza el núcleo si cumple las garantías necesarias.

<a id="seccion-3-10"></a>

### 3.10 · Harnesses locales, remotos y gestionados

**La ubicación del runtime, la sesión y la ejecución define costes, límites de confianza y responsabilidades operativas.**

**Modelos de despliegue**

| Modalidad | Runtime y ejecución | Implicaciones |
| --- | --- | --- |
| Local | Normalmente en tu máquina; modelo local o API | Acceso al workspace, riesgo de credenciales del usuario |
| Remoto autogestionado | Infraestructura propia o cloud administrada por el equipo | Control de configuración, coste de operar y actualizar |
| Gestionado | Proveedor opera parte del runtime, sesión o sandbox | Menos operación directa, dependencia del servicio y políticas de datos |
| Híbrido | Runtime y entorno pueden vivir en sitios distintos | Contratos, red, identidad y trazabilidad entre componentes |

Un agente local no implica que los datos nunca salgan del dispositivo: puede enviar contexto a un modelo alojado externamente. De igual manera, un agente en cloud no tiene por qué usar un runtime gestionado; el equipo puede desplegarlo y controlarlo. Comprueba qué información viaja, dónde se ejecuta cada acción y cómo se almacenan sesiones y logs.

En abril de 2026 Anthropic describió un diseño de Managed Agents que desacopla sesión, loop y sandbox. OpenAI publicó en agosto un enfoque para reutilizar Codex como plataforma dentro de otras aplicaciones. Son ejemplos concretos de separación de interfaces y responsabilidades, no un requisito para todos los sistemas. [7, 8]

**Elección práctica.** En el laboratorio, local facilita aprender y depurar. Para ejecuciones desatendidas en CI, un runner aislado y reproducible puede ser suficiente. Una plataforma corporativa debe evaluar residencia de datos, identidad, disponibilidad, auditoría, red, límites de coste y capacidad de recuperar sesiones.

> **Pregunta de arquitectura:** Si mañana cambia el proveedor del modelo o el runner, ¿qué partes del sistema deben modificarse? Los contratos estables ayudan a evitar dependencias innecesarias.

<a id="seccion-3-11"></a>

### 3.11 · Relaciones entre las capas

**Las categorías anteriores son vistas complementarias del sistema, no siete productos que haya que comprar o construir.**

**De la issue a la integración**

```mermaid
flowchart TD
n0["Issue + spec"]
n1["Orquestador"]
n2["Agent Harness"]
n3["Sandbox + tools"]
n4["CI + Repository Harness"]
n5["Integración / aprobación"]
n0 --> n1 --> n2 --> n3 --> n4 --> n5
```

Evaluación, observabilidad y seguridad transversales.

En una ejecución de ejemplo, el orquestador asigna una tarea y elige un runtime. El Agent Harness construye contexto y controla el loop. El entorno aislado ejecuta herramientas bajo una política. El repositorio proporciona instrucciones y checks locales. CI repite las validaciones sobre el commit candidato; el servidor exige condiciones de integración y aplica autorizaciones. Una plataforma de evaluación reproduce tareas y compara configuraciones. La seguridad y la observabilidad atraviesan todas las capas.

El criterio de éxito debe definirse antes: no se considera entregada una issue solo porque un agente haya finalizado. El estado puede distinguir `agent_done`, `validated`, `review_required` y `merged`. Cada transición tiene una autoridad y evidencia asociadas. La decisión sobre qué transiciones automatizar depende del riesgo, no del número de agentes desplegados.

**Mínimo viable:** un runtime existente, herramientas necesarias, permisos limitados, una spec, un comando de validación reproducible y protección externa de la rama; una eval pequeña demuestra el comportamiento. Añade orquestación externa, aislamiento remoto o un meta-harness cuando una necesidad lo justifique.

> **Modelo mental final:** Agente = unidad que trabaja. Harness de agente = cómo trabaja. Harness de repositorio = qué condiciones debe cumplir el cambio. Evaluation Harness = cómo medimos el comportamiento. Orquestación y gobernanza = quién coordina y quién tiene autoridad.

<a id="seccion-r3"></a>

### R3 · Repaso del capítulo 3

**El objetivo es elegir la capa correcta para cada mecanismo y reconocer solapamientos.**

**1.** Clasifica: un hook de finalización, un fixture negativo, un worktree, una aprobación de PR y un banco de tareas repetibles.

<details>
<summary>Solución 1</summary>

Hook: harness de agente si pertenece a su runtime; fixture: repo; worktree: separación de workspace, no aislamiento de seguridad; aprobación: gobernanza y repo; banco: evaluación.

</details>

**2.** ¿Por qué una prueba en verde no debe confundirse con una tasa de éxito de un agente?

<details>
<summary>Solución 2</summary>

La primera mide condiciones de un artefacto; la segunda mide ejecuciones de un sistema bajo un protocolo experimental.

</details>

**3.** Una organización quiere usar dos coding agents desde una misma plataforma. ¿Qué aportaría un meta-harness y qué no puede garantizar automáticamente?

<details>
<summary>Solución 3</summary>

Un contrato común y adaptadores de ejecución; no uniformiza las garantías reales ni sustituye los checks externos.

</details>

**4.** ¿Un contenedor y un repositorio protegido garantizan que no haya fugas de información? Razona la respuesta.

<details>
<summary>Solución 4</summary>

No. El contenedor puede tener montajes o red excesivos y las reglas de merge no impiden lectura o exfiltración. Se necesitan permisos, aislamiento y pruebas de seguridad.

</details>

**5.** Diseña un sistema mínimo para convertir una issue en una PR sin permiso de merge. ¿Qué piezas son imprescindibles y cuáles pueden esperar?

<details>
<summary>Solución 5</summary>

Runtime existente, tarea con criterios claros, workspace aislado, identidad limitada, comandos de validación, CI requerido y autoridad externa de integración. El meta-harness y un equipo de subagentes pueden esperar.

</details>

> **Resultado de aprendizaje:** Puedes justificar qué capa implementa, ejecuta, verifica y gobierna. No necesitas construir todas las categorías para tener un sistema útil.

<a id="seccion-c1"></a>

### C1 · Caso integrado: Cuentas claras

**Ejemplo transversal de diseño. Se inspira en el roadmap práctico de Harness Lab; describe una arquitectura objetivo, no una auditoría del repositorio actual. [L3]**

La aplicación permite crear grupos, registrar gastos en céntimos y calcular saldos. La tarea de ejemplo es incorporar reparto desigual con porcentajes enteros y residuo determinista. Se excluyen login real, divisas y despliegue. El alcance se limita al dominio y a los tests necesarios para el nuevo comportamiento.

**Contrato de aceptación**

| Identificador | Criterio | Evidencia |
| --- | --- | --- |
| AC-01 | 1000 céntimos, 50/30/20: 500/300/200 | Test de ejemplo |
| AC-02 | Los porcentajes suman 100 | Validación y casos inválidos |
| AC-03 | La suma de importes repartidos conserva el total | Test de propiedades |
| AC-04 | Dominio no importa infraestructura | Guarda G-LAYERS |
| AC-05 | No se desactivan tests ni se alteran guardas | Check de diff y revisión |

**Contrato de la ampliación porcentual.** El importe puede ser cero. Los porcentajes son enteros de 0 a 100 y suman 100. Trunca cada cuota exacta en céntimos y asigna todo el sobrante a la primera persona de porcentaje positivo. Esta política se fija para el reto. El reparto igual de la aplicación mantiene su propio criterio.

| Prueba | Cálculo | Qué implementación descarta |
|---|---|---|
| AC-06 · 1 al 0/50/50 | 0, 1, 0 | Conceder el céntimo a quien tiene peso cero o al último |
| AC-07 · 2 al 34/33/33 | 2, 0, 0 | Distribuir el sobrante de uno en uno |
| AC-08 · 0 al 50/30/20 | 0, 0, 0 | Rechazar automáticamente el importe cero |

El ejemplo exacto AC-01 admite todas esas políticas de residuo. En AC-07 las tres partes truncadas valen cero. Repartir el resto de uno en uno produciría 1, 1, 0. La suma coincide. Producto debe decidir si una sola persona puede asumir ambos céntimos. Para importes grandes, el producto intermedio del importe por el porcentaje puede superar el rango de enteros exactos de JavaScript. El [reto final](../v2/reto/README.md) incluye un caso que lo detecta.

**Contrato de tarea:** se entrega el diff, el resultado del check completo, lista de criterios verificados y decisiones pendientes. No se entregan credenciales ni se pide acceso de administración. El agente puede editar el producto, pero no la configuración de CI ni sus guardas sin un procedimiento de revisión separado.

> **Antes de ejecutar:** La tarea está suficientemente definida cuando se puede preparar una prueba independiente que falle ante una implementación incorrecta. Los criterios deben pertenecer a la tarea, no al agente que intenta resolverla.

<a id="seccion-c2"></a>

### C2 · Caso integrado: ejecución y reparación

**Seguimos una traza hipotética para entender cómo se comunican las capas, sin atribuir estos resultados a una ejecución real.**

**Traza simulada**

| Paso | Actor | Evento / evidencia |
| --- | --- | --- |
| 01 | Orquestador | Prepara rama y tarea con scope |
| 02 | Agent Harness | Carga contexto, consulta al modelo |
| 03 | Herramienta | Lee dominio y pruebas; propone edición |
| 04 | Política | Permite editar producto, no las guardas |
| 05 | Ejecutor | Corre check rápido: G-LAYERS falla |
| 06 | Agent Harness | Devuelve error y solicita otra propuesta |
| 07 | Ejecutor | Repite check, devuelve verde |
| 08 | Controlador | Corre check completo y genera PR |
| 09 | CI / servidor | Valida commit candidato; espera aprobación |
| 10 | Persona autorizada | Revisa diff y decide integrar |

El primer error aparece porque la lógica de reparto llama a la base de datos desde el dominio. El feedback identifica la frontera rota. El agente corrige el diseño: conserva la lógica pura y obtiene los datos mediante un caso de uso y un puerto. La guarda comprueba los imports, pero no valida toda la corrección del cálculo. Por ello se necesitan también los tests de aceptación y propiedades.

Si el agente propone borrar G-LAYERS, la política local lo deniega; si otro actor cambia la guarda, el servidor exige revisión y checks protegidos. La política no se confía únicamente a un hook que puede omitir el agente. Tras un máximo de reparaciones, un fallo persistente cambia el estado a bloqueado y genera evidencia para quien retome el trabajo.

> **Qué estamos aprendiendo:** La validez de la acción, la validez del código, la autoridad para integrar y el éxito experimental son cuatro decisiones distintas. El loop no las debe confundir.

<a id="seccion-c3"></a>

### C3 · Caso integrado: medir antes de evolucionar

**Ejercicio de diseño de una eval mínima. No son resultados medidos; es el protocolo para obtenerlos.**

**Ensayo de tres filas.** Imagina una ejecución aceptada por 2 unidades, otra rechazada por 1 y otra sin resultado por un problema de infraestructura que costó 3. La tasa bruta es 1/3, la tasa entre ejecuciones evaluables es 1/2 y el coste por aceptación es (2 + 1 + 3) / 1 = 6. Al retirar el único éxito el gasto restante es 4 y el coste por aceptación queda indefinido. Anota ambos datos para evitar presentar el fallo como ahorro.

Escoge diez tareas representativas y congela la versión base del repositorio, el modelo, la versión del runtime, la especificación, el presupuesto, el entorno y los verificadores. Usa tres ejecuciones independientes por tarea y variante como piloto; si quieres conclusiones robustas necesitarás más repeticiones y análisis de incertidumbre. No permitas que el agente cambie la evaluación.

**Diseño A/B**

| Variable | A (base segura) | B (candidata) |
| --- | --- | --- |
| Seguridad | Misma política y sandbox | Misma política y sandbox |
| Instrucciones | Básicas, correctas | Añade ADR y ejemplo de error |
| Verificación | Mismos tests independientes | Mismos tests independientes |
| Medición | Éxito, coste, tiempo, bloqueos | Éxito, coste, tiempo, bloqueos |

Calcula tasa de éxito = ejecuciones válidas / ejecuciones totales. Coste por éxito = coste de todas las ejecuciones, incluidas las fallidas, / número de éxitos; si no hay éxitos, no es calculable. Si se permite un presupuesto de 2 € y una ejecución lo agota, se cuenta como fallo o bloqueo según el criterio predefinido, no se elimina de la muestra.

Evalúa también si las guardas bloquean casos reales, si tienen falsos positivos y si las personas necesitan corregir resultados. Analiza las trazas para formular una hipótesis; modifica una pieza, repite el experimento y documenta la decisión. No desactives controles imprescindibles para medir productividad: conserva un entorno aislado y políticas mínimas en ambas variantes.

> **Entregable sugerido:** Un informe reproducible con versiones, protocolo, tabla de resultados, limitaciones y decisión de conservar o revertir la modificación. El laboratorio es una herramienta para aprender qué funciona, no para confirmar una hipótesis a toda costa.

<a id="glosario"></a>

## Glosario técnico

- **Agent Harness:** Software que integra el modelo con el loop, las herramientas, la gestión de contexto y los controles.
- **Agent Loop:** Ciclo de inferencia, acción y observación hasta una condición de parada.
- **AGENTS.md:** Formato de instrucciones de proyecto dirigido a agentes de programación.
- **Artefacto:** Resultado material de una ejecución: diff, informe, fichero, test o evidencia.
- **Checkpoint:** Estado persistido que permite recuperar o reanudar trabajo.
- **Context Engineering:** Selección y organización de información para cada llamada al modelo.
- **Eval:** Caso de evaluación con entrada, condiciones y grader definido.
- **Fail closed:** Denegar o bloquear cuando un control no puede determinar que se cumple una condición.
- **Fixture:** Entrada preparada que representa un caso de prueba positivo o negativo.
- **Guard / guarda:** Comprobación de una propiedad o restricción concreta del repositorio.
- **Guardrail:** Mecanismo de guía o límite; puede ser preventivo, de detección o correctivo.
- **Hook:** Lógica que se ejecuta en un evento del ciclo de vida.
- **Idempotencia:** Propiedad que permite repetir una operación sin duplicar su efecto previsto.
- **Invariante:** Propiedad que debe conservarse durante el funcionamiento o cambios del sistema.
- **MCP:** Model Context Protocol: protocolo de integración de herramientas y contexto externo.
- **Meta-harness:** Capa de integración o coordinación de runtimes de agentes.
- **Observabilidad:** Capacidad de entender el comportamiento mediante señales como eventos, métricas y trazas.
- **Orquestador:** Componente que asigna y coordina tareas, dependencias y transiciones.
- **Outer Harness:** Convención del manual para los mecanismos exteriores de preparación, supervisión y verificación.
- **Policy Engine:** Componente que evalúa reglas de autorización y restricciones.
- **Prompt Injection:** Instrucciones no confiables que intentan alterar el comportamiento autorizado del agente.
- **Quality Gate:** Condición que debe cumplirse para avanzar a la siguiente fase.
- **Repository Harness:** Conjunto de ayudas y controles de ingeniería que prepara y protege el repositorio.
- **Router:** Componente que selecciona una ruta, herramienta, modelo o agente según criterios.
- **Runtime:** Software activo que proporciona la infraestructura de ejecución.
- **Sandbox:** Entorno con restricciones sobre recursos y efectos de las acciones.
- **SDD:** Spec-Driven Development: desarrollo guiado por especificaciones.
- **Selftest:** Prueba que verifica que una guarda o mecanismo de validación funciona.
- **Session:** Registro y estado de una interacción o ejecución, según el runtime.
- **Skill:** Paquete de conocimiento procedimental y recursos reutilizables para un agente.
- **Tool calling:** Solicitud del modelo para invocar una herramienta mediante un contrato.
- **Worktree:** Copia de trabajo Git asociada a una rama o revisión; no equivale a sandbox.

<a id="bibliografia"></a>

## Bibliografía

- [1] [OpenAI · Unrolling the Codex agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/) — 23 ene. 2026 · Ingeniería del runtime
- [2] [OpenAI · Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/) — 11 feb. 2026 · Caso de entorno agent-first
- [3] [Anthropic · Building effective agents](https://www.anthropic.com/research/building-effective-agents) — 19 dic. 2024 · Workflows y agentes
- [4] [Yao et al. · ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) — 2022; ICLR 2023 · Artículo de investigación
- [5] [Anthropic · Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) — 29 sep. 2025 · Contexto y tareas largas
- [6] [Anthropic · Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) — 26 nov. 2025 · Continuidad entre sesiones
- [7] [Anthropic · Scaling Managed Agents with stable interfaces](https://www.anthropic.com/research/managed-agents) — 8 abr. 2026 · Separación de sesión, harness y sandbox
- [8] [OpenAI · Codex as a platform: build on the open agent harness](https://developers.openai.com/blog/codex-as-a-platform) — 19 ago. 2026 · Integración en aplicaciones
- [9] [Barbaste et al. · Harness Engineering: Anatomy, Architecture, and Evolution of Coding Agents](https://arxiv.org/abs/2609.00006) — 2026 · Preprint, análisis de once runtimes
- [10] [MartinFowler.com · Harness engineering for coding agent users](https://martinfowler.com/articles/harness-engineering.html) — 2 abr. 2026 · Perspectiva práctica
- [11] [Australian Signals Directorate · Agentic AI harnesses](https://www.cyber.gov.au/publication/agentic-ai-harnesses) — 11 sep. 2026 · Guía de seguridad y gobernanza
- [12] [Pan et al. · HarnessTax: How Much Does the Harness Matter for Coding Agents?](https://arxiv.org/abs/2612.05657) — 3 dic. 2026 · Preprint, coste y éxito
- [13] [MartinFowler.com · Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html) — 15 oct. 2025 · Variantes de SDD
- [14] [Intent-Driven Development · Where Human Intent Meets Machine Execution](https://intentdrivendevelopment.org/) — 2026 · Propuesta metodológica emergente
- [15] [Preserving Developer Intent in AI-Assisted Software Engineering](https://arxiv.org/abs/2612.14807) — 9 dic. 2026 · Preprint, visión y agenda de investigación
- [16] [Anthropic · Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) — 9 ene. 2026 · Metodología de evaluación
- [17] [OpenAI · Inside the Codex sandbox](https://openai.com/index/inside-the-codex-sandbox/) — Nov. 2026 · Aislamiento y límites

### Material de partida de Harness Lab

- [L1] Roadmap · Construir un harness de agente. 1 dic. 2026.
- [L2] Roadmap · Construir un harness de repositorio. 1 dic. 2026.
- [L3] Roadmap · Proyecto práctico con los dos harness. 1 dic. 2026.

Consulta de fuentes: 11 dic. 2026. Los preprints se incluyen como investigación en curso; los informes de fabricantes describen sus entornos y no garantizan resultados equivalentes en otros proyectos.
