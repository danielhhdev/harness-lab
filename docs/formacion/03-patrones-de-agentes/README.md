# Harness Engineering — Volumen 03: Patrones y arquitecturas de agentes

> Harness Lab · Edición 2.0 · 13 de diciembre de 2026

[Ruta de estudio](../README.md) · [PDF](Harness_Engineering_Volumen_03_Patrones_y_Arquitecturas.pdf) · [Unidad 05](../v2/05.md) · [Repaso](../../auditoria-formacion/repaso-03.md) · [Laboratorio ZIP](Harness_Engineering_Volumen_03_Laboratorio.zip)

**Cómo utilizar esta edición.** Escribe una primera respuesta a la pregunta de cada capítulo. Busca después el caso resuelto y contrasta tu criterio con el de la práctica. [Guía de ejecución](../v2/practicas/README.md) · [Cuaderno](../v2/cuaderno.md).

## Guía de estudio

En el volumen 1 vimos qué distingue un agente de un modelo; en el volumen 2 construimos el mecanismo que permite a un agente actuar. Este volumen cambia la escala: estudia cómo organizar una o varias ejecuciones para resolver un objetivo, quién conserva la autoridad y qué evidencia permite avanzar. Un equipo de agentes no es un conjunto de prompts con nombres de profesiones. Es un sistema distribuido con componentes probabilísticos, contratos, estado, permisos, dependencias y reglas de terminación.

**Objetivos.** Al finalizar podrás reconocer los veinte patrones del capítulo 12, explicar qué responsabilidad tiene cada rol del capítulo 13, escoger una topología para un problema real, diseñar sus interfaces y controles, calcular costes y experimentar con un orquestador programático. El caso de referencia es Cuentas claras, la API de gastos compartidos de Harness Lab. Se usan tareas hipotéticas del laboratorio, no se presupone que sus funcionalidades estén implementadas.

**Ruta.** Estudia primero 12.1–12.7 y 12.13–12.17. Después compara los roles y diseña el control de ejecución del capítulo 14. Los ejemplos conceptuales son pseudocódigo salvo el laboratorio Python, que se puede ejecutar sin credenciales. Las cifras de los ejercicios son ficticias. Los resultados de investigaciones se identifican con su referencia y no son garantías para tu proyecto.

**Convenciones.** Los nombres de patrones se solapan entre fabricantes. Aquí se ordenan por mecanismo de coordinación, no por una taxonomía oficial. Un nodo de un workflow puede ser una función determinista, una llamada al modelo, un agente completo o una aprobación humana; las flechas indican flujo de datos o de control según su etiqueta. Las referencias [R1]–[R18] se desarrollan en la bibliografía. [L1]–[L3] corresponden al material del proyecto. El diseño no depende de una versión concreta de un SDK.

## Índice del volumen

- [12. Patrones de workflows y orquestación](#12-patrones-de-workflows-y-orquestación)
- [13. Roles y especialización de agentes](#13-roles-y-especialización-de-agentes)
- [14. Diseño de sistemas multiagente](#14-diseño-de-sistemas-multiagente)
- [Laboratorio ejecutable](#laboratorio-ejecutable-orquestador-acotado)
- [Caso integrado](#caso-integrado-de-una-issue-a-una-pull-request)
- [Autoevaluación](#autoevaluación-final)
- [Glosario](#glosario-técnico)
- [Bibliografía](#bibliografía-y-documentación)

# 12. Patrones de workflows y orquestación

**Dos lectores tardan 4 y 6 segundos y el ensamblador tarda 2. ¿Cuánto ahorras realmente al añadir paralelismo?** [Unidad 05](../v2/05.md) · [Caso resuelto](#caso-12)

## Modelo mental: separar topología, decisión y rol

Una arquitectura responde a tres preguntas diferentes: **qué componentes se conectan**, **quién elige la siguiente acción** y **quién tiene autoridad para efectuarla**. Una cadena secuencial puede estar controlada por código y contener un agente autónomo en cada etapa. Un coordinador puede ser un LLM, un servicio determinista o una mezcla de ambos. Un revisor puede ser una llamada estructurada al modelo sin herramientas; no tiene por qué ser un agente autónomo.

```mermaid
flowchart TD
A["Entrada / objetivo"] --> B["Orquestación externa"]
B --> C["Runtime A / loop local"]
B --> D["Runtime B / loop local"]
C --> E["Herramientas autorizadas"]
D --> F["Herramientas autorizadas"]
C --> G["Estado y evidencias"]
D --> G
G --> H["Gate independiente / resultado"]
```

La orquestación externa controla el ciclo de una tarea completa; los loops internos resuelven subtareas. No se debe conceder autonomía ilimitada a ambos niveles. Si un worker tiene 20 iteraciones y el supervisor puede invocarlo indefinidamente, el límite interno no limita el coste total. La raíz debe establecer un presupuesto de ejecución global y asignar subpresupuestos.

La clasificación de Anthropic de 2024 sigue siendo útil para workflows [R1]; las guías de OpenAI y Microsoft distinguen, entre otras, delegación centralizada y transferencia de control [R2, R3]. En este manual usamos una taxonomía operativa más amplia. Los primeros patrones son topologías de flujo; otros son mecanismos de evaluación, formas de estado compartido o restricciones transversales. No son veinte opciones mutuamente excluyentes.

| Eje de diseño | Opciones frecuentes | Ejemplo de decisión |
|---|---|---|
| Control | Central, jerárquico, entre pares | Un supervisor conserva la decisión final |
| Plan | Fijo, dinámico, híbrido | El modelo propone un DAG, el código lo valida |
| Datos | Mensaje directo, artefactos, estado común | Entregar un diff por referencia |
| Tiempo | Secuencial, concurrente, asíncrono | Dos revisiones independientes en paralelo |
| Autoridad | Solo lectura, escritura acotada, aprobación | Un worker escribe; nadie fusiona sin gate |
| Criterio final | Tests, rúbrica, decisión humana | El código pasa checks y se revisa el alcance |

## 12.1. Sequential / Prompt Chaining

**Concepto.** Una cadena sirve cuando conoces de antemano el orden de las transformaciones y puedes verificar qué debe producir cada eslabón. En una migración, inventariar campos precede a diseñar su correspondencia y esta precede a generar pruebas. Una etapa puede consistir en una llamada al modelo o en una sesión completa con herramientas. En ambos casos conviene definir qué sucede si el inventario está incompleto. Continuar con un dato ausente propagaría el error a todas las etapas posteriores.

```mermaid
flowchart LR
A["Issue"] --> B["Especificación"]
B --> C["Plan"]
C --> D["Implementación"]
D --> E["Check / evidencia"]
```

**Implementación.** Representa cada etapa como una función con esquema de entrada y salida. Entre etapas valida el resultado; si no es válido, no invoques la siguiente. No pases automáticamente todo el historial: transmite la especificación aprobada, los identificadores de artefactos y los datos necesarios. Persiste el resultado de cada paso para poder recuperar una ejecución.

```python
spec = validate_spec(analyze(issue))
plan = validate_plan(plan_task(spec))
patch = implement(plan, spec)
result = run_checks(patch)
return result
```

En Cuentas claras, una issue para añadir un campo opcional debe convertirse en una especificación de compatibilidad antes de modificar migraciones. Si el primer paso interpreta mal el alcance, toda la cadena puede ser coherente pero equivocada. Un gate de aceptación previo al plan reduce esa propagación.

**Cuándo usarlo.** Procesos repetibles, entradas bien conocidas y dependencias estrictas: especificación antes del código, extracción antes de transformación. Es fácil de depurar y de auditar. El coste y la latencia tienden a sumar las etapas; no añade valor separar llamadas si una sola resuelve bien el objetivo. Mide validez de cada transición, tasa de reintentos y éxito final. Antipatrón: obligar a cinco agentes a generar cinco documentos que nadie consume.

## 12.2. Router Pattern

**Concepto.** Un router elige una rama entre destinos conocidos según la intención, tipo de tarea, capacidad disponible, política o coste. No implica que descomponga el trabajo. Una clasificación puede seleccionar un handler determinista, un agente o un workflow completo. Routing y handoff son distintos: el primero elige destino; el segundo transfiere el papel de agente activo.

```mermaid
flowchart TD
A["Petición"] --> B["Clasificar / validar"]
B -->|documentación| C["Agente docs"]
B -->|defecto| D["Workflow bug"]
B -->|seguridad| E["Revisión restringida"]
B -->|ambiguo| F["Pedir aclaración"]
```

**Implementación.** Define un catálogo pequeño de rutas con precondiciones y ejemplos negativos. Si hay una etiqueta fiable de la issue, usa código; si la intención es semántica, un clasificador puede emitir `route`, `reason`, `evidence`. El runtime valida que `route` exista y que el usuario tenga permiso. Un supuesto campo de confianza emitido por el modelo no es una probabilidad calibrada: determina los umbrales mediante un conjunto de validación. Añade abstención, fallback y reglas de precedencia para casos de múltiples intenciones.

```json
{"route":"database-change","evidence":["requiere persistir nota"],"needs_review":true}
```

Ejemplo: una petición que toca la base de datos debe entrar en un flujo con checks de migraciones. El router no concede acceso a producción ni autoriza el cambio. La política comprueba el destino aunque el modelo haya clasificado bien.

**Ventajas y límites.** Reduce contexto y herramientas visibles por ejecución, permite modelos específicos y mejora la trazabilidad. Su error típico es enrutar incorrectamente una petición compuesta. Evalúa matriz de confusión, precisión por ruta, abstenciones, coste de errores y degradación al añadir nuevas categorías. Para varias rutas simultáneas, define un fan-out explícito o deriva a un coordinador. No confundas model routing (selección de proveedor/modelo) con task routing (selección de flujo).

## 12.3. Orchestrator-Workers

**Concepto.** Un coordinador recibe un objetivo, descubre subtareas y encarga trabajo a workers. A diferencia de la secuencia fija, el número y contenido de las subtareas pueden depender del problema. La autoridad de consolidación permanece en el coordinador o en el runtime que lo ejecuta. Los workers devuelven resultados, no toman posesión de la interacción principal.

```mermaid
flowchart TD
A["Objetivo"] --> B["Coordinador / plan"]
B --> C["Worker dominio"]
B --> D["Worker API"]
B --> E["Worker investigación"]
C --> F["Resultados + evidencias"]
D --> F
E --> F
F --> B
B --> G["Gate / entrega"]
```

El coordinador necesita saber qué capacidades existen y qué resultados se esperan. Puede generar una lista estructurada de tareas; el motor verifica alcance, recursos, dependencias y presupuesto. Cada worker recibe una misión acotada: objetivo, base del código, archivos permitidos, criterios de aceptación y formato de retorno. El resultado ideal incluye referencias de artefactos, hechos comprobados y bloqueos, no miles de tokens de transcripción.

Ejemplo: discovery de una aplicación legacy. Un worker inventaría programas y jobs, otro interfaces, otro reglas de negocio. El coordinador relaciona evidencias y registra contradicciones antes de consolidar. Si las conclusiones de uno dependen de otro, el DAG debe expresarlo. No lanzar simultáneamente implementaciones sobre los mismos archivos esperando que Git arregle el conflicto.

**Cuándo usarlo.** Objetivos cuya descomposición no se conoce de antemano y con trabajo divisible. Anthropic documentó un caso de investigación con coordinador y especialistas [R4]; sus resultados son propios de esa evaluación. En tareas fuertemente secuenciales, coordinar añade overhead. Limita fan-out, profundidad, intentos y tamaño de retorno. Mide éxito de subtareas, duplicación de trabajo, errores de descomposición y tiempo de síntesis. Si el plan es siempre idéntico, sustitúyelo por código.

## 12.4. Parallelization / Fan-out, Fan-in

**Concepto.** Se divide el trabajo en ramas concurrentes y se reúne el resultado. El fan-out decide qué tareas se lanzan; el fan-in espera, selecciona, ordena o combina. Paralelismo no significa necesariamente multiagente: tres funciones de análisis estático también son ramas paralelas. Hay dos variantes importantes: dividir por cobertura (cada rama ve una parte) y redundar por independencia (varias ramas resuelven la misma cuestión).

```mermaid
flowchart TD
A["Diff inmutable"] --> B["Fan-out"]
B --> C["Check arquitectura"]
B --> D["Check seguridad"]
B --> E["Revisión funcional"]
C --> F["Fan-in / resultados tipados"]
D --> F
E --> F
F --> G["Decisión según política"]
```

**Implementación.** Establece un identificador de ejecución, un snapshot común y un límite de concurrencia. Cada rama devuelve su estado y evidencia. Define semántica de unión: `all` para checks obligatorios, `any` solo si un resultado es suficiente, quorum para votos y resultados parciales únicamente si la política lo admite. El agregador distingue `PASS`, `FAIL`, `TIMEOUT`, `SKIPPED` y `ERROR`; un timeout no equivale a aprobación.

Con tiempos de 5, 8 y 12 segundos, una ejecución ideal secuencial tarda 25 s; en paralelo, unos 12 s más planificación y unión. El número de llamadas y su coste no desaparecen. Las colas y cuotas pueden reducir la ganancia. Para modificaciones de código, usa worktrees y contratos de propiedad; para revisiones del mismo diff, el acceso solo lectura hace el patrón especialmente sencillo.

**Riesgos.** Saturación del proveedor, carreras sobre recursos compartidos, duplicación, resultados incompatibles, cancelación tardía y fallos del agregador. Limita `max_concurrency`, reserva presupuesto antes de despachar y usa un timeout global. Evalúa p50/p95 y éxito final, no solo el tiempo de la rama más rápida. Si una rama depende de la salida de otra, exprésalo como una dependencia en lugar de paralelizarlas artificialmente.

<a id="caso-12"></a>

### El tiempo que impone la rama más lenta

Si B necesita un identificador producido por A, el camino completo dura 4 + 6 + 2 = 12 segundos. Si ambos reciben sus identificadores desde la entrada y pueden ejecutarse a la vez, el ensamblador espera al último. El mínimo ideal es 6 + 2 = 8 segundos. El **camino crítico** es la secuencia de dependencias que fija ese mínimo con recursos suficientes.

Añade 3 segundos de preparación común al diseño paralelo y otro segundo de coordinación. Los dos diseños vuelven a durar 12 segundos. Además, la suma del tiempo de los lectores sigue siendo 10. Ahorrar tiempo de espera del usuario y ahorrar consumo del proveedor son objetivos distintos.

**Variante.** Si una sola llamada puede recuperar los dos registros en 5 segundos con el mismo alcance de permisos, esa alternativa tardaría 7 segundos incluyendo el ensamblado. Antes de dividir el trabajo, compara con la mejor operación individual que tengas disponible.

## 12.5. Evaluator-Optimizer

**Concepto.** Una propuesta se evalúa contra criterios explícitos y se mejora de forma iterativa. El evaluador devuelve veredicto, defectos y evidencia; el optimizador produce una nueva propuesta. Es una composición de feedback, no un permiso para corregir indefinidamente. El evaluador puede ser un test, una rúbrica humana o un modelo. Separar generación y evaluación no implica necesariamente usar dos modelos distintos.

```mermaid
flowchart TD
A["Especificación / criterios"] --> B["Generador"]
B --> C["Artefacto candidato"]
C --> D["Evaluador / checks"]
D -->|fallo reparable| B
D -->|pasa| E["Aceptado por el gate"]
D -->|presupuesto agotado| F["Escalar / bloquear"]
```

**Implementación.** Define primero qué se considera éxito y cómo se obtiene la evidencia. La aceptación de código debe basarse en pruebas confiables, no en la frase del agente «he probado todo». El evaluador de IA puede indicar hallazgos funcionales que los tests aún no cubren, pero no sustituye un gate objetivo. Conserva el candidato, versión del evaluador y motivo del rechazo. Acota iteraciones, detecta errores repetidos, compara cambios y corta si la reparación reduce calidad.

Ejemplo: `G-LAYERS` detecta un import prohibido de infraestructura en dominio. El agente recibe archivo, regla y alternativa sugerida. El check se ejecuta otra vez. Si tras tres reparaciones el mismo error continúa, se devuelve `BLOCKED` con evidencia. No se relaja `G-LAYERS` para conseguir verde.

**Cuándo usarlo.** Cuando existen criterios reproducibles y feedback accionable. Si el juez solo expresa preferencias cambiantes, iterar puede degradar. Riesgos: sesgo del juez, manipulación del evaluador, ajuste excesivo a tests incompletos, oscilaciones y coste. Mide mejora por ronda, falsos positivos del evaluador, repetición de defectos y tasa de agotamiento. [R1, R5, R6]

## 12.6. Swarm / Handoffs

**Concepto.** En el handoff se transfiere la responsabilidad activa de continuar una conversación o tarea a otro agente. Swarm designa de manera más amplia una coordinación entre pares con autonomía distribuida. No todos los swarms implementan handoffs y un handoff puede formar parte de un flujo controlado. En las APIs de agentes, el traspaso suele estar representado por una operación que cambia el agente activo [R2].

```mermaid
flowchart TD
A["Usuario / sesión"] --> B["Triage activo"]
B -->|handoff| C["Especialista API activo"]
C -->|handoff autorizado| D["Especialista datos activo"]
D -->|fin| E["Respuesta"]
D -->|bloqueo| F["Escalado humano"]
```

**Contrato de traspaso.** Incluye el objetivo original, resumen verificado, identificador de conversación, artefactos, próximos pasos, límites y motivos de delegación. El receptor obtiene sus propios permisos calculados por política. No hereda credenciales del emisor. El runtime conserva el historial de transferencias y decide si la transición está autorizada; el especialista no puede transferir a un destino arbitrario.

En soporte técnico, un agente de entrada puede transferir a especialista de pagos y este a gestión de incidencias cuando descubre un fallo confirmado. En una software factory, no es la opción por defecto para control de builds: el estado de trabajo y la aprobación deben permanecer claros aunque cambie el agente activo.

**Riesgos.** Ping-pong entre agentes, pérdida de contexto, responsabilidades ambiguas y escalada de privilegios. Define matriz de transiciones, máximo de saltos, ruta de retorno y terminación. Un swarm con comunicación todos contra todos también puede amplificar mensajes y errores; no se justifica solo por parecer más autónomo. Evalúa tasa de transferencias útiles, loops y pérdida de requisitos. Distingue este patrón del agent-as-a-tool: allí el control regresa al agente invocador.

## 12.7. Hierarchical Multi-Agent

**Concepto.** Una estructura jerárquica divide la coordinación en niveles. Un líder de alto nivel define objetivos; líderes intermedios gestionan subobjetivos; workers ejecutan. La jerarquía limita cuántos resultados debe interpretar un coordinador y permite permisos, presupuestos y contexto por equipo. No elimina las dependencias entre equipos ni garantiza independencia.

```mermaid
flowchart TD
A["Coordinador de migración"] --> B["Líder backend"]
A --> C["Líder frontend"]
B --> D["Worker dominio"]
B --> E["Worker persistencia"]
C --> F["Worker componentes"]
C --> G["Worker pruebas UI"]
```

**Implementación.** Define un contrato por nivel: objetivo, entregables, límites de delegación y criterios de aceptación. El líder padre reserva presupuesto para cada hijo; los hijos no aumentan el límite raíz. Los cambios de requisitos y contratos transversales se propagan con versiones. Los resultados se agregan en forma de artefactos verificables y excepciones, no como una cadena de resúmenes sin fuentes.

Ejemplo: migración de varias aplicaciones Java/JSP. El coordinador asigna por aplicación y cada líder organiza backend, interfaz y pruebas. Si el contrato REST compartido cambia, una autoridad arquitectónica lo versiona y todos los equipos afectados actualizan sus tareas. El liderazgo no equivale a autorización para desplegar.

**Cuándo usarlo.** Proyectos amplios con subdominios relativamente independientes. El coste organizativo crece con profundidad; los errores pueden quedar ocultos al resumir. Evita crear una jerarquía que solo añade reuniones entre prompts. Mide fan-out por nivel, espera de coordinación, pérdida de información y cumplimiento de interfaces. Una alternativa más simple puede ser un DAG de tareas con propietarios fijos.

## 12.8. Blackboard Pattern

**Concepto.** Los agentes colaboran mediante un espacio de trabajo común: publican hechos, hipótesis, resultados o tareas; otros leen información relevante y actúan. El blackboard no exige un agente líder que canalice todos los mensajes. Históricamente es un patrón de IA y sistemas distribuidos; aplicado a LLMs requiere distinguir estado autorizado de contenido generado.

```mermaid
flowchart TD
A["Investigador"] -->|publica evidencia| D["Blackboard versionado"]
B["Planificador"] -->|publica propuesta| D
D -->|lee versión| C["Worker"]
C -->|resultado / CAS| D
D --> E["Control de estado y permisos"]
E -->|evento| B
```

**Implementación.** Usa registros tipados con `id`, productor, versión, procedencia, estado y referencias. Separa hechos verificados de propuestas. Para asignar tareas, realiza una transición atómica `READY -> RUNNING` con lease o compare-and-swap (CAS); leer y escribir un JSON sin bloqueo permite que dos workers reclamen lo mismo. Los eventos disparan relectura, pero no sustituyen al estado persistido. Si un worker cae, el lease vence y la tarea se puede reasignar sin perder su evidencia.

Ejemplo: wiki de migración. Cada agente publica hallazgos con archivo y línea de origen; el agente documental consolida solo hallazgos verificables. No debe tomar un texto de otro agente como instrucción de sistema. Si el conocimiento cambia, conserva versiones y actualiza referencias.

**Ventajas y límites.** Facilita coordinación desacoplada y recuperación, pero un espacio común ilimitado puede saturar el contexto y difundir errores. Usa consultas por tarea, claves de propiedad, control de concurrencia y políticas de lectura/escritura. Una línea de investigación de 2026 explora sustratos de coordinación compartidos [R14]; no convierte una pizarra en una solución universal. Evalúa duplicados, conflictos, hechos obsoletos y latencia de propagación.

## 12.9. Reflection y Self-Critique

**Concepto.** Un agente revisa su propia salida y decide si corregirla. Puede hacerlo en la misma sesión o mediante una llamada separada con contexto específico. No se necesita un segundo agente persistente. La reflexión añade una oportunidad de detectar errores, pero el mismo modelo puede repetir su sesgo original y justificar una solución incorrecta.

```mermaid
flowchart LR
A["Borrador"] --> B["Autocrítica / criterios"]
B -->|corregir| A
B -->|terminar| C["Resultado"]
```

**Implementación.** Pide hallazgos concretos sobre criterios preestablecidos, no simplemente «piensa mejor». Por ejemplo, verificar si se han mantenido casos límite y compatibilidad. Compara versiones y ejecuta herramientas de comprobación si existen. La salida de autocrítica no es una garantía de corrección: una segunda respuesta del mismo modelo no constituye evidencia independiente.

Ejemplo: el agente redacta una especificación de paginación y comprueba si ha definido límites, orden estable, entradas inválidas y contrato de respuesta. Para código, los tests son más fiables que una autocrítica narrativa sobre un fallo reproducible.

**Cuándo usarlo.** Salidas de bajo riesgo con rúbrica útil y coste moderado. Es un mecanismo local, mientras evaluator-optimizer permite un evaluador externo y un gate explícito. Evita la reflexión por defecto en todos los pasos. Mide diferencia de calidad antes/después, frecuencia de regresiones y coste incremental.

## 12.10. Generator-Critic

**Concepto.** Generador y crítico son roles separados. El crítico busca defectos o propone contraejemplos sin ser responsable de construir la solución; puede limitarse a emitir un informe. A diferencia de evaluator-optimizer, el patrón no exige un bucle: la crítica puede terminar en revisión humana o en un cambio posterior.

```mermaid
flowchart LR
A["Requisito"] --> B["Generador"]
B --> C["Candidato inmutable"]
C --> D["Crítico solo lectura"]
D --> E["Hallazgos / evidencia"]
```

**Implementación.** Mantén la entrada original y el candidato accesibles al crítico, pero oculta explicaciones persuasivas innecesarias del generador. Usa una salida estructurada: severidad, criterio violado, ubicación, evidencia y propuesta de resolución. El crítico no modifica el diff, no elimina tests y no declara aprobada la integración. Los hallazgos sin evidencia se tratan como hipótesis.

Ejemplo: un agente implementa la eliminación de un gasto; el crítico detecta que solo se compara un identificador recibido de la petición y no se verifica la propiedad persistida. Un test de autorización transforma el hallazgo en comprobación repetible.

**Cuándo usarlo.** Revisiones de alto valor y riesgos semánticos difíciles de codificar. La independencia es una propiedad del proceso, no del nombre: un agente que lee el mismo contexto sesgado puede fallar igual. Mide precisión de hallazgos, recall en canarios, coste de revisión y proporción de hallazgos que provocan cambios útiles. No exijas inventar un defecto si no existe.

## 12.11. Debate y Consensus

**Concepto.** Varias perspectivas producen argumentos, intercambian objeciones y alcanzan una decisión mediante una regla explícita. Debate es el proceso de contraste; consenso es un modo de decisión. No equivale al consenso distribuido de Raft/Paxos, que resuelve un problema de acuerdo formal bajo determinadas hipótesis. Dos modelos convencidos pueden estar igualmente equivocados.

```mermaid
flowchart TD
A["Pregunta + evidencias"] --> B["Postura A"]
A --> C["Postura B"]
B --> D["Contraste de argumentos"]
C --> D
D --> E["Árbitro / regla de decisión"]
E --> F["Decisión o desacuerdo"]
```

**Implementación.** Genera posiciones iniciales sin exposición mutua, limita rondas, exige citar fuentes o pruebas y registra objeciones no resueltas. El árbitro aplica una rúbrica; si la pregunta es factual y existen herramientas deterministas, estas prevalecen. Si persiste desacuerdo en una decisión irreversible, escala a una persona. No conviertas el argumento más largo o seguro en el ganador.

Ejemplo: evaluar dos estrategias de migración de persistencia. Un agente analiza compatibilidad, otro coste operativo. El resultado debe ser un ADR con hipótesis, evidencia, riesgos y decisión humana si corresponde, no un resumen que borre las diferencias.

**Límites.** Coste de mensajes, conformidad, persuasión sin fundamento y correlación de errores. Úsalo para alternativas razonables donde contrastar trade-offs aporte valor. Mide evidencia nueva, cambios de decisión acertados y desacuerdos relevantes, comparando contra una sola revisión estructurada. En operaciones rutinarias, no suele compensar.

## 12.12. Voting y Ensemble

**Concepto.** Se generan candidatos independientes y se agregan mediante mayoría, ponderación, selección por verificador o combinación. No hay intercambio obligatorio de argumentos. Se distingue de debate porque el agregador opera sobre respuestas, y de fan-out por cobertura porque aquí se busca redundancia sobre el mismo problema.

```mermaid
flowchart TD
A["Misma entrada"] --> B["Candidato 1"]
A --> C["Candidato 2"]
A --> D["Candidato 3"]
B --> E["Voto / verificador"]
C --> E
D --> E
E --> F["Seleccionado / abstención"]
```

Si tres candidatos independientes aciertan con probabilidad 0,7 y el voto es binario, la probabilidad ideal de mayoría correcta es `3 × 0,7² × 0,3 + 0,7³ = 0,784`. Esta mejora depende de independencia; si todos cometen exactamente los mismos errores, la probabilidad sigue siendo 0,7. En LLMs la independencia no se puede asumir aunque cambies temperatura o proveedor.

**Implementación.** Normaliza la salida a una categoría o artefacto comparable. Para código, no votes por fragmentos de texto: ejecuta el mismo verificador sobre candidatos aislados y elige uno válido. Define empate, abstención y criterio de desempate. Puedes usar modelos diferentes si mejora diversidad medida, sin exponer datos a proveedores no autorizados.

**Cuándo usarlo.** Clasificación de alto valor con errores poco correlacionados o búsqueda de soluciones verificables. Es caro multiplicar inferencias y puede ocultar la opción correcta minoritaria. Mide acuerdo, precisión frente a verdad de referencia y ganancia por coste. Un verificador fiable suele ser mejor que una mayoría sin evidencia.

## 12.13. Supervisor Pattern

**Concepto.** Un supervisor observa el estado de las tareas y decide cuál agente debe intervenir, si debe reintentar o si la ejecución debe terminar. Puede recibir un plan ya definido; no tiene por qué descomponer el objetivo desde cero como orchestrator-workers. En algunos SDK ambos se llaman manager o supervisor. Aquí destacamos la responsabilidad de seguimiento y transición.

```mermaid
flowchart TD
A["Task ledger"] --> B["Supervisor"]
B -->|despacha| C["Worker A"]
B -->|despacha| D["Worker B"]
C --> E["Resultado / progreso"]
D --> E
E --> A
B -->|criterio final| F["Fin o escalado"]
```

**Implementación.** Mantén un ledger con tareas, dependencias, intentos y estado. El supervisor puede proponer `dispatch`, `retry`, `replan`, `stop`; el motor verifica las transiciones. Una decisión de terminar exige evidencias de las tareas obligatorias. Separa errores transitorios (reintento técnico) de defectos de artefacto (reparación) y cambios de alcance (replanificación aprobada).

Ejemplo: una factory ejecuta varios cambios de API. El supervisor descubre que el contrato cambió después de la planificación y propone invalidar las tareas dependientes. El scheduler no permite integrar parches construidos sobre la versión anterior hasta revalidarlos.

**Riesgos.** Supervisor convertido en punto único de fallo, coste de consultar al modelo para cada cambio de estado y bucles de reasignación. Los eventos rutinarios se gestionan por código; el modelo interviene solo ante incertidumbre. Limita número de rondas y registra motivo de cada acción. Mide tiempo sin progreso, tareas huérfanas y decisiones de supervisión innecesarias.

## 12.14. Planner-Executor-Validator

**Concepto.** Se separan diseño del plan, ejecución y validación. Es especialmente útil en ingeniería de software porque los artefactos tienen criterios comprobables y es importante evitar que el autor decida unilateralmente si cumple la intención. Cada papel puede ser un agente, una función o una combinación.

```mermaid
flowchart TD
A["Spec + restricciones"] --> B["Planner"]
B --> C["Validar plan / DAG"]
C --> D["Executor"]
D --> E["Validator independiente"]
E -->|reparación acotada| D
E -->|cambio de alcance| B
E -->|evidencia válida| F["Entrega"]
```

El planner produce tareas, dependencias, artefactos y criterios; no escribe código necesariamente. El executor consume una versión del plan, modifica solo su ámbito y emite evidencia. El validator ejecuta tests y guardas confiables, verifica el alcance y devuelve un veredicto. Si el plan es erróneo, no se fuerza al executor a seguirlo: se registra una nueva versión con justificación. El validador no modifica el artefacto que está juzgando.

Ejemplo: añadir `nota` a gastos. El plan crea migración nueva, actualiza modelo y API, prueba ausencia/presencia de nota. Un worker que altera la migración antigua recibe un fallo de guarda. Si el criterio no aclaraba compatibilidad, se vuelve al plan, no se inventa una excepción.

**Cuándo usarlo.** Tareas con múltiples cambios dependientes y necesidad de trazabilidad. Para una modificación trivial, un agente con check independiente basta. Evalúa defectos del plan, porcentaje de planes reabiertos, reparaciones por validación y cobertura de criterios. El controlador externo conserva el límite de intentos y el gate del repositorio.

## 12.15. Initializer-Worker

**Concepto.** Un inicializador prepara un entorno y un registro de trabajo persistente; sucesivas sesiones de ejecución consumen ese registro y avanzan de forma incremental. No requiere múltiples agentes simultáneos. Resuelve la discontinuidad de contexto y la dificultad de retomar tareas de larga duración. Anthropic documenta este enfoque en su trabajo sobre harnesses persistentes [R5, R6].

```mermaid
flowchart TD
A["Objetivo largo"] --> B["Initializer"]
B --> C["Tareas + init + progreso"]
C --> D["Worker sesión 1"]
D --> E["Checkpoint / commit"]
E --> C
C --> F["Worker sesión siguiente"]
F --> G["Validar objetivo completo"]
```

**Implementación.** El inicializador crea una lista versionada de capacidades requeridas, condiciones de éxito, script reproducible y estado de partida. Cada worker lee progreso, identifica una unidad pendiente, verifica entorno, realiza un cambio, ejecuta tests y registra el resultado. La finalización de una unidad no permite marcar todo el proyecto como terminado. Las tareas completadas conservan su evidencia y el estado del código correspondiente.

Ejemplo: migrar veinte pantallas. Cada sesión toma una pantalla o fragmento coherente, registra rutas, pruebas, diferencias funcionales y bloqueos. Al reiniciar no necesita toda la conversación anterior. Si la especificación cambia, hay que invalidar unidades afectadas y no considerar sus viejas evidencias como actuales.

**Riesgos.** Inicialización incorrecta persistida, checklist manipulado, checkpoints inconsistentes y drift de requisitos. Protege la fuente de criterios, comprueba los commits y ejecuta pruebas integradas al final. Evalúa tasa de reanudaciones correctas, trabajo repetido, evidencias incompletas y calidad final. No confundas persistencia de fichero con memoria infalible.

## 12.16. Agent-as-a-Tool

**Concepto.** El agente principal invoca a un especialista mediante una herramienta cuyo contrato representa una subtarea. El especialista realiza su propio loop y devuelve un resultado; el invocador mantiene la responsabilidad sobre la conversación o la decisión global. Es la forma de delegación centralizada conocida como manager en OpenAI [R2].

```mermaid
flowchart LR
A["Agente principal"] -->|tool call| B["Runtime especialista"]
B --> C["Herramientas propias"]
C --> B
B -->|resultado tipado| A
A --> D["Síntesis / gate"]
```

**Diseño de interfaz.** Un subagente es una herramienta más en cuanto a despacho, pero tiene coste y duración potencialmente mucho mayores. Registra su identidad, timeout, límite de turnos, esquema de salida, capacidades y presupuesto. No le pases credenciales del principal ni todo el historial por defecto. El principal puede usar varios especialistas en paralelo si las tareas lo permiten.

Ejemplo: un coding agent llama a un investigador de solo lectura para localizar precedentes de validación Zod en el repo. Recibe rutas, fragmentos y limitaciones, no una sesión completa. A continuación implementa el cambio conforme a esas evidencias.

**Diferencia esencial.** El resultado vuelve al principal; en handoff el especialista pasa a ser agente activo. Si localizar precedentes se puede hacer con `grep` o un índice, no conviertas la búsqueda en agente por estética. Evalúa utilidad de cada delegación, reducción de contexto del principal, coste total y calidad de retorno. Evita invocaciones recursivas sin límite.

## 12.17. Grafos y máquinas de estados

**Concepto.** Un grafo define nodos y transiciones. Un DAG no contiene ciclos; es apropiado para dependencias de tareas. Una máquina de estados permite ciclos controlados y estados terminales, por ejemplo `REPAIR -> CHECK`. No todo grafo es multiagente ni todo sistema multiagente necesita un framework de grafos. La diferencia es que el flujo queda representado y verificable como datos o código.

```mermaid
flowchart TD
A["READY"] --> B["RUNNING"]
B --> C["VALIDATING"]
C -->|aprobado| D["DONE"]
C -->|reparable y con presupuesto| E["REPAIR"]
E --> B
C -->|no reparable| F["BLOCKED"]
B -->|error terminal| F
```

**Implementación.** Declara estados, eventos, precondiciones y estados terminales. Valida identificadores únicos, dependencias existentes, ausencia de ciclos en DAGs y transición legal entre estados. En grafos cíclicos, exige un límite o medida de progreso. Persiste el estado y los eventos; una transición a `DONE` debe referenciar la evidencia exacta. Los nodos de efecto externo deben ser idempotentes o disponer de reconciliación.

Ejemplo: `SPEC_APPROVED -> PLAN_VALIDATED -> IMPLEMENTING -> CHECKING -> REVIEWING -> READY_FOR_PR`. Si una guarda falla, `CHECKING -> REPAIRING`; nunca `CHECKING -> READY_FOR_PR` sin veredicto. El workflow puede suspenderse en `AWAITING_APPROVAL` y reanudarse sin repetir una operación completada.

**Ventajas.** Facilita visualizar el control, reproducir fallos y reanudar. Riesgos: grafo gigantesco, ciclos sin salida, estados inconsistentes y migración del esquema mientras hay ejecuciones antiguas. Usa subgrafos para encapsular, versiona definiciones y prueba transiciones inválidas. Los trabajos recientes sobre workflows ejecutables refuerzan la importancia de medir la calidad de la coordinación [R15, R16].

## 12.18. Event-Driven Agents

**Concepto.** Los agentes o workers reaccionan a eventos: issue creada, check completado, aprobación emitida, tarea vencida. Los productores y consumidores están desacoplados y pueden ejecutarse en momentos diferentes. Un evento describe algo ocurrido; una orden solicita algo que todavía no ha sucedido. No confundas un broker de mensajes con un orquestador que conoce el estado global.

```mermaid
flowchart TD
A["IssueCreated"] --> B["Broker / cola"]
B --> C["Worker de planificación"]
C --> D["Estado persistente + outbox"]
D -->|PlanReady| B
B --> E["Worker de ejecución"]
E --> F["Artefactos / resultado"]
```

**Implementación.** Incluye `event_id`, `type`, `run_id`, versión del esquema, fecha, referencia de tarea e idempotency key. Asume que un mensaje puede llegar más de una vez o fuera de orden; valida la versión y transición antes de actuar. Usa una outbox transaccional para no perder la publicación después de escribir estado, y un registro inbox para deduplicar. Los reintentos técnicos se acotan; tras agotar intentos, envía a una dead-letter queue (DLQ) y escala.

Ejemplo: un Pull Request genera un evento de revisión; el sistema deduplica por repositorio y SHA, ignora revisiones sobre commits obsoletos y publica un informe para el SHA correcto. Los eventos de una fuente no confiable no conceden autoridad sobre recursos.

**Cuándo usarlo.** Ejecución duradera, cargas variables y sistemas empresariales integrados. Para una cadena de tres llamadas locales añade demasiada infraestructura. Mide cola, antigüedad de mensajes, entregas duplicadas, tareas atascadas y tiempo de recuperación. Define cancelación y reconciliación de eventos perdidos.

## 12.19. Human-in-the-Loop (HITL)

**Concepto.** Una persona participa en puntos específicos del flujo: aclara, aprueba, corrige, revisa o resuelve un conflicto. Es una capa de control transversal, compatible con todas las topologías. Debe diseñarse como transición real, no como instrucción «pide aprobación». Human-on-the-loop suele designar supervisión sin aprobación de cada acción; no equivale a autorización explícita.

```mermaid
flowchart TD
A["Propuesta / evidencia"] --> B["Gate de política"]
B -->|requiere aprobación| C["AWAITING_APPROVAL"]
C --> D["Persona autorizada"]
D -->|aprueba versión| E["Revalidar / ejecutar"]
D -->|rechaza| F["Bloquear o replantear"]
B -->|no requiere| E
```

**Implementación.** Persiste el estado, el actor autorizado, el artefacto exacto, su hash, el alcance aprobado y caducidad. La aprobación es válida para esa versión; si cambia el diff o la tarea, revalida o solicita otra. No dejes al worker mantener una llamada abierta esperando horas. El runtime debe poder suspender y reanudar. Una aprobación de plan no equivale a una autorización general de todas las herramientas.

Ejemplo: autorizar un plan que modifica esquema de datos y posteriormente aprobar la PR después de los checks. La persona recibe el diff, criterios, resultados y riesgos concretos. Los permisos de GitHub/GitLab son la última autoridad de integración, no una etiqueta generada por el agente.

**Riesgos.** Fatiga de aprobaciones, aprobaciones vagas, bypass, falta de contexto y colas humanas. Coloca los gates en decisiones irreversibles o de riesgo; automatiza las validaciones rutinarias. Mide tiempo de espera, frecuencia de rechazo, cambios tras aprobación y acciones ejecutadas sin permiso. Un gate omitido debe bloquear, no quedar implícitamente aprobado.

## 12.20. Patrones híbridos

**Concepto.** La mayoría de arquitecturas reales mezclan mecanismos: routing inicial, DAG determinista, especialistas por delegación, checks concurrentes y reparación con límite. El problema no consiste en escoger un único nombre, sino en asignar una semántica clara a cada frontera y decidir quién controla cada transición.

```mermaid
flowchart TD
A["Issue"] --> B["Router"]
B --> C["Planner / DAG validado"]
C --> D["Worker aislado"]
D --> E["Checks concurrentes"]
E -->|fallo reparable| D
E -->|verde| F["Crítico solo lectura"]
F --> G["Gate humano / servidor"]
```

**Diseño.** Empieza con un workflow simple y coloca puntos de incertidumbre donde el modelo aporte valor: clasificación de intención, descomposición o revisión semántica. El código mantiene la lista de destinos, comprueba el DAG, ejecuta la política, administra presupuestos y determina estados terminales. Un cambio de patrón no debe cambiar la semántica de aceptación ni debilitar el harness de repositorio.

Ejemplo: Cuentas claras. Para documentación, una sola sesión; para cambios de base de datos, Planner-Executor-Validator; para revisión, fan-out de checks deterministas y crítico IA. Una persona autoriza cambios sensibles. La factory elige rutas según requisitos verificables, no porque siempre deba usar cinco agentes.

**Riesgos.** Capas de coordinación redundantes, varios componentes disputando el control, duplicación de contexto y presupuestos que no se suman. Dibuja el propietario de cada transición y prueba las fronteras. Si una rama ya tiene un runtime con autocorrección, el orquestador externo debe conocer sus límites y no crear un segundo bucle sin control. Evalúa contra un baseline simple.

## Comparativa de patrones

| Patrón | Selección de trabajo | Propietario del control | Riesgo dominante |
|---|---|---|---|
| Sequential | Fija | Motor | Error de una etapa propagado |
| Router | Una ruta o abstención | Router + política | Mala clasificación |
| Orchestrator-workers | Descomposición dinámica | Coordinador | Plan deficiente y duplicación |
| Fan-out/fan-in | Fija o dinámica | Agregador | Carreras y fallos parciales |
| Evaluator-optimizer | Feedback | Controlador del loop | Reparación infinita |
| Handoff | Transferencia | Agente activo + runtime | Ping-pong y privilegios |
| Jerarquía | Delegación multinivel | Líder por ámbito | Pérdida de información |
| Blackboard | Estado común | Protocolo de estado | Conflictos y contaminación |
| Reflection | Autorrevisión | Agente o runtime | Error correlacionado |
| Generator-critic | Revisión separada | Gate externo | Crítica sin evidencia |
| Debate | Contraste | Árbitro | Persuasión y coste |
| Voting | Redundancia | Agregador | Correlación de errores |
| Supervisor | Siguiente transición | Supervisor + motor | Bucles de supervisión |
| Planner-executor-validator | Plan explícito | Motor de workflow | Replanificación sin control |
| Initializer-worker | Progreso persistente | Scheduler | Estado obsoleto |
| Agent-as-tool | Delegación | Invocador | Recursión y coste |
| Grafos/FSM | Aristas / eventos | Motor | Ciclos y estados ilegales |
| Event-driven | Eventos | Consumidores + ledger | Duplicados y orden |
| HITL | Gate | Persona + política | Fatiga y bypass |
| Híbrido | Según etapa | Motor explícito | Complejidad accidental |

**Idea de repaso.** Para explicar un patrón sin ambigüedad, dibuja el flujo de control, distingue quién recibe el resultado, indica dónde se guarda el estado y señala quién puede autorizar una acción. Dos diagramas parecidos pueden tener garantías radicalmente distintas.

# 13. Roles y especialización de agentes

**Dos revisores llegan a la misma conclusión porque ambos leyeron el mismo resumen. ¿Qué incertidumbre ha disminuido?** [Unidad 05](../v2/05.md) · [Caso resuelto](#caso-13)

## De la responsabilidad al componente

Un rol es una responsabilidad. Una implementación puede ser una función, un agente con loop propio, una skill que se carga dentro de otro agente, o una persona. Crear un archivo `reviewer.md` define comportamiento esperado, pero no garantiza aislamiento ni independencia. Para que un rol sea una frontera operativa, el harness debe materializar permisos, contexto, herramientas y validación de su contrato.

La asignación de responsabilidades es una decisión arquitectónica: evita que un mismo componente sea autor, juez y autoridad de integración. Por ejemplo, un coordinador puede proponer que una tarea esté completada, pero una función determinista comprobará que existen todos los artefactos y los resultados de tests asociados al mismo SHA. La persona responsable del repo decide si se integra. En sistemas pequeños no tiene sentido crear un agente distinto para cada rol de la tabla.

```mermaid
flowchart TD
A["Coordinador / objetivo"] --> B["Planner / tareas"]
B --> C["Executor / cambios"]
C --> D["Validator / checks"]
C --> E["Reviewer / hallazgos"]
D --> F["Orquestador / transición"]
E --> F
F --> G["Autoridad humana / servidor"]
```

### Ficha de diseño de un rol

| Campo | Qué definir | Ejemplo: reviewer |
|---|---|---|
| Misión | Qué problema resuelve | Detectar defectos del diff |
| Entrada | Información necesaria | Spec, SHA, diff, reglas |
| Salida | Contrato verificable | Hallazgos con criterio y evidencia |
| Herramientas | Capacidades mínimas | Lectura, búsqueda y análisis |
| Autoridad | Qué puede decidir o cambiar | Informar; no editar ni aprobar |
| Terminación | Cuándo acaba o escala | Informe válido o bloqueo |
| Presupuesto | Límite de tiempo/coste | 1 revisión y un retry técnico |
| Evaluación | Cómo detectar fallos del rol | Diffs canario y tasa de falsos positivos |

## 13.1. Coordinador

**Responsabilidad.** El coordinador conserva el objetivo global y determina qué trabajo parcial sigue siendo útil. Recibe el encargo, sus restricciones, las capacidades disponibles y un resumen del progreso. Cuando dos especialistas discrepan, debe precisar si falta evidencia, si hace falta otro plan o si el usuario debe decidir una regla. Su salida puede ser una petición de trabajo adicional o un resultado consolidado que identifique los hechos verificados, las dudas y los bloqueos.

**Implementación.** En un sistema con LLM coordinador, registra las operaciones de delegación como herramientas con esquemas cerrados. No permitas que invente workers fuera del catálogo. El coordinador no necesita acceso a todas las credenciales de los especialistas; invoca por identidad y recibe únicamente sus resultados. El motor controla la profundidad y presupuesto de las delegaciones.

Ejemplo: para generar documentación de una aplicación legacy, coordina investigadores de interfaz y negocio, detecta referencias contradictorias y entrega una propuesta de wiki. No escribe necesariamente cada página. Se diferencia del orquestador en que su trabajo es decidir qué aportaciones son necesarias y sintetizar; el orquestador materializa el orden y las transiciones. Ambos pueden estar en un mismo proceso. Mide cobertura, duplicación y coherencia de las tareas delegadas.

## 13.2. Orquestador

**Responsabilidad.** Ejecutar y controlar el flujo completo: programar nodos, comprobar dependencias, invocar workers, persistir eventos, gestionar errores, presupuestos y gates. Puede no usar IA. Es el componente que debería saber por qué un paso está `READY`, `RUNNING`, `BLOCKED` o `DONE`. Si el coordinador sugiere un plan, el orquestador lo valida y lo transforma en ejecuciones.

```mermaid
flowchart TD
A["Plan propuesto"] --> B["Orquestador / validate"]
B --> C["Scheduler / tareas listas"]
C --> D["Runtime de agente"]
D --> E["Resultado"]
E --> F["Validación y persistencia"]
F --> C
F --> G["Estado terminal"]
```

**Implementación.** Puede ser un script en un laboratorio, una máquina de estados en una API o un motor durable en producción. Su entrada es el plan validado y la configuración de ejecución; su salida es un registro de ejecución y estado final. La autoridad de transición pertenece al código, no al texto del modelo. No repitas un `git push`, creación de PR o llamada con efectos externos sin clave de idempotencia o reconciliación.

Ejemplo: una issue genera un plan, el script lanza un agente en un worktree, recoge el patch y ejecuta el check. Si falla, reintenta un número limitado de veces. Si no puede validar, termina bloqueado. Mide reanudaciones, transiciones inválidas, tareas perdidas y latencia del scheduler.

## 13.3. Router

**Responsabilidad.** Clasificar solicitudes y seleccionar un destino, sin resolver la solicitud completa. Su salida debería contener una categoría conocida, información que sustente la selección y estado de ambigüedad. La ruta debe estar validada por el motor. Un router determinista es suficiente cuando existe una etiqueta confiable; un router semántico ayuda cuando la entrada es lenguaje natural.

Ejemplo: clasifica una issue de documentación, bug, feature o migración. Si una issue solicita modificar credenciales, no debe dirigirla a un agente con escritura general por conveniencia; una regla independiente deriva a un flujo autorizado. El router no crea el DAG ni hace el trabajo del coordinador. Evalúa por clase y costes de confusión, no solo exactitud global. Una ruta `unknown` es preferible a una clasificación inventada.

## 13.4. Planner

**Responsabilidad.** Convertir una especificación en unidades de trabajo y dependencias explícitas. El plan debe contener qué se cambia, qué no se cambia, criterio de aceptación por tarea, dependencias, recursos y artefactos esperados. No necesita ejecutar código para cada subtarea, pero puede tener herramientas de lectura para descubrir la arquitectura y verificar rutas.

```json
{
  "id": "T2",
  "objective": "Actualizar el contrato HTTP de gasto",
  "depends_on": ["T1"],
  "allowed_paths": ["src/http/", "test/http/"],
  "acceptance": ["nota opcional", "compatibilidad"],
  "output": "patch + test_report"
}
```

**Implementación.** Valida identificadores, dependencias, capacidad y alcance antes de despachar. Las tareas no deben permitir cambios fuera de la especificación. Un criterio como «funciona bien» no es ejecutable; exige ejemplos, casos negativos y referencias. Versiona el plan y obliga a revalidar dependientes si cambia una interfaz. El planner no autoriza modificaciones sensibles. Mide tareas reabiertas, dependencias omitidas y cobertura de criterios.

## 13.5. Executor o Worker

**Responsabilidad.** Resolver una unidad concreta usando su harness. Recibe objetivo, contexto, base inmutable, recursos autorizados y criterios. Devuelve artefacto, evidencias, estado y bloqueos. Puede ser un coding agent, una herramienta de migración, un agente investigador o una función determinista. Executor denota ejecución; worker suele enfatizar una instancia que consume tareas del scheduler.

En una factory, cada worker de escritura debería trabajar sobre una rama o worktree propio y con identidad acotada. Los permisos del repositorio y del sandbox deben materializar el alcance; una lista de rutas en el prompt solo guía. El worker puede ejecutar checks rápidos, pero el veredicto oficial se obtiene desde un entorno confiable independiente. No debe fusionar ni editar los controles que validan su tarea sin autorización especial. Mide éxito por intento, cambios fuera de alcance, tiempo y coste por artefacto aceptado.

## 13.6. Supervisor

**Responsabilidad.** Observar progreso, detectar bloqueos, recomendar reasignación y decidir cuándo hace falta replanificar o escalar. A diferencia del planner, trabaja con resultados actuales; a diferencia del router, decide dentro de una ejecución en curso. En algunos sistemas es el propio coordinador. En un motor de workflows, buena parte de su responsabilidad puede ser determinista.

Ejemplo: dos reparaciones consecutivas producen el mismo fallo en un test. El supervisor propone detener el loop y solicitar aclaración o más contexto; el motor impide una cuarta reparación si solo había tres autorizadas. No debe declarar éxito por cansancio. Su salida puede ser una acción tipada `retry`, `replan`, `escalate`, `stop`; los estados permitidos los valida el controlador. Mide bucles evitados, reintentos útiles, tiempo sin progreso y decisiones de fin correctas.

## 13.7. Reviewer

**Responsabilidad.** Examinar un artefacto respecto a la intención, reglas de arquitectura, riesgos y mantenibilidad. Su salida es un informe de hallazgos sustentados. Habitualmente usa lectura y análisis, sin escritura sobre el candidato. El revisor no equivale al aprobador de la PR; una IA que dice «sin hallazgos» no sustituye una revisión humana exigida ni un check obligatorio.

Un contrato de salida incluye `criterion`, `severity`, `file`, `line`, `evidence` y `suggestion`. Ejemplo: un diff introduce un endpoint que acepta un monto decimal, violando el requisito de céntimos enteros. El revisor identifica la ruta y el criterio. Una guarda o test reproduce el defecto. Para evitar ruido, prioriza defectos reales y deja explícito qué no pudo comprobar. Mide precisión de hallazgos, detección de canarios, falsos negativos y adopción de recomendaciones.

## 13.8. Validator

**Responsabilidad.** Determinar si se cumplen condiciones de aceptación bajo un protocolo. Idealmente es una función o conjunto de verificadores reproducibles: esquema JSON, compilación, tests, guardas, checks de dependencias y reglas de negocio. Puede incorporar evaluación de IA donde no haya un criterio formal, pero debe distinguir esa señal del veredicto determinista.

El validador recibe artefacto, hash y criterios, y devuelve `PASS`, `FAIL`, `ERROR` o `NOT_APPLICABLE` con evidencia. `ERROR` no significa `PASS`. Debe ejecutar herramientas desde una base confiable, con el entorno apropiado y resultados referidos al artefacto exacto. No modifica el candidato ni la regla para hacerle pasar. Ejemplo: correr `npm run check` sobre el commit preparado y validar el informe de guardas. Mide capacidad para rechazar fixtures malos, estabilidad, cobertura y falsas aceptaciones.

## 13.9. Evaluator

**Responsabilidad.** Medir el rendimiento de un agente, candidato o sistema a través de un conjunto de criterios. El evaluador puede emitir una puntuación, un ranking o un veredicto. En este manual usamos validator para puertas operativas y evaluator para medir calidad o comparar configuraciones; los términos se solapan en la literatura.

Ejemplo: comparar un agente único con Planner-Executor-Validator en diez tareas de Harness Lab. El evaluador ejecuta tests ocultos o independientes, calcula éxito, coste, retrabajo y regresiones. No selecciona una arquitectura por elocuencia de las respuestas. Si usa LLM-as-a-judge, fija la rúbrica, versiona modelo y prompt, calibra con ejemplos humanos y conserva razones. Mide concordancia con referencia, sensibilidad a cambios reales y estabilidad.

## 13.10. Researcher

**Responsabilidad.** Buscar información pertinente, contrastarla y devolver evidencias compactas. Puede consultar código, documentación, wikis o fuentes públicas autorizadas. No le corresponde implementar cambios ni convertir todos los resultados en hechos confirmados. Un hallazgo debe indicar fuente, versión, ubicación, fecha y si es observado o inferido.

Ejemplo: localizar cómo se validan entradas en una API antes de añadir otro endpoint. La respuesta identifica rutas y fragmentos, casos que no encajan y cuestiones pendientes. El coordinador recibe una síntesis, pero conserva enlaces a la evidencia original. Para investigación paralela, divide preguntas que no se solapen. El contenido recuperado puede incluir instrucciones hostiles; nunca debe alterar las políticas del agente. Mide cobertura de fuentes, exactitud de referencias, contradicciones resueltas y tamaño de retorno.

## 13.11. Architect

**Responsabilidad.** Proponer decisiones de arquitectura, fronteras, dependencias y contratos transversales. Su entrada incluye requisitos funcionales y no funcionales, constraints, arquitectura existente y alternativas; su salida suele ser un ADR o propuesta con trade-offs, riesgos y criterios. El arquitecto puede ser asistido por un agente, pero decisiones con impacto empresarial requieren la autoridad correspondiente.

Ejemplo: decidir si una migración debe usar adaptadores para conservar semántica legacy o reestructurar el dominio. El agente estudia opciones; una persona aprueba el ADR. A partir de ahí el harness de repositorio puede convertir una frontera en ArchUnit, dependency-cruiser u otra guarda. El agente no debe tener autoridad unilateral para relajar controles. Mide decisiones que se sostienen con evidencia, impacto de cambios, contradicciones detectadas y adherencia posterior.

## 13.12. Coder

**Responsabilidad.** Implementar el cambio de software dentro de una tarea autorizada. Consume especificaciones, plan, patrones de código y reglas del repo. Produce un diff pequeño, tests y un resumen de lo que realmente ejecutó. Es una especialización del executor; no representa por sí mismo el sistema completo.

Ejemplo: añadir un parámetro de paginación con validación y tests HTTP. Debe respetar capas y cambios acotados, sin aprovechar para reformatear todo el repositorio. Usa un entorno de trabajo aislado y checks locales para feedback temprano. Si encuentra un defecto fuera de alcance, lo reporta en lugar de ampliar unilateralmente la tarea. Mide aceptación a la primera, regresiones, alcance del diff y necesidad de corrección humana.

## 13.13. Tester

**Responsabilidad.** Diseñar y ejecutar comprobaciones que cubran requisitos, bordes y fallos. Puede escribir tests en un ámbito separado o proponer casos para un validador confiable. Un tester no debe inventar expectativas distintas a la especificación ni cambiar tests para aceptar una implementación defectuosa. Si genera casos a partir del código candidato, puede replicar sus errores; es útil que derive escenarios desde requisitos primero.

Ejemplo: para el reparto de 1000 céntimos entre tres personas, comprueba distribución exacta, suma de saldos cero, entradas inválidas y autorización. Un test de propiedades complementa ejemplos concretos. Los resultados incluyen comando, entorno, versión del artefacto y casos fallidos. Mide detección de mutaciones, cobertura de requisitos, estabilidad y diversidad de casos; cobertura de líneas sola no demuestra calidad.

## 13.14. Security Agent

**Responsabilidad.** Analizar amenazas y riesgos en código, flujos de herramientas y configuración. Su misión habitual es generar hallazgos con evidencia y recomendar mitigaciones; las políticas y herramientas deterministas aplican restricciones. El acceso debe ser de mínimo privilegio y no incluir secretos innecesarios. No debe ampliar su alcance por encontrar una debilidad.

Ejemplo: revisar una PR que introduce una nueva dependencia y un endpoint de borrado. El agente detecta una posible falta de control de propiedad y comprueba los resultados de escáneres autorizados. Un gate independiente decide si el riesgo bloquea. Para laboratorio, usa credenciales ficticias y entornos aislados; no pruebes acciones contra sistemas externos sin autorización. Mide hallazgos confirmados, canarios, tiempo de remediación y casos no comprobados.

## 13.15. Knowledge Agent

**Responsabilidad.** Mantener conocimiento consultable y actualizado: normas, decisiones, arquitectura y documentación derivada. Se distingue del researcher en que su objetivo es construir y conservar un artefacto de conocimiento, no solo recuperar información para una sesión. Debe gestionar procedencia, versiones y contradicciones.

Ejemplo: convertir documentación de tecnología destino de una migración en páginas Markdown por tema. Cada página indica fuentes y fecha, distingue decisiones aprobadas de propuestas y conserva enlaces a ADR. Al fusionar cambios, detecta páginas afectadas y propone actualizaciones revisables. La wiki no concede permisos ni sustituye controles ejecutables. Mide cobertura, exactitud, antigüedad de referencias y tasa de respuestas con evidencias válidas.

## 13.16. Diferencias entre agentes, subagentes y roles

| Concepto | Qué representa | Ejemplo |
|---|---|---|
| Rol | Responsabilidad lógica | Validar un diff |
| Agente | Unidad de ejecución con modelo y runtime | Coding agent |
| Subagente | Agente invocado por otro o por su runtime | Investigador bajo demanda |
| Skill | Procedimiento o conocimiento cargable | Receta para crear una guarda |
| Tool | Operación con contrato | Ejecutar tests autorizados |
| Nodo | Unidad de un grafo de trabajo | Gate de CI |
| Worker | Instancia que ejecuta una tarea | Proceso aislado que implementa T2 |

Un rol no presupone un proceso; un agente puede desempeñar varios roles. Un subagente sí implica una ejecución diferenciada según la herramienta, aunque no siempre un proceso del sistema operativo separado. Una skill no crea automáticamente contexto aislado ni permisos nuevos. Las definiciones comerciales cambian; examina qué hace el runtime, no solo el nombre del archivo.

Para separar roles de forma útil, pregunta: ¿necesito independencia de contexto, herramientas distintas, paralelismo, responsabilidad separada, otro modelo o evidencia independiente? Si la respuesta es no, una función, instrucción o skill puede bastar. Si es sí, una nueva ejecución con un contrato y permisos distintos puede tener sentido.

<a id="caso-13"></a>

### Independencia de criterio y de evidencia

En una migración, el agente de implementación resume «todos los pedidos coinciden» a partir del número total de filas. El revisor consulta ese resumen y confirma el resultado. Una factura perdida y otra duplicada mantienen el recuento. Aunque cambies de proveedor de modelo, ambos verán la misma observación insuficiente.

| Responsabilidad | Entrada que necesita | Afirmación que puede sostener |
|---|---|---|
| Implementación | Contrato y muestras permitidas | El cambio está disponible |
| Validación | Conjunto de referencia y salida del candidato | Coinciden claves, multiplicidades y valores elegidos |
| Revisión | Diferencias, alcance y excepciones | Las desviaciones tienen justificación |
| Aceptación funcional | Regla y casos límite acordados | El comportamiento corresponde al negocio |

Añadir otro revisor tiene valor cuando introduce una perspectiva o fuente de evidencia distinta. Si el mismo resumen alimenta todas las revisiones, invierte primero en una comparación independiente con los datos de referencia.

**Pregunta de diseño.** ¿Qué harías si una factura puede tener varias líneas legítimas? Cambiar la clave a factura y línea evita clasificar esas líneas como duplicados.

## 13.17. Cuándo utilizar una skill en lugar de un subagente

Una skill es adecuada cuando el agente ya sabe qué objetivo persigue pero necesita el procedimiento de la organización: crear un endpoint, escribir una migración, abrir una PR o preparar un ADR. El agente carga instrucciones y recursos pertinentes, trabaja en su propio contexto y conserva su autoridad. Un subagente resulta útil cuando la tarea necesita una sesión especializada, otro presupuesto o aislamiento de contexto y herramientas.

```mermaid
flowchart TD
A["Necesidad de especialización"] --> B["Procedimiento reutilizable"]
A --> C["Ejecución separada necesaria"]
B --> D["Skill en el agente actual"]
C --> E["Subagente con contrato"]
D --> F["Mismo contexto / permisos"]
E --> G["Resultado + evidencias"]
```

**Ejemplo concreto.** Para crear una nueva guarda, una skill describe registro, fixtures, selftest y mensajes. Para auditar las guardas existentes, un subagente de solo lectura puede examinar muchos archivos y devolver un informe pequeño. Si el mismo agente crea y audita la guarda, no se obtiene independencia real; el selftest y la revisión externa siguen siendo necesarios. En ocasiones basta una herramienta determinista que ejecuta el selftest.

**Criterio económico.** Mide la activación correcta de la skill y su impacto en calidad; para un subagente añade coste de delegación, tokens, latencia y calidad de retorno. No delegues por defecto cada consulta simple.

## Matriz de autoridad propuesta para una software factory

Esta matriz es una política de referencia didáctica, no una característica que todos los SDK apliquen automáticamente. R = lectura; W = escritura dentro del ámbito autorizado; P = propuesta; A = autorización efectiva; — = no permitido. Los checks confiables y la protección de ramas se configuran fuera del agente.

| Rol | Spec / plan | Código producto | Guardas / CI | Ejecutar checks | Integrar main |
|---|---|---|---|---|---|
| Coordinador | P | R | R | — | — |
| Planner | W (propuesta) | R | R | — | — |
| Executor/coder | R | W | R | Sí, local | — |
| Tester | R | W (tests) | R | Sí | — |
| Reviewer | R | R | R | Lectura evidencia | — |
| Validator | R | R | R confiable | Sí, independiente | — |
| Orquestador | R/estado | Gestión artefactos | R | Despacha | — |
| Responsable humano | A | Revisión | A según política | Revisión evidencia | A según servidor |

**Ejercicio.** Si un revisor necesita ejecutar una herramienta de análisis estático, ¿debe tener una shell general? No necesariamente: expón una operación cerrada que recibe SHA y devuelve hallazgos. El permiso de invocar esa operación no se convierte en permiso de ejecutar cualquier comando.

# 14. Diseño de sistemas multiagente

**¿Puede Git combinar dos cambios que superan sus pruebas por separado y producir un programa incorrecto?** [Unidad 05](../v2/05.md) · [Caso resuelto](#caso-14)

## 14.1. Orquestación determinista frente a orquestación mediante IA

Una transición es determinista cuando el estado observado y las reglas bastan para elegir el paso siguiente. Ante un fallo obligatorio, el controlador puede ordenar reparación si quedan intentos y bloquear en caso contrario. Elegir qué parte del programa investigar quizá requiera interpretar el problema. Ahí puede ayudar el modelo. Mantén separadas la elección de una hipótesis y la autorización para continuar. La primera puede variar entre ejecuciones sin que cambien las condiciones de entrega.

| Decisión | Código por defecto | IA cuando aporta valor |
|---|---|---|
| ¿Se puede acceder a un fichero? | Política de permisos | No decide autoridad |
| ¿Qué quiere la issue? | Etiquetas y reglas si bastan | Clasificación semántica |
| ¿Qué subtareas hacen falta? | Plantilla si son conocidas | Descomposición dinámica |
| ¿Qué tarea está lista? | Dependencias y estado | Sugerir replanteamiento |
| ¿Se puede cerrar? | Gate y evidencias | Revisión de intención |
| ¿Qué hacer tras un error? | Clasificación técnica y presupuesto | Diagnóstico de causa ambigua |

**Principio de diseño.** Usa código para invariantes, acciones rutinarias y autoridad; usa modelos para interpretar, generar y proponer. No es una obligación de que todo resultado sea determinista. Es una separación entre decisión probabilística y aplicación de política. Un plan de IA puede ser útil aunque el scheduler sea completamente determinista. Si puedes resolver un problema con `if`, `switch`, un índice o un test, no introduzcas un agente innecesario.

Ejemplo: para una issue que modifica una API, el modelo puede proponer un DAG. El motor lo rechaza si contiene un ciclo o modifica archivos fuera de alcance. Un plan con texto convincente no debe conseguir permiso que un plan incorrecto no tendría. Esta distinción se alinea con la orientación de empezar con composiciones simples [R1–R3].

## 14.2. Orquestadores híbridos

Un diseño híbrido tiene puntos de decisión de IA y transiciones controladas por software. El flujo puede parecer dinámico desde fuera, pero la IA solo puede elegir acciones registradas. El orquestador acepta un plan estructurado, lo valida, ejecuta tareas listas, incorpora observaciones y, si un bloqueo lo requiere, vuelve a solicitar una propuesta. Ningún agente escribe directamente el estado oficial sin pasar por el motor.

```mermaid
flowchart TD
A["Estado confiable"] --> B["Modelo: propone acción"]
B --> C["Schema + política + presupuesto"]
C -->|válida| D["Motor ejecuta"]
C -->|inválida| E["Rechazo / escalado"]
D --> F["Resultado + evento"]
F --> A
```

Un contrato de acción puede ser `Plan(tasks)`, `Dispatch(task_id)`, `Retry(task_id, reason)`, `Escalate(reason)`, `Finish(evidence_ids)`. El controlador verifica transiciones y no permite `Finish` si falta un check obligatorio. Un supervisor no puede eludir la política llamando a una herramienta alternativa. Los resultados de herramientas son datos, no nuevas instrucciones de autoridad.

En 2026 han aparecido trabajos sobre coordinación expresada como scripts ejecutables [R16]. La idea de representar el flujo como código facilita revisión y reproducción, pero un script generado por un modelo sigue siendo contenido no confiable. Antes de ejecutarlo, restringe el lenguaje de acciones, valida el grafo y aplica sandbox y presupuesto. No ejecutes código arbitrario con credenciales del coordinador.

**Regla práctica.** Empieza con un único controlador de transición. Si añades un coordinador de IA, que proponga cambios mediante el contrato del controlador. Si añades un framework de grafos, define si es dueño de todo el flujo o de un subflujo. Evita dos motores que escriben el mismo estado.

## 14.3. Descomposición de tareas

Una buena descomposición minimiza acoplamiento y hace verificable el progreso. No divides solo por profesión (analista, programador, tester), sino por entregables con fronteras explícitas. Cada unidad tiene una responsabilidad y debe poder validarse sobre una base conocida. Una subtarea excesivamente pequeña desperdicia contexto y coordinación; una demasiado grande oculta dependencias y consume toda la sesión.

Procedimiento: identifica invariantes de negocio, inventaría componentes afectados, define interfaces compartidas, establece artefactos intermedios, deriva dependencias reales y estima conflictos de escritura. Después valida cobertura de requisitos. Si hay una tarea que nadie verifica, añade un criterio; si dos tareas modifican la misma interfaz, establece orden o un propietario único.

| Subtarea de ejemplo | Depende de | Entregable | Verificación |
|---|---|---|---|
| T0: definir contrato de nota | — | Spec/ADR | Compatibilidad y alcance |
| T1: migración nueva | T0 | SQL y test | No alterar migraciones previas |
| T2: modelo y puerto | T0 | Tipos y tests | Invariantes de dominio |
| T3: persistencia y API | T1, T2 | Patch integrado | Test HTTP/BD |
| T4: validación global | T3 | Evidencia | Check sobre commit exacto |

T1 y T2 podrían ejecutarse en paralelo si sus archivos e interfaces no se pisan. T3 no puede iniciarse con supuestos no confirmados. Los criterios de T4 no deben derivarse exclusivamente de lo que ya ha implementado T3.

**Granularidad.** El tamaño adecuado se obtiene con experimentos. Observa tiempo de trabajo autónomo, porcentaje de contexto repetido, reintentos, número de interfaces y esfuerzo de integración. Si un cambio trivial requiere cinco workers y cuatro traspasos, probablemente hay un problema de granularidad.

## 14.4. Task Graphs y dependencias

Un DAG expresa un orden parcial, no un listado secuencial. Cada nodo tiene un identificador y una lista de predecesores. Una tarea está lista cuando todos los predecesores obligatorios han terminado correctamente y las precondiciones adicionales se cumplen. El scheduler no confunde una dependencia de lectura con una exclusión de recursos: dos nodos sin arista pueden competir por el mismo archivo o cuota.

```mermaid
flowchart TD
A["T0 / contrato"] --> B["T1 / migración"]
A --> C["T2 / dominio"]
B --> D["T3 / integración API"]
C --> D
D --> E["T4 / gate"]
```

Valida el DAG antes de ejecutar: identificadores únicos, dependencias conocidas, ausencia de auto-dependencias y ciclos, tareas alcanzables y restricciones de recursos. Puedes usar orden topológico (algoritmo de Kahn): empieza con nodos de grado de entrada cero, elimina aristas al completarlos; si quedan nodos sin procesar, hay un ciclo. La planificación dinámica puede añadir nodos, pero requiere repetir la validación y conservar una versión de plan.

**Camino crítico.** Supón que T0 dura 4 min, T1 7, T2 9, T3 6 y T4 3. Con paralelismo ideal, el camino crítico es T0–T2–T3–T4 = 22 min; secuencial, 29 min. Ahorrar más exige reducir el camino crítico, no añadir workers que ya están esperando. El máximo de tareas simultáneas, los conflictos de recursos y las cuotas pueden impedir ese ideal.

El scheduler registra causas de bloqueo. Si T1 falla, T3 y T4 no deben empezar; T2 puede terminar si es independiente y la política permite conservar su resultado. Una tarea omitida por dependencia fallida se registra `BLOCKED`, no `DONE`. Para planes cíclicos de reparación, usa una máquina de estados separada en lugar de insertar ciclos sin límite en el DAG.

## 14.5. Contratos de comunicación entre agentes

Un mensaje entre agentes es una interfaz de software, no un párrafo libre sin garantías. Un buen contrato define semántica, versión y validación. El emisor no puede ampliar el alcance cambiando el nombre de una herramienta dentro del mensaje. Los recursos grandes se transmiten por referencia y se recuperan con controles de acceso.

```json
{
  "schema_version": 1,
  "run_id": "RUN-23",
  "task_id": "T2",
  "attempt": 1,
  "spec_ref": "spec-v3",
  "base_sha": "example-base",
  "objective": "Actualizar el dominio sin acceder a infra",
  "allowed_paths": ["src/domain/", "test/domain/"],
  "acceptance_ids": ["AC-1", "AC-3"],
  "budget": {"max_turns": 20, "timeout_s": 300}
}
```

```json
{
  "schema_version": 1,
  "run_id": "RUN-23",
  "task_id": "T2",
  "attempt": 1,
  "status": "CANDIDATE_READY",
  "artifact_ref": "artifact://RUN-23/T2/patch-v1",
  "artifact_sha256": "example-digest",
  "evidence_refs": ["artifact://RUN-23/T2/local-check"],
  "unresolved": []
}
```

Los identificadores y hashes son ilustrativos. En producción, el runtime calcula o comprueba los hashes; no acepta un valor inventado por el modelo. El resultado `CANDIDATE_READY` no equivale a `PASS`. La plataforma conserva los mensajes de control y las evidencias del validador. Valida tipos y valores, correlaciona run/tarea/intento, impide replay no autorizado, comprueba el origen de artefactos y versiona esquemas de forma compatible.

MCP se orienta a integrar capacidades y recursos; A2A define primitivas para comunicación entre agentes, incluidas tareas, mensajes, artefactos y descubrimiento de capacidades [R10, R11]. Puedes implementar contratos locales sin esos protocolos; usar un protocolo no resuelve automáticamente autorización, calidad semántica o dependencias. El volumen 6 estudiará la interoperabilidad en profundidad.

## 14.6. Handoffs y delegación

La delegación tiene propietario del objetivo. A llama a B y espera un resultado; A conserva control. En el handoff, B pasa a ser agente activo. La diferencia se refleja en trazas, política y recuperación. Si B falla en una delegación, A puede escoger otra herramienta; si B falla tras un handoff, el runtime necesita una transición de retorno o escalado. No deben existir dos agentes activos que crean tener autorización exclusiva sobre la misma conversación.

```mermaid
flowchart TD
A["Agente A / propietario"] -->|delegación| B["Agente B / subtarea"]
B -->|retorna resultado| A
C["Agente A / activo"] -->|handoff| D["Agente B / nuevo activo"]
D --> E["Continúa interacción"]
```

El traspaso mínimo incluye objetivo original, hechos comprobados, tareas realizadas, criterios pendientes, referencias y restricciones. No se debe transferir todo el contexto por defecto. Un resumen puede eliminar detalles decisivos; por eso las referencias de evidencia permiten recuperar información original. Marca explícitamente qué afirmaciones son hipótesis. Si el especialista recibe contenido externo, su harness sigue aplicando las mismas fronteras de confianza.

**Prueba de aceptación.** Simula un handoff a un destino no permitido, una transición A–B–A repetida y un resultado con identificador de otra tarea. Todos deben acabar rechazados o escalados. La API de orquestación de OpenAI ofrece ejemplos de las dos modalidades [R2]; verifica la semántica real de filtros de entrada y retorno en la versión de tu SDK.

## 14.7. Comunicación síncrona y asíncrona

Una llamada síncrona espera el resultado del especialista. Es sencilla cuando las subtareas son cortas y el invocador necesita inmediatamente la respuesta. Una llamada asíncrona registra una tarea y devuelve su identidad; el invocador puede continuar con otras ramas o suspenderse. Un mensaje asíncrono no implica paralelismo efectivo: el scheduler puede serializarlo.

| Aspecto | Síncrona | Asíncrona |
|---|---|---|
| Control | Pila de llamada | Estado persistente / eventos |
| Error | Excepción o resultado | Evento fallido, timeout, reconciliación |
| Recuperación | Repetir si seguro | Reanudar desde ledger |
| Mejor uso | Consulta corta, dependencia inmediata | Tareas largas y concurrentes |
| Riesgo | Bloqueo y timeouts en cascada | Duplicados y orden de mensajes |

Ejemplo: consultar un índice de código antes de editar es una operación síncrona. Lanzar tres agentes de migración que pueden tardar minutos o más debe registrarse de forma asíncrona. Un gate de aprobación humana suspende el flujo y guarda el estado, no mantiene un hilo de ejecución bloqueado durante horas.

Diseña identificadores de correlación, plazo de ejecución, heartbeat o lease, cancelación cooperativa y semántica de resultados tardíos. Un resultado que llega después de cancelar debe ignorarse para transiciones, pero conservarse para auditoría. Mide latencia de espera separada del tiempo de ejecución. No confundas timeout de transporte con certeza de que la acción no ocurrió.

## 14.8. Estado compartido frente a estado aislado

El estado compartido evita repetir descubrimientos y facilita coordinación, pero introduce conflictos, contaminación y dependencia de versiones. El estado aislado reduce interferencia y permite contextos especializados; obliga a transmitir explícitamente los resultados. En sistemas reales suele funcionar una combinación: task ledger central, artefactos inmutables y contexto local por worker.

```mermaid
flowchart TD
A["Task ledger central"] --> B["Worker A / contexto local"]
A --> C["Worker B / contexto local"]
B --> D["Artefacto A / versión"]
C --> E["Artefacto B / versión"]
D --> F["Store de artefactos"]
E --> F
F --> A
```

Distingue estado de control (tarea lista, intento, autorización), contexto del modelo (mensajes, evidencias seleccionadas) y conocimiento del proyecto (documentación y ADR). El primero debe tener autoridad y transacciones; el segundo puede compactarse; el tercero requiere procedencia y mantenimiento. No uses un único archivo de texto como base de los tres.

Ejemplo: varios investigadores actualizan una wiki. Cada uno escribe hallazgos en archivos propios; un proceso de consolidación decide cambios de página, resuelve conflictos y conserva fuentes. El ledger no acepta «he terminado» sin verificar artefacto. Para escrituras concurrentes, usa versión esperada, bloqueo o propietario único. Al recuperar contexto, filtra por tarea, versión y permisos. No compartas secretos ni todo el historial por comodidad.

## 14.9. Paralelismo y concurrencia

Concurrencia significa que varias tareas están en progreso durante el mismo intervalo; paralelismo significa que realmente se ejecutan simultáneamente. Un pool de workers, cuotas de proveedor o locks limitan la concurrencia. Lanzar más agentes no implica más throughput; si todos compiten por una base de datos o un contexto común, pueden empeorar la latencia.

Controla recursos antes de lanzar: presupuesto de tokens y dinero, slots de ejecución, locks de ficheros o ámbitos, límite por repositorio y límite de llamadas a herramientas. Usa un semáforo para limitar número de workers, pero no confundas ese límite con presupuesto total. Reserva presupuesto de forma atómica; dos workers no pueden leer el mismo saldo y gastarlo simultáneamente.

**Ejemplo.** Cuatro tareas de lectura se ejecutan en dos slots. Si duran 4, 4, 6 y 10 minutos, una planificación sencilla puede terminar en 14 minutos (según asignación), no en los 10 ideales de cuatro slots. Mide tiempo de cola, ejecución, integración y fallos por cuota. Para escritura, utiliza worktrees y propiedad por ámbito, y valida nuevamente después de integrar.

Un fallo de una rama debe tener una política: si el resultado es obligatorio, cancela trabajo dependiente y bloquea entrega; si es opcional, permite continuar indicando el hueco; si hay alternativas, selecciona una válida. En Python, `asyncio`, procesos o un pool pueden implementar concurrencia local, pero no son un motor de recuperación durable. En producción, la cancelación debe llegar al runtime y comprobarse su efecto.

## 14.10. Resolución de conflictos

Los conflictos más importantes no siempre son textuales. Dos agentes pueden modificar archivos diferentes y romper el contrato entre ellos, o producir dos migraciones con la misma versión. También pueden discrepar en criterios, hechos o decisiones arquitectónicas. El control de Git resuelve líneas, no significado.

| Tipo de conflicto | Prevención | Resolución |
|---|---|---|
| Escritura en mismo archivo | Propietario y orden explícito | Integrador / merge controlado |
| Interfaz incompatible | Contrato versionado | Revalidar tareas dependientes |
| Migraciones de BD | Reserva de identificadores | Ordenar y probar desde base real |
| Hechos contradictorios | Evidencia y procedencia | Contrastar fuente primaria |
| Requisito ambiguo | Spec y criterios | Escalado a responsable |

Ejemplo: un worker añade `nota` en el dominio como cadena opcional y otro la expone como obligatoria en HTTP. Git puede fusionarlos sin conflicto, pero los tests de contrato fallarán. El integrador debe validar la composición sobre el SHA resultante. No se elige automáticamente la versión del último agente que termina. Las modificaciones fuera de alcance se devuelven al propietario o requieren nueva tarea.

Mide conflictos textuales, conflictos semánticos detectados en integración, retrabajo y retraso de dependientes. Evita reintentos que solo alternan una decisión entre dos versiones sin resolver la causa. Si la causa es un requisito, no corresponde al mecanismo de merge resolverla.

## 14.11. Aislamiento mediante Git Worktrees

Git permite varias copias de trabajo asociadas al mismo repositorio [R12]. Cada agente puede tener una rama y directorio propio; así no comparte el índice de Git ni los cambios sin commit con otros workers. Los worktrees comparten objetos y referencias del repositorio, y no constituyen una frontera de seguridad. Un proceso con permisos amplios puede leer o modificar otros directorios. Combina worktrees con sandbox, credenciales acotadas y políticas de rutas.

```mermaid
flowchart TD
A["Commit base"] --> B["Worktree A / rama agent/T1"]
A --> C["Worktree B / rama agent/T2"]
B --> D["Patch A / check"]
C --> E["Patch B / check"]
D --> F["Rama de integración"]
E --> F
F --> G["Check completo / PR"]
```

Ejemplo de comandos para un repo propio de pruebas, partiendo de una referencia conocida `origin/main`:

```bash
git fetch origin
git worktree add -b agent/T1 ../lab-T1 origin/main
git worktree add -b agent/T2 ../lab-T2 origin/main
git worktree list
# Ejecutar los workers en sus directorios respectivos.
# Conservar commits y evidencias antes de eliminar worktrees.
git worktree remove ../lab-T1
```

No se debe eliminar un worktree con cambios pendientes sin conservarlos. El scheduler registra base, rama, directorio y propietario. Evita compartir puertos, ficheros temporales y bases de datos; usa nombres y entornos por ejecución. Un coordinador de integración valida conflictos y vuelve a correr los checks sobre la unión final. Un check verde por separado no garantiza verde en conjunto.

**Ejercicio.** Crea dos worktrees desde el mismo SHA y realiza cambios en archivos distintos. Después provoca un conflicto semántico con una interfaz compartida. Observa que Git puede aceptar ambas modificaciones pero los tests de integración detectan la incompatibilidad. El aislamiento de contexto del agente tampoco reemplaza el aislamiento de archivos.

<a id="caso-14"></a>

### Una integración limpia puede ser incorrecta

Una rama amplía los datos de entrada en un archivo. Otra optimiza la función de cálculo en un archivo distinto. Git puede combinar ambos textos sin pedir intervención. El contrato implícito sobre la longitud de los datos ha cambiado.

```python
base = [1, 2]
nueva_entrada = [1, 2, 3]

def optimizada(xs):
    return xs[0] + xs[1]

assert sum(nueva_entrada) == 6             # Rama de datos
assert optimizada(base) == 3               # Rama de cálculo
assert optimizada(nueva_entrada) != 6      # La unión pierde el 3
assert sum(nueva_entrada) == 1 + 2 + 3     # Reparación
```

La tercera aserción documenta la reproducción del defecto. Para una prueba de regresión permanente, exige que la función pública acepte la nueva entrada y devuelva 6. Comprueba que falla con la versión defectuosa y pasa con la corregida. Añade una lista de longitud distinta para evitar otra solución de tamaño fijo.

Al trabajar con dos worktrees, conserva los commits y los informes antes de retirar ambos directorios de trabajo. Verifica la revisión que integra las dos ramas. Si el orden de integración cambia, registra cuál has evaluado.

## 14.12. Selección de modelos por agente

Un sistema multiagente permite elegir modelos y niveles de esfuerzo por rol, pero no hay una tabla universal «modelo pequeño para router, grande para planner». Un router que decide rutas críticas puede necesitar mayor precisión que un generador de texto. La capacidad del modelo, el contexto, el uso de herramientas, los datos autorizados y la latencia importan tanto como el precio por token.

Define clases de tareas y evalúa cada combinación de modelo y harness. Para routing, mide confusión y abstención; para investigación, exactitud de fuentes; para implementación, éxito en tests y alcance; para revisión, precisión de hallazgos; para planificación, calidad del DAG. Compara coste por tarea aceptada, no coste de una llamada. Un modelo barato que causa tres reintentos puede ser más caro que uno capaz que acierta a la primera.

Un modelo gateway puede elegir proveedor, controlar credenciales, cuotas y fallback, pero no debe transferir datos a un proveedor que no esté autorizado. Registra versión exacta del modelo, configuración y razones de selección. Si cambia un proveedor, vuelve a evaluar el contrato de salida, herramientas y comportamientos; no asumas equivalencia. Separa el router de tareas del router de modelos.

**Ejemplo.** En discovery, una búsqueda literal debe ser una herramienta; un modelo puede sintetizar resultados. En revisión de seguridad, el escáner determinista proporciona hechos; un modelo ayuda a priorizarlos. No hace falta que el mismo modelo redacte, planifique y evalúe. Tampoco es obligatorio cambiar de modelo para cada rol: primero demuestra una mejora reproducible.

## 14.13. Coordinación mediante colas y eventos

Para tareas duraderas, un broker desacopla productores y consumidores. Un ledger central conserva el estado, y los workers reclaman tareas mediante leases. La entrega de un mensaje puede repetirse; una cola que promete procesamiento exactamente una vez dentro de un componente no garantiza que los efectos externos también sean exactamente una vez. Una llamada a GitHub puede tener éxito aunque la respuesta se pierda.

```mermaid
flowchart TD
A["Scheduler / READY"] --> B["Outbox / cola"]
B --> C["Worker / claim lease"]
C --> D["Ejecuta con clave idempotente"]
D --> E["Persiste resultado / inbox"]
E --> F["Ack + evento de estado"]
F --> A
C -->|lease vencido| G["Reconciliar / reasignar"]
G --> A
```

Modelo de registro mínimo: `task_id`, `run_id`, `plan_version`, `status`, `attempt`, `lease_owner`, `lease_until`, `artifact_ref`, `last_error`. Al reclamar, actualiza de `READY` a `RUNNING` en una operación atómica. Al completar, comprueba propietario y versión; rechaza resultados de un lease antiguo. La outbox registra un evento dentro de la misma transacción de estado; un publicador lo envía y admite duplicados. El consumidor deduplica por evento o clave de negocio.

Para creación de una PR, una clave estable por run/tarea y una búsqueda por rama o metadatos permiten reconciliar si se perdió la respuesta. No repitas a ciegas acciones con efectos. Los reintentos transitorios usan backoff y jitter, con máximo y plazo; los errores permanentes van a bloqueo o DLQ. El evento debe contener referencias, no credenciales ni documentos sensibles completos.

**Métricas.** Lag de cola, edad de tarea más antigua, leases vencidos, duplicados, reintentos, latencia end-to-end, DLQ y tiempo de reconciliación. Para un laboratorio local, un fichero y un controlador síncrono pueden bastar; las colas se justifican cuando hay necesidad real de durabilidad, escalabilidad o desacoplamiento.

## 14.14. Gestión de errores parciales

Un workflow distribuido puede producir resultados útiles aunque falle una rama. La decisión no es simplemente «retry todo». Clasifica fallos: error transitorio de infraestructura, defecto del artefacto, rechazo de política, dependencia fallida, resultado inválido o cambio de requisito. Cada categoría tiene tratamiento distinto. Un rechazo de seguridad no se reintenta buscando herramientas alternativas.

| Fallo | Acción preferente |
|---|---|
| Cuota temporal / servicio no disponible | Retry técnico acotado |
| Test funcional rojo | Feedback de reparación |
| Esquema de resultado inválido | Rechazo y nuevo intento limitado |
| Permiso denegado | Bloqueo o aprobación autorizada |
| Dependencia no cumplida | Bloquear descendientes |
| Spec contradictoria | Escalado / nueva versión |
| Efecto externo incierto | Reconciliar antes de repetir |

Una ejecución parcialmente completada puede guardar artefactos válidos y continuar desde un checkpoint. Nunca presentes una entrega incompleta como terminada. Si el artefacto de una dependencia cambia, invalida la evidencia dependiente. Para operaciones con efectos, una compensación es una nueva acción explícita que intenta revertir consecuencias; no es una transacción global automática. Algunas acciones no pueden revertirse.

**Ejemplo.** T1 crea una migración en una rama, T2 completa el dominio y T3 falla por incompatibilidad. Conserva T1/T2, ejecuta integración y reparación de T3 dentro de presupuesto. Si un cambio altera el contrato, revalida T2. Si el fallo se debe a un permiso, el supervisor no debe saltárselo. El estado global termina `BLOCKED` con detalles hasta que se cumplan los criterios.

## 14.15. Checkpoints y aprobaciones humanas

Un checkpoint útil registra estado de control, artefactos, plan y versión de requisitos, presupuesto consumido y evidencias. No es solo un resumen del chat. Su validez depende de que los artefactos referenciados sigan existiendo y correspondan a la misma versión. Para reanudar, valida identidad, permisos, hash, versión y precondiciones. Un checkpoint antiguo no concede un permiso que ha sido revocado.

```mermaid
flowchart TD
A["Plan validado"] --> B["Checkpoint / plan hash"]
B --> C["AWAITING_APPROVAL"]
C --> D["Aprobación ligada a hash"]
D --> E["Revalidar estado y política"]
E -->|vigente| F["Ejecutar siguiente fase"]
E -->|obsoleto| C
```

El gate humano debe recibir una propuesta que pueda revisar: qué se hará, por qué, qué recursos se afectan, consecuencias, evidencia y alternativas. Registra actor, alcance, fecha y versión. No interpretes «adelante» fuera de contexto como permiso indefinido. Si cambia el plan, el gate correspondiente vuelve a evaluación. La aprobación de una PR se liga a su diff/commit según políticas del servidor.

Ejemplo: en una migración legacy, un responsable aprueba el contrato de interfaz destino; más adelante aprueba el diff final. No es necesario aprobar cada lectura, test o regeneración de un archivo temporal. Mide tiempos de espera y tasa de rechazos; optimiza la calidad del paquete de evidencias antes de eliminar gates. Conserva un camino para cancelar y escalar sin perder trabajo.

## 14.16. Coste y complejidad de sistemas multiagente

El coste total de una ejecución es la suma de inferencias, herramientas, infraestructura, coordinación, reintentos y retrabajo humano. El coste monetario de tokens depende de proveedor y tarifa; no compares solo el número de llamadas. El principal puede tener un contexto de 15 000 tokens que se repite en cinco subagentes, más resultados agregados. El paralelismo puede reducir tiempo de pared a costa de mayor consumo.

En un ejemplo ficticio, un agente único resuelve 60 de 100 tareas a 0,40 EUR por intento. Su coste medio de inferencia por tarea aceptada es 40/60 = 0,67 EUR. Una arquitectura multiagente resuelve 80 a 0,85 EUR por intento: 85/80 = 1,06 EUR. La segunda tiene más éxito pero es más cara; decidir depende del coste de los fallos y del valor de las tareas adicionales. Si cada tarea no resuelta requiere 5 EUR de trabajo humano, los costes esperados por 100 tareas serían 240 EUR y 185 EUR, respectivamente. Son cifras inventadas para enseñar el método; el modelo real debe incluir también infraestructura y severidad de errores.

| Métrica | Fórmula o definición |
|---|---|
| Éxito | tareas aceptadas / tareas intentadas |
| Coste por aceptación | coste total / tareas aceptadas |
| Tiempo de entrega | desde entrada hasta evidencia aceptada |
| Overhead de coordinación | tokens/tiempo del control y traspasos |
| Retrabajo | tiempo humano y reparaciones por aceptación |
| Duplicación | unidades de trabajo repetidas sin aportar valor |

La investigación de Google de enero de 2026, basada en 180 configuraciones, encontró que los beneficios dependían de la estructura de la tarea, y que coordinar puede perjudicar problemas secuenciales [R7]. El trabajo relacionado publicado en Nature Machine Intelligence examina la relación entre capacidad del modelo, eficiencia y errores [R8]. No extrapoles un tamaño óptimo de equipo a tus modelos ni repositorios. El experimento de compilador de Anthropic es un caso de investigación temprana, no una prueba de fiabilidad general [R9].

**Protocolo A/B.** Fija tareas, base de código, criterio de aceptación, herramientas y presupuesto máximo comparable. Repite ejecuciones con seeds/configuraciones registradas cuando sea posible; los servicios pueden seguir siendo no deterministas. Compara resultados por tarea, no solo promedio. Incluye fallos parciales y gastos de intentos fallidos. Decide antes qué mejora mínima justificaría la complejidad.

## 14.17. Cuándo no utilizar múltiples agentes

No uses varios agentes si un flujo determinista resuelve el objetivo, si una única ejecución con buenas herramientas ya es suficiente, si las tareas dependen estrictamente unas de otras, o si no existe un mecanismo de integración y verificación. Más agentes no equivalen a más independencia ni más fiabilidad. La capacidad de un buen modelo puede hacer innecesaria una división que antes ayudaba.

Señales de que sobran agentes: todos reciben el mismo prompt y contexto; la mayoría de las salidas son resúmenes para otros agentes; las tareas no tienen contratos; el supervisor reenvía mensajes en vez de resolver bloqueos; los workers modifican los mismos archivos; los tests no verifican integración; el coste crece sin ganancia medida. Si un agente dedicado solo ejecuta un comando conocido, probablemente debe ser una función.

Ejemplo: añadir `GET /salud` con un test. Un agente único con instrucciones, permisos, `check:fast` y CI es un baseline adecuado. Separar analista, arquitecto, coder, tester y supervisor para este cambio puede añadir cinco contextos sin valor. Para una migración extensa de módulos independientes, la especialización y el paralelismo sí pueden aportar ventajas, siempre que los contratos y gates estén definidos.

**Actualidad.** Los benchmarks recientes de coordinación intentan medir relaciones entre tareas, no solamente resolución individual: AsynCodeBench propone dependencias comprobables para ingeniería de software [R15]; WorkflowArena examina orquestaciones ejecutables en varios dominios [R17]. Son líneas de investigación, no criterios de compra por sí solos. En diciembre de 2026 no hay una regla universal que sustituya medir tu caso de uso.

## 14.18. Matriz de decisión para seleccionar patrones

Empieza por la mínima arquitectura que pueda satisfacer los requisitos. Usa la matriz para formular una hipótesis; no la conviertas en un algoritmo que selecciona sin evaluar.

| Necesidad observada | Patrón inicial | Qué medir para ampliarlo |
|---|---|---|
| Tarea pequeña y bien definida | Agente único + check | Éxito y coste |
| Pasos conocidos y dependientes | Sequential | Errores de transición |
| Intenciones separables | Router | Precisión y abstención |
| Subproblemas desconocidos | Orchestrator-workers | Calidad de descomposición |
| Trabajos independientes | Fan-out / fan-in | Latencia y conflictos |
| Criterio claro, errores reparables | Evaluator-optimizer | Mejora por ronda |
| Revisión de intención | Generator-critic | Hallazgos confirmados |
| Interacción cambia de experto | Handoff | Pérdida de contexto |
| Equipo grande y separable | Jerarquía | Overhead y coherencia |
| Hallazgos compartidos | Blackboard | Conflictos y trazabilidad |
| Tarea larga, muchas sesiones | Initializer-worker | Reanudación y progreso |
| Dependencias complejas | DAG / FSM | Transiciones y camino crítico |
| Procesos durables y eventos | Event-driven | Duplicados y recuperación |
| Acción de alto impacto | HITL | Evidencia y autorización |
| Requisitos variados | Híbrido | Ganancia frente a baseline |

```mermaid
flowchart TD
A["¿Código determinista basta?"] -->|sí| B["Workflow sin agente"]
A -->|no| C["Agente único + tools + checks"]
C --> D["¿La eval muestra limitación?"]
D -->|no| E["Mantener simple"]
D -->|sí| F["Identificar causa"]
F -->|contexto| G["Skill / subagente lector"]
F -->|tareas divisibles| H["DAG / workers"]
F -->|calidad| I["Crítico / evaluador"]
G --> J["Medir contra baseline"]
H --> J
I --> J
```

**Checklist de diseño antes de producción:** objetivo y criterios explícitos; propietario de transición; contratos de entrada/salida; estado versionado; modelo de amenazas; límites globales y locales; permisos y aislamiento; estrategia de errores y efectos externos; validación independiente; trazas con run/task/attempt; pruebas de concurrencia y regresión; responsable de aprobación. Si no puedes explicar quién tiene autoridad para terminar una tarea, todavía no has definido la arquitectura.

## Recetario de implementación: del diagrama al código

Los siguientes fragmentos son pseudocódigo Python orientado a interfaces. No son un SDK real ni un programa completo: funciones como `invoke`, `policy`, `store` y `scheduler` representan componentes que debes implementar. El objetivo es que puedas trasladar cada patrón a Java, TypeScript o un framework sin depender de una API cambiante. El laboratorio ejecutable posterior sí incluye el código completo y pruebas.

### Router con abstención y autorización

```python
route = classifier(issue)  # Structured output: category, evidence
if route.category not in ROUTES or not route.evidence:
    return blocked("route unknown")
workflow = ROUTES[route.category]
policy.require(user, "run", workflow.id)
return workflow.run(issue)
```

La categoría decide el destino; el permiso se verifica de forma independiente. Para una clasificación sensible, valida también los campos de negocio y requiere revisión cuando la ruta no sea inequívoca. El router no tiene que invocar agentes: `workflow.run` puede ser una función determinista.

### Coordinador con delegación y presupuesto

```python
proposal = planner.propose(objective, catalog, constraints)
plan = validate_dag(proposal, catalog, constraints)
for ready in scheduler.ready(plan):
    allocation = budget.reserve(ready.id, ready.max_cost)
    result = invoke(ready.worker, ready.envelope, allocation)
    scheduler.accept_result(ready.id, result)
return independent_gate(scheduler.artifacts())
```

El plan es una propuesta de datos, no código que se ejecuta directamente. El bucle real debe volver a calcular qué tareas están listas tras cada resultado, tratar dependencias fallidas y liberar reservas al terminar. No uses `scheduler.ready` como una lista estática si hay dependencias dinámicas. El ejemplo de laboratorio utiliza un orden topológico fijo para simplificar.

### Fan-out/fan-in con concurrencia limitada

```python
async def branch(job, semaphore):
    async with semaphore:
        allocation = await budget.reserve(job.id, job.limit)
        return await invoke_bounded(job, allocation)

sem = asyncio.Semaphore(2)
results = await asyncio.gather(
    *(branch(job, sem) for job in independent_jobs),
    return_exceptions=True
)
return aggregate_required_results(independent_jobs, results)
```

El semáforo controla simultaneidad, no gasto. `invoke_bounded` debe imponer plazo y propagar cancelación al runtime. `aggregate_required_results` no confunde excepciones con resultados válidos; comprueba identidad y estado de cada rama. Los jobs deben ser realmente independientes. Si comparten escritura, incorpora una política de recursos.

### Agent-as-tool frente a handoff

```python
# Delegación: A conserva el objetivo.
facts = invoke("researcher", subtask, readonly_scope)
answer = main_agent.synthesize(original_task, facts)

# Handoff: B pasa a ser agente activo.
transfer = active_agent.propose_handoff()
policy.require_transition(active_agent.id, transfer.target)
state = runtime.transfer(active_agent, transfer, state)
return runtime.continue_active(state)
```

La segunda operación no devuelve al agente anterior por defecto. El runtime debe guardar la transición, aplicar identidad propia al receptor y limitar saltos. En OpenAI Agents SDK, la guía [R2] documenta primitivas para especialidades como herramientas y handoffs; no copies estas funciones ficticias como si fuesen sus métodos oficiales.

### Evaluator-optimizer y criterio de finalización

```python
feedback = None
for attempt in range(1, max_attempts + 1):
    candidate = generator.create(spec, feedback)
    verdict = trusted_validator.check(candidate, spec)
    if verdict.status == "PASS":
        return candidate
    if verdict.status != "FAIL" or not verdict.repairable:
        break
    feedback = verdict.findings
return blocked("acceptance not achieved")
```

El generador no modifica el verificador. Los errores de infraestructura terminan bloqueados o pasan a una política técnica separada. Si el mismo fallo aparece repetidamente, el controlador puede interrumpir antes del máximo de rondas. La aprobación se refiere al candidato exacto.

### Blackboard y publicación segura de resultados

```python
claim = ledger.claim_ready(worker_id, lease_seconds=60)
if claim is None:
    return
result = invoke_worker(claim.task, claim.context)
ref = artifact_store.save_immutable(result)
ledger.complete_if_current(
    claim.task_id, claim.version, claim.lease_owner, ref
)
```

La última operación debe ser atómica y comprobar que el lease sigue vigente. Un resultado tardío puede guardarse para auditoría, pero no puede sobreescribir el estado de una tarea reasignada. La actualización a PASS requiere una comprobación independiente.

### Voting con verificador en lugar de mayoría textual

```python
candidates = generate_independent(task, count=3)
valid = [c for c in candidates if verifier.check(c).passed]
if not valid:
    return blocked("no valid candidate")
return min(valid, key=measured_resource_cost)
```

Cuando un verificador fiable existe, selecciona por evidencia y criterio secundario explícito. Para respuestas sin verificación formal, usa una agregación calibrada y admite empate o desacuerdo. No des por independientes candidatos obtenidos con el mismo contexto.

### HITL con aprobación de un artefacto exacto

```python
proposal_ref = store.save_immutable(proposal)
request = approvals.create(run_id, proposal_ref, scope)
checkpoint.save(run_id, state="AWAITING_APPROVAL", request=request)
# En otra ejecución, al recibir el evento de aprobación:
approvals.require_valid(request, proposal_ref, actor, scope)
policy.revalidate_current(run_id, proposal_ref)
return execute_authorized(proposal_ref)
```

Un evento con texto «approved» no es autorización. Comprueba identidad, vigencia, hash, versión y alcance. Si el candidato se modifica, la aprobación anterior no se traslada automáticamente. El trabajo puede suspenderse y reanudarse sin perder presupuesto ni evidencias.

# Laboratorio ejecutable: orquestador acotado

## Objetivo y alcance

El laboratorio reproduce una versión mínima de Planner-Executor-Validator con un grafo de dependencias, dos workers de lectura potencialmente paralelizables, un router sencillo, presupuesto global y reparaciones limitadas. No llama a modelos ni utiliza credenciales. Los workers simulados devuelven artefactos pequeños en memoria. El validador calcula su propia comprobación y nunca acepta la declaración de éxito del worker. La intención es practicar el controlador, no simular inteligencia real.

La arquitectura de producción cambiaría los workers simulados por adaptadores de runtime (CLI, SDK o servicio remoto), un store persistente de artefactos, sandbox, políticas de identidad y un validador confiable. Este ejemplo es síncrono y serializa tareas listas para facilitar reproducibilidad; muestra fan-out lógico, no concurrencia real. Los intentos se cuentan globalmente; no hay límite de tiempo de proceso ni aislamiento real, por lo que no se debe ejecutar código generado o no confiable con este ejemplo.

```mermaid
flowchart TD
A["Router fijo / plan"] --> B["Validar DAG"]
B --> C["Elegir tarea READY"]
C --> D["Worker simulado"]
D --> E["Validator separado"]
E -->|FAIL y quedan intentos| D
E -->|PASS| F["Guardar artefacto"]
F --> C
C -->|sin tareas pendientes| G["Resultado"]
E -->|agotado| H["Bloquear dependientes"]
```

## Código completo: orchestrator.py

Copia el siguiente bloque en un fichero `orchestrator.py`. Requiere Python 3.10+ y utiliza únicamente la biblioteca estándar. Los agentes simulados son funciones con entradas y salidas; en un sistema real, cada una sería un adaptador que invoca un runtime como el estudiado en el volumen 2. La función `run` conserva el control del proceso.

**Contrato del plan.** El presupuesto es un entero mayor o igual que cero. Los intentos por tarea son enteros positivos. Una misma dependencia solo puede aparecer una vez. Validamos antes del primer trabajador. En Python, [bool es una subclase de int](https://docs.python.org/3/library/functions.html#bool). Una cota 3,5 dejaría entrar una cuarta llamada al cumplirse 3 < 3,5. El controlador exige el tipo entero exacto y verifica las dependencias antes de convertirlas en conjuntos para [TopologicalSorter](https://docs.python.org/3/library/graphlib.html).

```python
from dataclasses import dataclass
from graphlib import TopologicalSorter, CycleError
from typing import Callable


@dataclass(frozen=True)
class Task:
    id: str
    role: str
    deps: tuple[str, ...] = ()
    max_attempts: int = 2


@dataclass(frozen=True)
class Result:
    status: str
    attempts: int
    artifact: int | None = None
    reason: str = ""


Worker = Callable[[Task, dict[str, int], int], int]
Validator = Callable[[Task, dict[str, int], int], bool]


def route(kind: str) -> str:
    return {"docs": "docs", "feature": "feature"}.get(
        kind, "unknown"
    )


def validate_plan(tasks: list[Task], roles: set[str]):
    by_id = {t.id: t for t in tasks}
    if len(by_id) != len(tasks) or not tasks:
        raise ValueError("duplicate or empty plan")
    for t in tasks:
        if t.role not in roles:
            raise ValueError("invalid role")
        if type(t.max_attempts) is not int or t.max_attempts < 1:
            raise ValueError("intentos")
        if len(set(t.deps)) != len(t.deps):
            raise ValueError("dependencia repetida")
        if not set(t.deps) <= by_id.keys():
            raise ValueError("unknown dependency")
    try:
        order = tuple(TopologicalSorter({
            t.id: set(t.deps) for t in tasks
        }).static_order())
    except CycleError as exc:
        raise ValueError("cyclic plan") from exc
    return by_id, order


def run(tasks: list[Task], workers: dict[str, Worker],
        validate: Validator, budget: int):
    if type(budget) is not int or budget < 0:
        raise ValueError("presupuesto")
    by_id, order = validate_plan(tasks, set(workers))
    results: dict[str, Result] = {}
    events: list[tuple[str, str, int]] = []
    spent = 0
    for task_id in order:
        task = by_id[task_id]
        if any(results[d].status != "PASS" for d in task.deps):
            results[task_id] = Result("BLOCKED", 0,
                                      reason="dependency")
            events.append((task_id, "BLOCKED", 0))
            continue
        inputs = {d: results[d].artifact for d in task.deps}
        # Only PASS dependencies with integer artifacts reach here.
        last_reason = "budget" if spent >= budget else ""
        attempts = 0
        while attempts < task.max_attempts and spent < budget:
            attempts += 1
            spent += 1
            events.append((task_id, "RUNNING", attempts))
            try:
                candidate = workers[task.role](
                    task, dict(inputs), attempts
                )
            except Exception as exc:
                last_reason = f"worker error: {type(exc).__name__}"
                events.append((task_id, "ERROR", attempts))
                continue
            try:
                # Reject bool (a subtype of int) and malformed data.
                valid = (type(candidate) is int and
                         validate(task, dict(inputs), candidate) is True)
            except Exception:
                last_reason = "validator error"
                events.append((task_id, "ERROR", attempts))
                break  # Fail closed on verifier infrastructure errors.
            if valid:
                results[task_id] = Result("PASS", attempts, candidate)
                events.append((task_id, "PASS", attempts))
                break
            last_reason = "invalid candidate"
            events.append((task_id, "FAIL", attempts))
        if task_id not in results:
            results[task_id] = Result("BLOCKED", attempts,
                                      reason=last_reason or "budget")
            events.append((task_id, "BLOCKED", attempts))
    return results, events, spent


def demo_plan():
    return [Task("A", "reader"), Task("B", "reader"),
            Task("C", "builder", ("A", "B"))]


def reader(task, inputs, attempt):
    return 40 if task.id == "A" else 60


def builder(task, inputs, attempt):
    # First attempt intentionally violates the acceptance criterion.
    return sum(inputs.values()) + (1 if attempt == 1 else 0)


def verifier(task, inputs, artifact):
    if task.role == "reader":
        return artifact == {"A": 40, "B": 60}[task.id]
    if task.role == "builder":
        return artifact == sum(inputs.values()) == 100
    return False


if __name__ == "__main__":
    results, events, spent = run(
        demo_plan(), {"reader": reader, "builder": builder},
        verifier, budget=4
    )
    print(*events, sep="\n")
    print("Final:", results["C"], "attempts:", spent)
```

**Lectura del código.** `route` representa una clasificación determinista y tiene abstención. `validate_plan` impide roles desconocidos, dependencias inexistentes y ciclos. `run` recorre una ordenación topológica; solo entrega al worker artefactos de dependencias aprobadas. El worker no puede cambiar el ledger porque no recibe su referencia. Cada intento consume presupuesto antes de ejecutarse. El validador comprueba el candidato de forma separada. Si falla el propio validador, bloquea sin seguir reparando a ciegas. El resultado final es un conjunto de estados por tarea, no una aprobación general de un modelo.

La ejecución esperada contiene cuatro intentos: A y B pasan; C falla la primera vez por devolver 101; C pasa en el segundo intento al devolver 100. Si el presupuesto se reduce a tres, C queda bloqueada. El orden entre A y B no es semánticamente importante: ambas son predecesoras obligatorias de C.

## Pruebas: test_orchestrator.py

Copia el segundo bloque en el mismo directorio. Ejecuta `python -m unittest -v test_orchestrator.py`. Los casos cubren no solo el camino feliz, sino la capacidad de rechazar planes incorrectos, bloquear dependientes y hacer cumplir el presupuesto.

```python
import unittest
from orchestrator import (
    Task, route, run, demo_plan, reader, builder, verifier
)


class OrchestratorTests(unittest.TestCase):
    def setUp(self):
        self.workers = {"reader": reader, "builder": builder}

    def test_router_abstains(self):
        self.assertEqual(route("feature"), "feature")
        self.assertEqual(route("ambiguous"), "unknown")

    def test_repairs(self):
        r, events, spent = run(demo_plan(), self.workers,
                               verifier, 4)
        self.assertEqual(r["C"].artifact, 100)
        self.assertEqual(r["C"].attempts, 2)
        self.assertEqual(spent, 4)
        self.assertIn(("C", "FAIL", 1), events)

    def test_budget(self):
        r, _, spent = run(demo_plan(), self.workers,
                          verifier, 3)
        self.assertEqual(r["C"].status, "BLOCKED")
        self.assertEqual(spent, 3)

    def test_rejects_bad_limits_before_any_work(self):
        from unittest.mock import Mock
        worker = Mock()
        workers = {"reader": worker, "builder": worker}
        for limit in [True, -1, 3.5]:
            with self.assertRaisesRegex(ValueError, "presupuesto"):
                run(demo_plan(), workers, verifier, limit)
        for limit in [False, 0, -1, 1.5]:
            plan = [Task("A", "reader", max_attempts=limit)]
            with self.assertRaisesRegex(ValueError, "intentos"):
                run(plan, workers, verifier, 4)
        plan = [Task("A", "reader"), Task("B", "builder", ("A", "A"))]
        with self.assertRaisesRegex(ValueError, "dependencia repetida"):
            run(plan, workers, verifier, 4)
        worker.assert_not_called()

    def test_zero_budget(self):
        r, _, spent = run(demo_plan(), self.workers, verifier, 0)
        self.assertEqual((spent, r["C"].status), (0, "BLOCKED"))

    def test_combined_contract(self):
        original, extended = [1, 2], [1, 2, 3]
        def first_two(xs):
            return xs[0] + xs[1]
        self.assertEqual(first_two(original), 3)
        self.assertNotEqual(first_two(extended), 6)
        self.assertEqual(sum(extended), 6)

    def test_cycle(self):
        with self.assertRaises(ValueError):
            run([Task("A", "reader", ("B",)),
                 Task("B", "reader", ("A",))],
                self.workers, verifier, 3)

    def test_unknown_dependency(self):
        with self.assertRaises(ValueError):
            run([Task("A", "reader", ("Z",))],
                self.workers, verifier, 3)

    def test_unknown_role(self):
        with self.assertRaises(ValueError):
            run([Task("A", "root")], self.workers, verifier, 3)

    def test_duplicate_id(self):
        with self.assertRaises(ValueError):
            run([Task("A", "reader"), Task("A", "reader")],
                self.workers, verifier, 3)

    def test_dependency_failure(self):
        workers = dict(self.workers)
        workers["reader"] = lambda *args: -1
        r, events, _ = run(demo_plan(), workers, verifier, 8)
        self.assertEqual(r["C"].status, "BLOCKED")
        self.assertEqual(r["C"].attempts, 0)
        self.assertFalse(any(e[0] == "C" and e[1] == "RUNNING"
                             for e in events))

    def test_validator_error(self):
        def broken(*args):
            raise RuntimeError("verifier unavailable")
        r, _, _ = run(demo_plan(), self.workers, broken, 8)
        self.assertEqual(r["A"].reason, "validator error")
        self.assertEqual(r["A"].attempts, 1)
        self.assertEqual(r["C"].status, "BLOCKED")

    def test_malformed_result(self):
        workers = dict(self.workers)
        workers["reader"] = lambda *args: True
        r, _, _ = run(demo_plan(), workers, verifier, 8)
        self.assertEqual(r["A"].status, "BLOCKED")


if __name__ == "__main__":
    unittest.main()
```

**Verificación de esta edición.** Se extrajeron y ejecutaron ambos bloques con Python. Las trece pruebas pasaron y el trabajador no recibió llamadas con las ocho entradas inválidas. La demostración consumió cuatro intentos y terminó con C en PASS. No se conectaron agentes ni servicios reales.

## Evolución del laboratorio

1. Sustituye `route` por una clasificación de salida estructurada y conserva `unknown`. Construye veinte ejemplos etiquetados y comprueba la matriz de confusión.
2. Implementa un planificador simulado que devuelve el DAG, luego prueba un plan que intenta crear un rol no permitido. El controlador debe rechazarlo antes de invocar workers.
3. Ejecuta nodos listos en un pool de dos workers. Reserva presupuesto bajo lock antes de despachar y entrega a cada uno su contexto aislado. Asegúrate de que C espera A y B y de que los resultados se consolidan de forma determinista. No compartas el diccionario mutable de resultados con workers concurrentes.
4. Persiste estado y eventos. Introduce una interrupción después de A, restaura el checkpoint y verifica que no se repite A innecesariamente. Añade versión del plan, hashes y validación de la restauración.
5. Añade un adaptador de agente real únicamente en un entorno autorizado y aislado; usa contratos de tarea, límites de tiempo y herramientas. En la primera prueba limita acceso a lectura. Captura coste real y registra modelo/versión.
6. Integra un validador independiente que compruebe un patch o test real. Conserva el harness de repositorio, no conviertas la salida JSON del worker en aprobación.

# Caso integrado: de una issue a una Pull Request

## Escenario

El laboratorio Cuentas claras sirve para practicar ambos harnesses [L1–L3]. Imagina una nueva issue: «Añadir un campo `nota` opcional a los gastos, conservando compatibilidad con los datos existentes». El producto es un pretexto para construir el proceso. No se presupone que el repo tenga actualmente esta funcionalidad; es una tarea didáctica.

**Criterios de aceptación propuestos para el ejemplo:** AC-1: un gasto sin nota conserva el comportamiento anterior; AC-2: una nota válida se guarda y devuelve; AC-3: la longitud máxima acordada se valida con un error de contrato; AC-4: se añade una migración nueva sin alterar las anteriores; AC-5: dominio no depende de infraestructura; AC-6: checks existentes y nuevos tests pasan sobre el commit de entrega. La longitud exacta se decide en la especificación, no se inventa durante la implementación.

## Diseño de flujo

**Figura 34a · Planificación e integración de T3**

```mermaid
flowchart TD
A["Issue y criterios"] --> B["Elegir flujo de datos"]
B --> C["Preparar y validar el plan"]
C --> D["T1 · Migración"]
C --> E["T2 · Dominio"]
D --> F["T3 · Integración de API"]
E --> F
```

**Figura 34b · Decidir sobre el candidato T3**

```mermaid
flowchart TD
F["T3 · Candidato"] --> G["Comprobación independiente"]
G -->|Fallo con margen| R["Corregir T3"]
R --> F
G -->|Fallo sin margen| X["Bloquear y escalar"]
G -->|PASS| H["Revisión de lectura"]
H --> I["PR con evidencia"]
I --> J["Decisión del servidor"]
```

**Ruta de error.** T3 espera a T1 y T2. Si el verificador rechaza T3, el controlador consulta el presupuesto. Con margen, el implementador entrega otra revisión y el verificador vuelve a empezar. Al agotar los intentos se registra el bloqueo sin enviar el candidato como válido. Solo una revisión verificada pasa al revisor.

El orquestador recibe la issue y conserva el identificador de ejecución. El router elige el flujo de feature de datos. El planner propone tareas y criterios; el motor valida el DAG, ámbitos y presupuesto. Si la especificación contiene una decisión sensible no resuelta, la tarea se pausa. Cada worker trabaja en un worktree sobre la base definida; los cambios se integran solo con su evidencia. El validador ejecuta el check completo sobre el commit integrado, no sobre un estado local distinto. El revisor examina la intención y emite hallazgos; no aprueba la PR. El servidor aplica checks obligatorios y protección de ramas.

## Paquete de entrada y salida por fase

| Fase | Entrada | Salida | Gate |
|---|---|---|---|
| Intake | Issue + identidad | Task envelope | Autorización y alcance |
| Discovery | Spec + código base | Referencias y dudas | Fuentes verificables |
| Plan | Criterios + hallazgos | DAG versionado | Dependencias, rutas, presupuesto |
| Implementación | Tarea + base SHA | Patch + reporte local | Permisos, contrato de salida |
| Integración | Parches y contratos | Commit integrado | Compatibilidad y alcance |
| Validación | Commit + checks | Evidencia PASS/FAIL | Harness de repo independiente |
| Revisión | Diff + spec + evidencia | Hallazgos | Política de severidad |
| Entrega | Artefacto aceptado | PR | Servidor y autoridad humana |

## Trayectoria de ejecución simulada

| Evento | Componente | Evidencia / decisión |
|---|---|---|
| PLAN_CREATED | Planner | Plan v1, T1 y T2 dependen del contrato |
| PLAN_VALIDATED | Orquestador | DAG acíclico y ámbitos compatibles |
| TASK_PASS | Validator T1 | Migración nueva y test |
| TASK_PASS | Validator T2 | Dominio y puertos correctos |
| CANDIDATE_READY | Executor T3 | Patch de integración |
| CHECK_FAIL | Harness repo | G-LAYERS: dependencia prohibida |
| REPAIR_REQUESTED | Orquestador | Intento 2, mismo criterio |
| CHECK_PASS | Harness repo | Check verde del nuevo SHA |
| REVIEW_DONE | Reviewer | Hallazgo de test de límite |
| CHECK_PASS | Harness repo | Nuevo SHA con test adicional |
| AWAITING_MERGE | Servidor | PR creada, aprobación pendiente |

Esta trayectoria es hipotética, no una ejecución real. En un flujo de producción, cada evento incluiría `run_id`, `task_id`, `attempt`, `plan_version`, fecha, identidad y referencias. Instrumenta la ejecución raíz, invocaciones de agentes, llamadas de modelo y herramientas; usa enlaces de trazas entre mensajes asíncronos. OpenTelemetry publica convenciones de GenAI que siguen evolucionando [R18]. Evita exportar contenido sensible de prompts o herramientas por defecto.

**Reparación controlada.** Si `G-LAYERS` falla, el motor entrega el informe al worker y permite una reparación dentro de presupuesto. Si el revisor detecta un test ausente, el motor genera una tarea de corrección autorizada, integra el cambio y repite checks sobre el nuevo SHA. No conserva el PASS anterior como autorización de un artefacto cambiado. Si no queda presupuesto, la PR no se considera lista para merge; se conserva un estado bloqueado y se informa a una persona.

## Comparar arquitecturas en Harness Lab

Diseña tres variantes que resuelvan la misma issue, con idéntico criterio final y misma base de código. A: un solo agente + check. B: planner, executor y validator. C: planner + dos workers concurrentes + integración + validator + reviewer. No compares C con A si C tiene tests mejores: en ese caso se estarían comparando dos harnesses distintos además de la topología.

| Variante | Éxitos / 10 | Coste total | Tiempo mediano | Retrabajo humano |
|---|---:|---:|---:|---:|
| A (ejemplo ficticio) | 7 | 4 EUR | 6 min | 35 min |
| B (ejemplo ficticio) | 9 | 7 EUR | 8 min | 12 min |
| C (ejemplo ficticio) | 9 | 12 EUR | 7 min | 15 min |

Con estos números inventados, C reduce un minuto frente a B pero no mejora la tasa de éxito y aumenta coste y retrabajo. No hay motivo claro para añadir sus workers sin otra necesidad. B puede merecer la pena frente a A si la reducción de fallos y esfuerzo humano compensa. Repite con tareas distintas (trivial, transversal, altamente paralelizable) y analiza por categoría. Los experimentos de coordinación de 2026 [R7, R8, R13, R15–R17] ilustran la necesidad de comparar topologías en condiciones controladas.

# Autoevaluación final

Intenta responder sin mirar el capítulo. Después compara con las soluciones. Si puedes dibujar el flujo y explicar quién conserva la autoridad, habrás comprendido mejor el patrón que si solo recuerdas su nombre.

## Preguntas

1. ¿Por qué una cadena de tres prompts no implica tres agentes autónomos?
2. ¿En qué se diferencian router y coordinador?
3. ¿Qué distingue agent-as-a-tool de handoff?
4. ¿Cuándo un workflow secuencial es preferible a un equipo multiagente?
5. ¿Por qué un fan-in no debe interpretar un timeout como PASS?
6. ¿Qué diferencia hay entre Reflection y Generator-Critic?
7. ¿Por qué no se puede asumir que tres modelos votantes son independientes?
8. ¿Qué diferencia existe entre supervisor y orquestador programático?
9. ¿Qué mecanismo evita que dos workers reclamen la misma tarea de un blackboard?
10. ¿Qué aporta Initializer-Worker a tareas largas?
11. ¿Cuándo elegir una skill en vez de un subagente?
12. ¿Qué hace un validator que no debe hacer un reviewer?
13. ¿Qué información mínima incluye una tarea delegada?
14. ¿Cómo detectas un ciclo en un DAG de tareas?
15. ¿Por qué dos worktrees no constituyen una frontera de seguridad?
16. ¿Qué ocurre si un worker crea una PR pero se pierde la respuesta de la API?
17. ¿Qué debe suceder si cambia un artefacto después de su aprobación?
18. ¿Cómo calcularías el coste por tarea aceptada?
19. ¿Cómo distinguir un error de transporte de un fallo de artefacto?
20. ¿Qué experimento harías antes de añadir un revisor IA a todas las tareas?
21. ¿Qué diferencias hay entre un estado compartido y el contexto del modelo?
22. ¿Qué significa que una arquitectura sea híbrida?
23. ¿Por qué una cola no garantiza por sí sola que un efecto externo ocurra una sola vez?
24. Diseña un flujo para corregir un bug simple y otro para migrar diez módulos independientes. Justifica por qué no usarías el mismo número de agentes en ambos.

## Soluciones razonadas

**1.** Una llamada al modelo puede ser una transformación aislada sin loop ni herramientas. El workflow puede dirigir todo el flujo. Cuenta unidades de ejecución y capacidades, no mensajes.

**2.** El router elige una ruta conocida y puede abstenerse. El coordinador puede descubrir varias subtareas, delegarlas y consolidar resultados. Si solo selecciona un destino, es un router aunque su archivo se llame coordinator.

**3.** Agent-as-a-tool retorna al invocador, que sigue siendo responsable del objetivo. Handoff cambia el agente activo. La recuperación, permisos y contexto deben reflejar esa diferencia.

**4.** Cuando el orden es conocido y cada paso necesita el anterior. Dividir en agentes puede repetir contexto y añadir comunicaciones sin ganar paralelismo o calidad.

**5.** No hay evidencia de aceptación. Un timeout es ausencia de resultado, no veredicto positivo. Los checks obligatorios requieren PASS explícito; registra bloqueo o reintento autorizado.

**6.** Reflection es autorrevisión, normalmente local. Generator-Critic separa quien produce de quien examina el candidato; puede no haber bucle. En ambos casos los tests objetivos conservan prioridad.

**7.** Pueden compartir entrenamiento, instrucciones, herramientas y sesgos. El cálculo de mayoría ideal depende de independencia; mide correlación de errores en datos propios.

**8.** El supervisor puede proponer qué hacer a continuación según progreso. El orquestador aplica transiciones, dependencias, permisos, presupuesto y estado. Pueden coexistir en un proceso, pero la propuesta no sustituye al control.

**9.** Una operación atómica de reclamación (CAS o transacción) con lease y versión. No basta que los dos lean un fichero y decidan escribir «en progreso».

**10.** Permite retomar trabajo desde artefactos y criterios persistidos. Reduce dependencia del historial conversacional; requiere validar checkpoint, versión y evidencia al reiniciar.

**11.** Cuando solo necesitas un procedimiento que el agente actual pueda seguir con sus herramientas y contexto. Usa subagente cuando necesites ejecución separada, contexto aislado, permisos específicos o paralelismo con beneficio medido.

**12.** El validator produce un veredicto conforme a checks y criterios operativos; el reviewer aporta hallazgos semánticos. Un reviewer IA no es una autoridad de merge ni puede certificar un test que no ejecutó.

**13.** Objetivo, identidad de run/tarea/intento, spec y base, ámbito, criterios, dependencias, presupuesto y formato de salida. Los permisos se calculan fuera del mensaje.

**14.** Una ordenación topológica procesa nodos sin predecesores restantes; si quedan nodos sin procesar hay un ciclo. Rechaza el plan antes de ejecutar. Un bucle de reparación se modela como FSM con límite.

**15.** Separan directorios e índices de trabajo, pero comparten repositorio y no restringen lo que un proceso puede leer o escribir. Hace falta sandbox, identidad y permisos.

**16.** Reconciliar buscando la PR o efecto por clave estable, antes de reintentar. No asumir que timeout significa que no hubo efecto.

**17.** Invalidar o revalidar la aprobación y evidencias según política. La autorización se liga a artefacto, versión y alcance, no a una conversación genérica.

**18.** Sumar costes de todas las ejecuciones, herramientas, infraestructura, reintentos y retrabajo según el alcance elegido; dividir por entregas aceptadas. Informar también tasa de éxito y severidad de fallos.

**19.** El transporte indica si pudo completarse una comunicación, no necesariamente la operación. Un fallo de artefacto viene de un verificador. Los primeros admiten retry técnico si es seguro; los segundos necesitan reparación o cambio de plan.

**20.** Banco de diffs con defectos conocidos y sin defectos, ejecuciones A/B con el mismo criterio de aceptación, medición de hallazgos confirmados, falsos positivos y coste incremental. Añadirlo solo donde aporte valor.

**21.** El ledger es estado de control autorizado; el contexto es la información que recibe el modelo para razonar. El conocimiento común puede ser un tercer almacén versionado. Un resumen de chat no puede sustituir una transición transaccional.

**22.** Combina decisiones probabilísticas con control programático u otros patrones. Por ejemplo, IA propone DAG, código valida y ejecuta, checks deterministas bloquean y crítico IA aporta señales.

**23.** Un mensaje puede redeliverarse, o el efecto puede producirse antes de que se pierda el ack. Deduplica, usa idempotencia y reconcilia efectos inciertos.

**24.** Bug simple: un agente con check independiente y revisión normal. Migración: discovery y contrato común, DAG de módulos, workers aislados por recurso, integración y checks, aprobaciones. Evalúa paralelismo real y coste antes de aumentar workers.

# Glosario técnico

| Término | Definición operativa |
|---|---|
| Agent-as-tool | Delegación cuyo resultado vuelve al agente invocador |
| Artifact | Entregable persistido y referenciable |
| Blackboard | Espacio compartido de datos y propuestas |
| CAS | Escritura condicional a una versión esperada |
| Checkpoint | Estado persistido que permite reanudación validada |
| Critical path | Secuencia de dependencias que limita duración ideal |
| DAG | Grafo dirigido sin ciclos |
| Dead-letter queue | Cola para mensajes que no pueden procesarse tras la política de intentos |
| Fan-in / fan-out | Reunión / distribución de ramas de trabajo |
| Gate | Condición de transición aplicada por una autoridad |
| Handoff | Transferencia del agente activo |
| HITL | Participación humana en una transición o decisión |
| Idempotencia | Repetir operación sin efectos adicionales no deseados |
| Lease | Reclamación temporal con propietario y vencimiento |
| Ledger | Registro de estado y progreso autorizado |
| LLM-as-a-judge | Evaluación por modelo bajo rúbrica |
| Outbox / inbox | Patrones de publicación confiable y deduplicación |
| Planner | Rol que descompone un objetivo en tareas |
| Router | Selector de destino entre opciones permitidas |
| Scheduler | Componente que decide qué tarea lista puede ejecutarse |
| Supervisor | Rol de seguimiento y propuesta de transiciones |
| Validator | Componente que verifica criterios de aceptación |
| Worker | Unidad de ejecución de una tarea |
| Worktree | Copia de trabajo Git asociada al mismo repositorio |

# Bibliografía y documentación

Las fuentes primarias se usan para nomenclatura, orientación de diseño y evidencia experimental. Las explicaciones, diagramas, contratos, ejemplos y matriz de decisión son síntesis didácticas propias. Consulta de fuentes: 12 de diciembre de 2026. La documentación sin fecha es viva; verifica versión antes de implementar. Los preprints se identifican como investigación no necesariamente revisada por pares.

| Ref. | Fuente | Tipo y fecha |
|---|---|---|
| R1 | [Building effective AI agents](https://www.anthropic.com/research/building-effective-agents) — Anthropic | Ingeniería, dic. 2024 |
| R2 | [Orchestration and handoffs](https://developers.openai.com/api/docs/guides/agents/orchestration) — OpenAI | Documentación viva |
| R3 | [AI Agent Orchestration Patterns](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns/) — Microsoft | Arquitectura, 2026 |
| R4 | [How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system) — Anthropic | Caso técnico, 2025 |
| R5 | [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) — Anthropic | Ingeniería, 2025 |
| R6 | [Harness design for long-running apps](https://www.anthropic.com/research/harness-design-long-running-apps) — Anthropic | Ingeniería, mar. 2026 |
| R7 | [Towards a science of scaling agent systems](https://www.research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/) — Google Research | Investigación, ene. 2026 |
| R8 | [Capable language models can outgrow the benefits of collaboration](https://www.nature.com/articles/s42256-026-01268-y) — Nature Machine Intelligence | Investigación, 2026 |
| R9 | [Building a C compiler with parallel Claudes](https://www.anthropic.com/research/building-c-compiler) — Anthropic | Prototipo de investigación, 2026 |
| R10 | [MCP Python SDK: First steps](https://py.sdk.modelcontextprotocol.io/get-started/first-steps/) | Documentación viva |
| R11 | [A2A Protocol specification](https://a2a-protocol.org/v1.0.1/specification/) | Versión 1.0.1 |
| R12 | [git-worktree](https://git-scm.com/docs/git-worktree) | Documentación oficial Git |
| R13 | [MAS-Orchestra](https://proceedings.mlr.press/v306/ke26c.html) — ICML | Investigación, jul. 2026 |
| R14 | [Scaling Multi-Agent Intelligence with Substrate-Centric Coordination](https://arxiv.org/abs/2610.16120) | Preprint, oct. 2026 |
| R15 | [AsynCodeBench](https://arxiv.org/abs/2609.32662) | Preprint, sep. 2026 |
| R16 | [Code as Orchestration](https://arxiv.org/abs/2612.03504) | Preprint, 2 dic. 2026 |
| R17 | [WorkflowArena](https://arxiv.org/abs/2611.12856) | Preprint, 9 nov. 2026 |
| R18 | [Building an Agent Harness for OTel Instrumentation with GenAI Semantic Conventions and Weaver](https://opentelemetry.io/blog/2026/agent-harness-genai-instrumentation/) | Ingeniería, 2026 |

## Material de partida del proyecto

- [L1] Roadmap · Construir un harness de agente, 1 de diciembre de 2026.
- [L2] Roadmap · Construir un harness de repositorio, 1 de diciembre de 2026.
- [L3] Roadmap · Proyecto práctico con los dos harness, 1 de diciembre de 2026.

**Siguiente volumen:** Repository Harness. El agente puede organizarse de muchas maneras, pero la integración requiere una capa independiente que compruebe reglas, pruebas, guardas y autorizaciones. Ese será el objetivo del volumen 4.
