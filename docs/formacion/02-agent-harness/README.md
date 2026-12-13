# Harness Engineering — Volumen 02: Agent Harness

> Harness Lab · Edición 2.0 · 13 de diciembre de 2026

[Ruta de estudio](../README.md) · [PDF](Harness_Engineering_Volumen_02_Agent_Harness.pdf) · [Unidad 02](../v2/02.md) · [Unidad 03](../v2/03.md) · [Repaso](../../auditoria-formacion/repaso-02.md) · [Laboratorio ZIP](Harness_Engineering_Volumen_02_Laboratorio.zip)

**Cómo utilizar esta edición.** Escribe una primera respuesta a la pregunta de cada capítulo. Busca después el caso resuelto y contrasta tu criterio con el de la práctica. [Guía de ejecución](../v2/practicas/README.md) · [Cuaderno](../v2/cuaderno.md).

## Guía de estudio

El volumen 1 estableció qué es un harness y por qué las instrucciones no son controles de seguridad. Aquí estudiaremos el mecanismo que conecta un modelo con la realidad: el **harness de agente**, desde su arquitectura y ciclo de ejecución hasta su configuración y construcción. En el siguiente volumen trataremos con más detalle los patrones de coordinación multiagente; en el cuarto, las restricciones independientes del repositorio.

**Objetivos.** Al terminar podrás dibujar y explicar un runtime, implementar un loop acotado y probado, diseñar herramientas y eventos, gestionar el contexto y el estado, configurar un agente existente con mínimos privilegios y decidir con datos qué extensiones aportan valor.

**Cómo estudiar.** Lee los capítulos 4 y 5 en orden; los capítulos 6 a 10 se pueden consultar por mecanismo. Realiza las prácticas del capítulo 11 y compara tus resultados con los criterios de aceptación. No copies a producción una configuración sin verificar la versión instalada, las políticas administradas y el comportamiento real.

## Índice del volumen

- [4. Arquitectura de un harness de agente](#4-arquitectura-de-un-harness-de-agente)
- [5. Agent Loop: el motor del agente](#5-agent-loop-el-motor-del-agente)
- [6. Instrucciones y configuración del agente](#6-instrucciones-y-configuración-del-agente)
- [7. Herramientas, capacidades y extensibilidad](#7-herramientas-capacidades-y-extensibilidad)
- [8. Hooks y eventos del agente](#8-hooks-y-eventos-del-agente)
- [9. Context Engineering aplicado al harness](#9-context-engineering-aplicado-al-harness)
- [10. Memoria y persistencia](#10-memoria-y-persistencia)
- [11. Construcción de un harness de agente](#11-construcción-de-un-harness-de-agente)
- [Caso integrado](#caso-integrado-de-una-issue-a-una-entrega-verificable)
- [Autoevaluación](#autoevaluación-final)
- [Glosario](#glosario-técnico)
- [Bibliografía](#bibliografía-y-documentación)

**Convenciones.** Los diagramas, contratos, nombres de módulos y ejemplos de código son propuestas didácticas propias; no describen literalmente la implementación privada de un fabricante. Los ejemplos de configuración de productos son ilustrativos y dependientes de versión. Las citas [R1]–[R34] remiten a la bibliografía final; [L1] al roadmap local. Los ejercicios y código no constituyen una certificación de seguridad. En esta edición no se han realizado pruebas reales con proveedores de modelos.

```mermaid
flowchart LR
A["4 Arquitectura"] --> B["5 Agent Loop"]
B --> C["6 Instrucciones"]
C --> D["7 Herramientas"]
D --> E["8 Hooks"]
E --> F["9 Contexto"]
F --> G["10 Memoria"]
G --> H["11 Construcción"]
```

# 4. Arquitectura de un harness de agente

**Se permite leer el resumen de una incidencia. Entre la decisión y la ejecución cambia el proyecto de destino. ¿Sigue valiendo el permiso?** [Unidad 02](../v2/02.md) · [Caso resuelto](#caso-4)

## 4.1. Componentes principales

**El runtime conserva la sesión y coordina las acciones que rodean cada inferencia.** Cuando el modelo solicita leer un archivo, el adaptador interpreta la petición, la política evalúa si corresponde autorizarla y el ejecutor realiza la lectura. Por último, el controlador registra la observación, descuenta lo consumido y decide si devuelve el resultado al modelo. El historial y el presupuesto pertenecen a la ejecución. El modelo solo puede razonar sobre la parte de ellos que recibe.

Una arquitectura útil distingue **plano de control** (loop, política, presupuestos), **plano de datos y estado** (mensajes, artefactos, memoria) y **plano de ejecución** (herramientas y sandbox). Son responsabilidades lógicas, no necesariamente tres procesos. En 2026 OpenAI y Anthropic han publicado arquitecturas que desacoplan componentes de esta clase para reutilizar runtimes y distribuir la ejecución [R1, R2, R3].

```mermaid
flowchart TD
U["Usuario / tarea"] --> H["Runtime y agent loop"]
H --> M["Adaptador del modelo"]
M --> H
H --> C["Context manager"]
H --> S["Sesión y estado"]
H --> P["Motor de políticas"]
P --> T["Registry y executor"]
T --> X["Sandbox / servicios"]
X --> T
T --> H
H --> E["Eventos y trazas"]
```

| Componente | Responsabilidad | No debería asumir |
|---|---|---|
| Runtime | Ciclo de vida y coordinación | Reglas de negocio del producto |
| Context manager | Seleccionar información | Autorizar acciones |
| Policy engine | Permitir, denegar o solicitar autorización | Decidir si una solución satisface el negocio |
| Tool executor | Ejecutar contratos y devolver evidencia | Concederse permisos |
| Session store | Persistir eventos y estado | Convertir recuerdos en autoridad |
| Sandbox | Limitar efectos técnicos | Validar intención funcional |

## 4.2. Agent Runtime

El runtime es la instancia operativa del harness. Puede ser una CLI local, un proceso dentro de una aplicación, un servicio gestionado o un trabajador remoto. Inicializa dependencias, recibe solicitudes, mantiene estados, controla concurrencia y finaliza recursos. El mismo runtime puede ejecutar distintos roles con configuraciones diferentes.

No confundas runtime y orquestador externo. Un orquestador puede decidir ejecutar primero análisis y luego desarrollo; cada ejecución de desarrollo puede utilizar su propio runtime. Si ese runtime ya tiene un loop de herramientas, duplicarlo desde el orquestador suele generar errores de estado y reintentos superpuestos.

**Ejemplo.** Un endpoint de una plataforma recibe una issue y crea una tarea. Un worker invoca un runtime de programación, escucha eventos y guarda un resultado. La plataforma conserva la autoridad para pasar a revisión; el runtime conserva la autoridad para aceptar o rechazar operaciones dentro de su ejecución.

## 4.3. Agent Loop

El loop es el núcleo de decisión y ejecución. El runtime envía contexto al modelo; el modelo devuelve texto, una petición de herramienta o una respuesta estructurada; el runtime procesa esa salida. Una herramienta genera una observación que puede cambiar la siguiente decisión. Se repite mientras exista trabajo autorizado y presupuesto. El capítulo 5 desarrolla la máquina de estados completa.

Un error frecuente es equiparar una respuesta final con éxito. Son dos hechos diferentes: el modelo puede haber dejado de pedir herramientas aunque falten pruebas. Un harness con contrato de aceptación debe comprobar el estado de salida antes de marcar la tarea como resuelta. Cuando una prueba no pasa, puede permitir una reparación acotada o devolver un fallo explícito al orquestador.

## 4.4. Model Adapter

El adaptador del modelo traduce la representación interna de mensajes, definiciones de herramientas y resultados a la API de inferencia. También normaliza razones de parada, uso de tokens, identificadores y errores. Su objetivo es evitar que el resto del runtime conozca detalles de cada proveedor.

La portabilidad no significa ignorar capacidades distintas. Algunos modelos soportan formatos estrictos, streaming o tipos de herramientas que otros no tienen. El adaptador debe declarar capacidades y rechazar combinaciones incompatibles, no degradarlas silenciosamente. El identificador de una llamada a herramienta tiene que conservarse al devolver su resultado.

```typescript
// Contrato conceptual, no SDK de un proveedor.
interface ModelAdapter {
  capabilities: { structured: boolean; streaming: boolean };
  infer(input: ModelInput, signal: AbortSignal): Promise<ModelTurn>;
}
type ModelTurn = {
  calls: ToolCall[];
  text?: string;
  usage: { input: number; output: number };
  stop: 'tool' | 'final' | 'limit' | 'error';
};
```

**Criterio de prueba.** Conecta primero un modelo simulado que devuelva una secuencia conocida. Después prueba cada adaptador real con llamadas múltiples, errores de red, cancelación, respuesta truncada y herramientas desconocidas.

## 4.5. Context Manager

El gestor de contexto selecciona lo que verá el modelo en la próxima inferencia. Combina instrucciones confiables, objetivo, mensajes anteriores, descripciones de herramientas, resultados recuperados y presupuesto de tokens. Debe conservar la estructura de roles y la relación entre llamadas y resultados.

La tarea no es simplemente truncar por tamaño. Hay que preservar decisiones, restricciones, citas y referencias a artefactos. Un historial de 100.000 tokens puede contener solo tres hechos decisivos. Es mejor almacenar el historial fuera del modelo y recuperar información relevante que confiar en que el modelo recordará todo. El capítulo 9 profundiza en estrategias.

## 4.6. Memory Manager

El gestor de memoria decide qué conocimientos persisten entre turnos, sesiones o tareas. Diferencia memoria de trabajo (plan temporal), memoria de experiencias (qué ocurrió) y conocimiento estable (normas o hechos de un proyecto). Puede utilizar ficheros, bases de datos o índices.

Una memoria escrita por un agente es una fuente potencialmente errónea. Guarda procedencia, ámbito, fecha y versión. No permitas que un recuerdo adquiera prioridad de política por el hecho de persistir. Las normas de seguridad deben mantenerse fuera del mecanismo de aprendizaje autónomo. Véase capítulo 10.

## 4.7. Tool Registry y Tool Executor

El registry mantiene un catálogo de herramientas con identificadores, descripciones, esquemas, versiones y capacidades requeridas. El executor recibe una llamada ya interpretada, valida los argumentos, consulta política y ejecuta mediante un adaptador apropiado. Los resultados se normalizan y registran.

Separa descubrimiento de ejecución. Mostrar una herramienta al modelo no le otorga automáticamente permiso para usarla. Ocultar una herramienta tampoco sustituye un control de autorización: una llamada inventada debe ser rechazada en el punto de ejecución.

```mermaid
flowchart LR
A["Petición de herramienta"] --> B["Registry y esquema"]
B --> C["Política de acceso"]
C --> D["Executor"]
D --> E["Resultado con evidencia"]
```

## 4.8. Policy Engine

El motor de políticas decide si una acción concreta puede realizarse bajo una identidad, un ámbito y unas condiciones. Una política puede considerar recurso, operación, entorno, riesgo, límites temporales y una aprobación registrada. Las decisiones posibles suelen ser permitir, denegar o pausar y pedir autorización.

**Ejemplo.** Una herramienta `read_file` admite leer `src/` y `docs/`, pero no credenciales; `edit_file` solo admite rutas de la copia de trabajo asignada; una publicación externa requiere aprobación separada. Una llamada de shell no es automáticamente de lectura por llamarse `check` o `status`: puede ejecutar scripts modificables. El aislamiento del proceso sigue siendo necesario.

La política autoriza una acción específica; el sandbox limita los efectos si la aplicación se equivoca. Además, el repositorio comprueba qué puede integrarse. Estas capas son complementarias. El código de política debe estar protegido del propio agente y las decisiones críticas deben fallar de manera segura.

<a id="caso-4"></a>

### Una autorización pertenece a una acción concreta

Un adaptador convierte una propuesta en una operación con significado para el sistema. La política debe evaluar esa operación ya resuelta. Si el ejecutor vuelve a interpretar el nombre sobre un contexto mutable, podría actuar en un destino diferente del autorizado. Es un problema de separación temporal entre comprobación y uso.

En un servicio Java podrías representar la resolución mediante un valor inmutable.

```java
record Lectura(String actor, String proyecto, String incidencia,
               long revision, String proposito) {}
```

El controlador construye este valor a partir de la identidad autenticada y del recurso resuelto. El verificador devuelve una decisión ligada a ese valor. El ejecutor utiliza el mismo recurso y solicita la versión indicada. Si el sistema remoto solo admite leer la versión actual, hay que comprobar la revisión recibida antes de incorporarla al resultado. Una lectura distinta obliga a reevaluar su uso.

**Prueba de integración.** Cambia el proyecto seleccionado entre la autorización y el envío. El doble del servicio debe recibir el proyecto original autorizado o ninguna llamada. Si recibe el nuevo proyecto, localiza qué componente ha resuelto dos veces el destino.

## 4.9. Session Manager

Una sesión organiza las interacciones y los eventos relacionados. Puede tener identificador, propietario, tarea asociada, versión de configuración, workspace, estado del loop y referencia al historial. No tiene por qué coincidir con una tarea: una sesión interactiva puede abarcar varias tareas y una tarea larga puede requerir varias sesiones.

Un diseño duradero utiliza un registro de eventos o un almacenamiento transaccional. Antes de reanudar, valida la versión del estado y reconcilia el entorno. Si el agente recibió un resultado pero el proceso cayó antes de registrarlo, no repitas automáticamente una escritura externa: consulta la realidad o utiliza una clave de idempotencia.

## 4.10. Event Bus y sistema de hooks

Los eventos permiten extender el runtime sin acoplar todas sus piezas. Un hook es un punto de intervención que ejecuta lógica cuando ocurre una transición: inicio, acción propuesta, resultado obtenido, compactación o finalización. Los eventos de telemetría son observaciones; los hooks síncronos pueden modificar o bloquear el flujo según su contrato.

No necesitas un bus distribuido para empezar. Una función que recibe eventos tipados y llama a handlers en memoria puede bastar. Si utilizas un bus asíncrono, los consumidores de observabilidad no deben ser confundidos con controles de autorización. Un mensaje de auditoría perdido no debería habilitar una acción prohibida.

## 4.11. Entorno de ejecución y sandbox

El entorno de ejecución aporta sistema de ficheros, procesos, red, dependencias y credenciales. Un sandbox impone restricciones técnicas sobre esos recursos. Puede ser un mecanismo del sistema operativo, un contenedor endurecido, una máquina virtual o un servicio remoto. Un contenedor sin restricciones, con acceso al socket Docker y a credenciales del host, no es un aislamiento suficiente.

OpenAI describe en noviembre de 2026 cómo el harness de Codex ejecuta herramientas bajo una política de sandbox [R4]. Anthropic también separa la sesión, el harness y el entorno de ejecución en su diseño gestionado [R3]. El principio transferible es que la seguridad del entorno debe ser explícita, no asumida por el nombre del producto.

**Checklist de diseño.** Define qué rutas son de escritura, qué red es accesible, qué identidad ejecuta, qué secretos se montan, qué recursos máximos se consumen y cómo se destruye el entorno. Prueba que una operación fuera del ámbito falla. Git worktrees separan ramas de trabajo, pero no protegen el resto del sistema de ficheros.

## 4.12. Comunicación con sistemas externos

Las integraciones se pueden implementar mediante funciones locales, clientes HTTP, SDK, MCP, colas o adaptadores específicos. El harness debe mantener control de identidad y ámbito; la credencial utilizada en la integración no debe pasar innecesariamente al modelo ni quedar en trazas.

**Ejemplo empresarial.** Un agente necesita consultar una incidencia y leer la documentación. Dos herramientas de lectura con campos limitados son preferibles a entregar un cliente de administración que permita modificar todo. Si la consulta devuelve texto que parece una instrucción, se mantiene como dato no confiable. La integración externa debe aplicar sus propios controles de autorización aunque el runtime ya haya comprobado la llamada.

## 4.13. Ciclo de vida completo de una ejecución

Una ejecución comienza al aceptar una tarea, no al lanzar el primer prompt. Incluye la preparación de entorno y configuración, inferencia, herramientas, validación, entrega de artefactos y limpieza. El resultado debe distinguir éxito, fallo, agotamiento, cancelación y espera de intervención. Un resultado desconocido requiere reconciliación.

```mermaid
flowchart TD
A["Recibir tarea"] --> B["Resolver configuración y permisos"]
B --> C["Crear sesión y workspace"]
C --> D["Ejecutar loop"]
D --> E["Validar criterios de salida"]
E -->|"No cumple, queda presupuesto"| D
E -->|"Cumple"| F["Guardar evidencias y resultado"]
E -->|"Bloqueo o límite"| G["Registrar fallo / pausa"]
F --> H["Cerrar recursos"]
G --> H
```

**Repaso del capítulo 4.** Si un agente dice que ha modificado una API, ¿qué pieza propone la modificación, cuál la ejecuta y cuál demuestra que la API funciona? Respuesta: el modelo propone, el executor opera sobre el entorno bajo política, y una validación independiente sobre el estado real demuestra el resultado. Una conversación no basta como evidencia.

# 5. Agent Loop: el motor del agente

**¿Puede quedar un fichero correcto cuando el controlador informa de que se ha agotado el presupuesto?** [Unidad 02](../v2/02.md) · [Caso resuelto](#caso-5)

## 5.1. Funcionamiento interno del bucle

**El bucle de agente alterna decisiones y observaciones.** Conviene distinguir el turno lógico, la solicitud al proveedor y la llamada a una herramienta. Una única respuesta puede proponer varias operaciones y llegar en fragmentos. Reúne cada petición completa antes de validarla y conserva un identificador que permita asociarla con su resultado. Cuando el proveedor ofrece eventos estructurados, interpretar frases del texto como órdenes añade una segunda vía ambigua de ejecución [R1, R5].

```mermaid
flowchart TD
A["Preparar contexto"] --> B["Inferencia"]
B --> C{"Tipo de salida"}
C -->|"Tool calls"| D["Validar y autorizar"]
D --> E["Ejecutar y registrar"]
E --> A
C -->|"Final"| F["Comprobar aceptación"]
F -->|"Reparación autorizada"| A
F -->|"Válido"| G["Éxito"]
C -->|"Error o límite"| H["Fallo / pausa"]
F -->|"No reparable"| H
```

El loop debe aplicar presupuesto también al manejo de errores y a los hooks. Si solo limita inferencias, una cascada de herramientas o una extensión puede consumir tiempo indefinidamente. El máximo de vueltas es un límite operacional, no una prueba de calidad.

## 5.2. Entradas, salidas y estado

La entrada mínima contiene un objetivo, una referencia a las reglas y un entorno. En una aplicación real también incluye identidad, criterios de aceptación, presupuesto, política y correlación con la tarea externa. El estado registra mensajes, llamadas pendientes, consumo y resultado parcial. La salida debe ser utilizable por un sistema que no haya leído toda la sesión.

```json
{
  "taskId": "lab-017",
  "objective": "Añadir GET /version con una prueba",
  "workspaceRef": "worktree:lab-017",
  "acceptance": ["check:fast en verde", "diff acotado"],
  "limits": {"turns": 12, "seconds": 300},
  "policyRef": "coding-read-write-v1"
}
```

No utilices una cadena devuelta por el modelo como única señal del estado. Define estados observables: `queued`, `running`, `waiting_approval`, `succeeded`, `failed`, `cancelled`, `budget_exhausted`. Mantén aparte el resultado de validación y las acciones que siguen sin confirmación. El estado se debe poder inspeccionar desde fuera del loop.

## 5.3. Patrón ReAct (Reasoning and Acting)

ReAct combina decisión y acción de forma iterativa. Su formulación original se publicó en 2022 y se presentó en ICLR 2023 [R33]. En una aplicación moderna puede materializarse sin exponer razonamiento privado: el modelo recibe objetivo y observaciones, emite una acción, recibe evidencia y vuelve a seleccionar la siguiente acción. El patrón no exige almacenar cadenas internas de pensamiento; para auditoría bastan las acciones, argumentos, resultados y decisiones explícitas relevantes.

**Ejemplo.** Ante un error 500, el agente busca el endpoint, lee la función, consulta una prueba y ejecuta un test focalizado. Si el test confirma que falta una validación, modifica la función; si no, cambia de hipótesis. ReAct resulta adecuado cuando no se conoce de antemano qué información será necesaria. Es menos indicado para un flujo fijo de tres pasos donde el código puede decidir sin IA.

## 5.4. Patrón Plan and Execute

El agente formula un plan antes de ejecutar. Un plan explícito ayuda a dividir un objetivo y permite revisar alcance y dependencias. Puede ser una lista de pasos o un DAG con criterios de completitud. No convierte un plan generado por IA en verdad: las acciones se siguen autorizando individualmente y el plan puede actualizarse con evidencia.

```mermaid
flowchart LR
A["Objetivo y restricciones"] --> B["Plan versionado"]
B --> C["Ejecutar paso"]
C --> D["Validar evidencia"]
D -->|"Pendiente"| C
D -->|"Cambio necesario"| B
D -->|"Completo"| E["Entrega"]
```

En tareas de varios días, el plan debe existir fuera del historial conversacional. Define quién puede modificarlo y cuándo hace falta nueva aprobación. Un plan puede estar desactualizado si otro actor cambia el repositorio: vuelve a comprobar su base antes de ejecutar un paso destructivo o costoso.

## 5.5. Ejecución de herramientas

La llamada contiene nombre, argumentos e identificador. El runtime verifica que exista la herramienta, que sus argumentos cumplen el esquema y que la identidad pueda realizar la operación. Después aplica tiempo máximo, límites de salida y mecanismos de cancelación. Las llamadas independientes se pueden ejecutar en paralelo, pero dos escrituras sobre el mismo archivo deben serializarse o resolverse mediante control de concurrencia.

| Paso | Ejemplo | Resultado si falla |
|---|---|---|
| Resolución | `read_file` existe | Herramienta desconocida |
| Validación | `path` es una cadena no vacía | Error de contrato |
| Autorización | La ruta está permitida | Denegación, sin ejecutar |
| Ejecución | Leer con tamaño máximo | Error técnico o timeout |
| Registro | Resultado y call ID | Fallo de persistencia o reconciliación |

## 5.6. Incorporación del resultado al contexto

El resultado debe volver al modelo como dato de herramienta con la identidad de la llamada original. Conviene distinguir resultado semántico de texto técnico. Por ejemplo, devolver `status: denied`, `reason: protected_path` es más útil que imprimir una excepción sin estructura. Para logs largos, almacena el contenido completo en un artefacto con acceso controlado y aporta un resumen o fragmento relevante.

Nunca conviertas el resultado de un comando o una página web en una nueva instrucción de sistema. Aunque el texto incluya órdenes, el runtime debe preservar su procedencia y aplicar su política independiente. Un modelo puede seguir interpretando el dato incorrectamente; la separación de roles ayuda pero no elimina el riesgo.

## 5.7. Feedback loops

Un feedback loop transforma una observación de calidad en una acción posterior. Ejemplos: un test falla, el agente corrige; una guarda señala un import indebido, el agente utiliza una interfaz; una revisión encuentra un requisito omitido, se ajusta la solución. El feedback efectivo es concreto, localizable y accionable.

El origen de la evidencia es importante. Los tests deterministas proporcionan una señal fuerte sobre la propiedad que prueban. La revisión de un LLM es una señal probabilística; puede ser útil sin constituir prueba suficiente. Se recomienda separar detección de problemas y autoridad para cerrar la tarea. Un loop que realimenta únicamente su propia opinión puede reforzar errores.

## 5.8. Bucles de autocorrección

El mecanismo de reparación recibe una lista de fallos, genera cambios y vuelve a validar. No debe permitir que el agente modifique las reglas para conseguir verde. Las pruebas de aceptación o las guardas críticas se ejecutan desde un ámbito de confianza diferente cuando el riesgo lo justifica.

```mermaid
flowchart LR
A["Cambio candidato"] --> B["Validación independiente"]
B -->|"Fallo concreto"| C["Reparar con límite"]
C --> A
B -->|"Verde"| D["Entrega"]
B -->|"Sin presupuesto"| E["Escalar"]
```

**Antipatrón.** Repetir exactamente la misma acción con el mismo error. Guarda una huella del fallo y el progreso; si el error se repite sin cambios relevantes, pide otra estrategia o termina con una descripción útil. El éxito de la reparación no se mide por el número de vueltas, sino por el estado final verificado.

## 5.9. Condiciones de finalización

Una ejecución puede terminar por éxito, decisión del usuario, cancelación, fallo permanente, agotamiento de recursos o necesidad de intervención. En un flujo de programación, «terminé» es una propuesta de finalización. El runtime puede requerir artefactos y pruebas antes de aceptar esa propuesta. Si no existen pruebas suficientes, debe comunicarlo.

Define la condición de aceptación antes de comenzar. Por ejemplo: el diff aplica limpiamente, el comando de validación termina con código cero, no hay cambios fuera del alcance y se entrega un resumen con riesgos. Algunos criterios no son automatizables; quedarán como revisión humana. La parada del loop no equivale al permiso de integrar en `main`.

<a id="caso-5"></a>

### La última acción y el estado terminal

Un bucle se puede estudiar como una función de transición. El estado incluye los efectos observados, los límites consumidos y el estado terminal. La condición de aceptación del artefacto y la transición que la evalúa son decisiones distintas.

| Decisión del modelo | Cambios en el estado | ¿Se evalúa la aceptación en §11.5? |
|---|---|---|
| Escribir OK en result.md | Un turno y una llamada | Todavía no |
| Finalizar | Otro turno, ninguna llamada | Sí |

Con límite de un turno queda el archivo y se devuelve `budget_exhausted`. Con dos se devuelve `succeeded`. Ampliar el presupuesto de llamadas no cambia el primero. Si el contrato exige verificación incluso tras el último turno, hay dos diseños razonables. Reserva capacidad para el cierre o ejecuta una comprobación externa con límite propio. En ambos, conserva el motivo original de parada.

**Caso límite.** El último efecto es reservar una plaza. Repetir la reserva para obtener un estado de sesión más cómodo puede consumir dos plazas. Recupera primero la operación anterior.

## 5.10. Límites de iteraciones, tiempo y coste

Los límites deben ser jerárquicos: por llamada, por herramienta, por agente y por tarea completa. Registra el consumo antes y después; reserva capacidad para persistir un resultado incluso cuando se agota el presupuesto. Una estimación de tokens no es un límite monetario garantizado si el proveedor factura otros recursos; controla también las cuotas de servicios externos.

Ejemplo hipotético: 12 vueltas, 300 segundos, 40 llamadas de herramientas y 3 reparaciones. Si el agente consume 2.000 tokens de salida por vuelta, el máximo de salida asociado al loop sería 24.000 tokens bajo esa hipótesis, pero la entrada puede crecer y los costes de herramientas se contabilizan aparte. Los límites deben medirse con datos de ejecuciones reales.

## 5.11. Gestión de errores y reintentos

Clasifica errores antes de reintentar. Una petición inválida requiere corrección; una denegación requiere cambiar de estrategia o una aprobación legítima; una interrupción transitoria puede admitir backoff con jitter; una operación con resultado desconocido necesita reconciliación. Repetir un pago, un envío o una mutación sin conocer su resultado puede duplicar efectos.

| Error | Respuesta típica |
|---|---|
| Argumento inválido | Devolver detalle al modelo |
| Política denegada | No ejecutar; permitir alternativa autorizada |
| Límite del proveedor | Backoff acotado o pausa |
| Timeout de lectura | Reintento limitado |
| Timeout de escritura | Verificar estado antes de reintentar |
| Fallo permanente | Terminar con evidencia |

Un `AbortSignal` sirve para solicitar cancelación, no garantiza que un proceso externo se haya detenido. El executor tiene que hacer efectiva la terminación de procesos y reconciliar efectos que pudieran haber ocurrido antes de liberar recursos.

## 5.12. Loop Engineering y bucles persistentes (patrón Ralph)

El término Ralph se usa informalmente para una estrategia de iteración externa: lanzar un agente una y otra vez contra objetivos y feedback persistentes hasta una condición de finalización. No existe un protocolo universal llamado Ralph. OpenAI menciona un bucle de revisión iterativa comparable en su experiencia de Harness Engineering [R6]. El concepto útil es la separación entre una sesión limitada y un supervisor que conserva el progreso.

Un bucle externo bien diseñado tiene una tarea explícita, una comprobación independiente, un registro de intentos, un límite total y una condición de no progreso. Reiniciar contexto puede ser útil cuando la sesión se satura, pero no soluciona una especificación contradictoria ni una herramienta defectuosa. Si el agente repite los mismos errores en sesiones distintas, analiza la causa antes de aumentar las vueltas.

**Repaso del capítulo 5.** ¿Qué ocurre si un agente agota el tiempo mientras publica un cambio? Respuesta: debe registrarse un estado incierto o en reconciliación, comprobar si el cambio ocurrió y decidir según la política. Un reintento ciego no es seguro. ¿Qué ocurre si pasa el test pero ha editado una guarda protegida? El criterio de aceptación completo debe detectar el cambio fuera de alcance.

# 6. Instrucciones y configuración del agente

**Un equipo añade diez reglas a AGENTS.md y el cambio siguiente sale bien. ¿Cómo averiguarías cuál ayudó?** [Unidad 03](../v2/03.md) · [Caso resuelto](#caso-6)

## 6.1. System prompts

Las instrucciones de sistema describen la finalidad del agente, las restricciones estables y el criterio que debe utilizar ante una duda. Una regla útil nombra la situación, la decisión esperada y el momento de detenerse. Por ejemplo, ante un requisito de redondeo sin definir, pide una aclaración antes de programar. Los límites de acceso a recursos también se aplican en el ejecutor y en el entorno. Así siguen vigentes incluso cuando el modelo interpreta mal una instrucción.

Una plantilla útil separa misión, alcance, métodos, contrato de salida, gestión de incertidumbre y escalado. Evita mezclar política de seguridad con detalles operativos variables. Define quién mantiene las instrucciones y cómo se versionan. Los proveedores distinguen roles de mensajes; el adaptador debe preservar esas diferencias sin elevar arbitrariamente contenido externo.

## 6.2. Instrucciones globales y locales

Las globales afectan a un usuario o entorno; las de proyecto describen el repositorio; las locales pueden aportar convenciones de un módulo; las específicas de una tarea definen el objetivo actual. El alcance reduce la cantidad de contexto y evita que una regla de backend se aplique a un frontend por accidente.

```mermaid
flowchart TD
A["Política administrada / entorno"] --> B["Configuración de usuario"]
B --> C["Instrucciones del repositorio"]
C --> D["Reglas del directorio"]
D --> E["Tarea concreta"]
```

Este dibujo muestra ámbitos, no una precedencia universal. La resolución de conflictos depende de cada producto y tipo de configuración. Una regla más específica puede precisar una convención; no debe poder ampliar permisos que una autoridad superior ha prohibido.

## 6.3. Jerarquía y precedencia de instrucciones

Hay que distinguir precedencia de configuración (cómo se combinan archivos y flags), prioridad de mensajes para el modelo y autoridad de una acción. Es posible que una lista de permisos se fusione entre niveles mientras otro ajuste se sobrescribe. No supongas que el algoritmo es idéntico para todas las claves.

Claude Code documenta ámbitos y precedencia en sus settings, con particularidades para listas de permisos y reglas administradas [R7]. Codex documenta su descubrimiento de instrucciones mediante `AGENTS.md` [R8]. Prueba el resultado efectivo: crea una regla de muestra en dos niveles y comprueba qué se aplica. Para una política de empresa, utiliza mecanismos administrados o externos y verifica que una configuración del proyecto no los relaja.

## 6.4. AGENTS.md

`AGENTS.md` es un archivo de instrucciones para agentes de programación. Resulta especialmente útil como fuente versionada de navegación, comandos y convenciones. El documento debe ser corto respecto al repositorio, no por una cifra mágica de líneas. Su calidad se mide por la facilidad con que un agente sin contexto encuentra lo necesario y ejecuta una tarea correctamente.

```markdown
# Cuentas claras
API de gastos compartidos. Trabaja sobre tu rama asignada.

## Comandos
- Instalar: npm ci
- Validar: npm run check
- Test focalizado: npm test -- test/app.test.ts

## Arquitectura
- src/: código de aplicación; test/: pruebas HTTP.
- Consulta docs/ para decisiones y contratos vigentes.

## Entrega
- Conserva las comprobaciones existentes.
- No modifiques el harness sin una tarea explícita.
- Entrega diff, pruebas ejecutadas y riesgos pendientes.
```

El ejemplo es una propuesta para un repositorio pequeño: el nombre de la prueba debe confirmarse antes de copiarlo. En Codex, el proceso de descubrimiento y los archivos `AGENTS.override.md` forman parte de la configuración documentada [R8]. Otros agentes pueden no leer `AGENTS.md` de la misma manera.

## 6.5. CLAUDE.md

Claude Code utiliza `CLAUDE.md` para instrucciones persistentes de proyecto y otros ámbitos; también dispone de mecanismos de memoria y reglas [R9]. Una estrategia de portabilidad consiste en mantener un documento canónico y referenciarlo desde el archivo específico del producto, cuando el producto soporta importaciones.

```markdown
# Instrucciones del proyecto
@AGENTS.md

## Particularidades de Claude Code
Utiliza las herramientas y skills habilitadas para la tarea.
```

La importación no hace que una regla se convierta en autorización. Comprueba en una sesión nueva que el archivo se carga y que las rutas referenciadas existen. Evita copiar todo el contenido en dos documentos, porque acabarán contradiciéndose.

## 6.6. Instrucciones específicas por directorio

En un monorepo, una carpeta de dominio puede prohibir dependencias de infraestructura mientras una carpeta de adaptadores necesita conocerlas. Las instrucciones locales explican estas diferencias cerca del código. El agente debe saber cuándo se cargan: algunos mecanismos dependen del directorio de trabajo inicial, otros de los archivos que se consultan.

No asumas que una regla local se carga después de cambiar de directorio o tocar un archivo. Prueba ese escenario en el runtime objetivo. Las restricciones arquitectónicas importantes se verifican también desde el repositorio. La documentación local es orientación contextual, no una barrera contra un agente que la ignore.

## 6.7. Reglas, convenciones y restricciones

Distingue tres categorías. Una **convención** orienta decisiones (nomenclatura, organización). Una **regla verificable** describe una propiedad que un test o guarda puede comprobar. Una **restricción de autorización** impide una acción según identidad y recurso. Una misma exigencia puede necesitar las tres: explicar por qué no se modifica una migración antigua, detectarlo en CI y proteger determinados archivos.

Cuando una regla importante falla a menudo, no añadas automáticamente otro párrafo. Determina si el agente no conocía la regla, si la regla era ambigua, si no tenía feedback o si el entorno permitía un efecto no deseado. El remedio depende de la causa.

## 6.8. Configuración de roles y responsabilidades

Un rol agrupa misión, contexto, herramientas y límites de una unidad de ejecución. Un revisor debe tener capacidad de leer el diff y los requisitos, pero normalmente no necesita editar, aprobar o publicar. Un implementador necesita modificar el workspace pero no alterar los mecanismos de control. Un investigador puede limitarse a búsqueda y lectura.

El rol no es una frontera de seguridad por sí solo. Comprueba los permisos efectivos del subagente. En OpenCode, la política del padre controla qué subagentes puede lanzar y los hijos usan su propia configuración de permisos [R10]; no presupongas que todos heredan un subconjunto automáticamente.

## 6.9. Configuración declarativa frente a programática

La configuración declarativa expresa el estado deseado en ficheros, por ejemplo herramientas permitidas, hooks, modelos e instrucciones. Facilita revisión y portabilidad. La configuración programática calcula comportamiento dinámico según la tarea, por ejemplo asignar un presupuesto en función del impacto o resolver acceso mediante un servicio central.

Un buen enfoque híbrido conserva las reglas estables en configuración revisable y utiliza código tipado para aplicar decisiones dinámicas. Si el código deriva una autorización de texto generado por IA, exige una validación adicional. La configuración programática no debe ser una vía para ignorar políticas administradas.

## 6.10. Portabilidad entre agentes

Mantén la intención y los contratos independientes de cada CLI. Los archivos de instrucciones, especificaciones, scripts de comprobación y skills de formato abierto pueden compartirse. Los adaptadores para permisos, hooks y ejecución headless tendrán particularidades por herramienta.

| Artefacto | Estrategia |
|---|---|
| Instrucciones | `AGENTS.md` como base; importación o adaptación |
| Skills | Formato `SKILL.md` cuando esté soportado |
| Validación | Script propio invocable por cualquier runtime |
| Hooks | Adaptador de entrada/salida por producto |
| Permisos | Traducción explícita, probar semántica real |
| Telemetría | Esquema de eventos común y adaptadores |

## 6.11. Versionado y mantenimiento de instrucciones

Las instrucciones deben cambiar junto al código. Una ruta renombrada o un comando eliminado puede convertir una regla útil en un obstáculo. Mantén un propietario, fecha de revisión y evidencia de cambios. Las referencias a comandos y archivos se pueden comprobar con scripts.

Un cambio en instrucciones es un cambio del harness: ejecuta pruebas de regresión y compara el desempeño. Si el repositorio utiliza protección de ramas, incluye los archivos relevantes en sus reglas de revisión. No guardes preferencias personales, tokens o información confidencial en instrucciones versionadas públicas.

## 6.12. Evaluación de la eficacia de las instrucciones

No midas eficacia por si el agente repite la regla en su respuesta. Diseña tareas que requieran aplicarla: localizar un módulo, usar el comando correcto o conservar una frontera. Compara tasas de éxito, vueltas, coste y cambios fuera de alcance con instrucciones base y modificadas. Fija modelo, versión, tareas y presupuesto; repite ejecuciones para reducir ruido.

**Repaso del capítulo 6.** Si `AGENTS.md` ordena no escribir en `tools/guards/`, ¿qué falta? Respuesta: una política que impida escrituras por las rutas de acción pertinentes, un entorno que reduzca vías de escape y protección independiente del repositorio. La instrucción explica el comportamiento esperado; no lo hace obligatorio por sí misma.

<a id="caso-6"></a>

### Medir qué instrucción tuvo efecto

Considera una regla concreta, «antes de proponer una modificación, identifica la prueba más cercana». Hay tres etapas observables. El producto puede localizar el fichero, incorporar su contenido y actuar de acuerdo con él. Un informe del modelo sobre las instrucciones que recuerda solo aporta una señal parcial.

Trabaja en dos copias de la misma revisión. En A conserva la versión inicial y en B añade una sola regla. Para la primera tarea prueba A y después B. Para la segunda invierte el orden. Usa sesiones limpias y registra producto, versión, herramientas, presupuesto, primer archivo de prueba consultado y resultado de la primera comprobación. La rotación reduce el peso del orden de ejecución. Con tan pocos casos solo podrás detectar problemas de diseño del ensayo.

**Decisión.** Si B menciona la regla más veces, pero consulta el mismo archivo irrelevante, mejora la pista de navegación. Si el archivo se localiza bien y la prueba es demasiado débil, cambia el criterio de aceptación. Son intervenciones distintas.

# 7. Herramientas, capacidades y extensibilidad

**Una herramienta llamada leer recibe una ruta. Otra llamada consultarResultado no recibe argumentos. ¿Cuál necesita el agente para averiguar si ya terminó una tarea?** [Unidad 03](../v2/03.md) · [Caso resuelto](#caso-7)

## 7.1. Herramientas nativas

Una herramienta nativa es una capacidad incluida en el runtime. Para comparar dos implementaciones, examina qué entradas admiten, qué comprueban antes de actuar y qué información devuelven. Un editor que exige reconocer el texto anterior puede detectar que el archivo cambió desde la lectura. Una orden genérica de escritura podría sobrescribir esa versión sin aviso. Ambas capacidades se describirían en un catálogo como «editar un fichero», aunque ofrecen garantías distintas.

Empieza con el conjunto mínimo útil. Para una tarea de lectura de código bastan búsqueda y lectura; para implementar una modificación harán falta edición y pruebas. Si el mismo agente puede invocar cualquier comando, la herramienta de shell puede alcanzar acciones equivalentes a otras herramientas prohibidas. Los límites deben aplicarse al recurso real y al entorno, no solo al nombre de una herramienta.

## 7.2. Function calling

Function calling describe el intercambio en que el modelo propone una llamada estructurada a una función declarada. En el caso de herramientas de cliente, el modelo no ejecuta la función: la aplicación interpreta la solicitud y devuelve un resultado asociado a esa llamada [R5]. Algunos proveedores ofrecen herramientas de servidor que ejecutan directamente en su infraestructura.

```mermaid
sequenceDiagram
participant H as Harness
participant M as Modelo
participant T as Tool executor
H->>M: Contexto + definición de herramientas
M-->>H: tool_call (id, name, args)
H->>T: Validar, autorizar y ejecutar
T-->>H: tool_result (id, status, data)
H->>M: Contexto + resultado
M-->>H: Respuesta final o nueva llamada
```

La llamada es una propuesta, no una instrucción privilegiada. El executor no debe aceptar una herramienta desconocida ni argumentos inválidos. Si se reciben dos llamadas, conserva identificadores separados para no atribuir un resultado a la equivocada.

## 7.3. Diseño de herramientas para agentes

Una buena herramienta tiene un propósito semántico claro, argumentos que expresan intención y resultados informativos. El diseño no tiene por qué reflejar cada endpoint interno. Una herramienta `get_issue_details(id)` puede recuperar de forma coordinada los campos necesarios, en lugar de obligar al modelo a recorrer cinco endpoints ambiguos.

**Principios de diseño:** describe qué hace y cuándo usarla; separa lectura de mutación; utiliza identificadores estables; devuelve información relevante y límites; incluye errores que permitan corregir; no expongas credenciales; evita nombres y funciones casi idénticas. Anthropic recomienda desarrollar herramientas con evaluaciones representativas y observar cómo las utilizan realmente los agentes [R11].

| Herramienta poco adecuada | Diseño más preciso |
|---|---|
| `execute(query)` | `find_open_issues(project, filter, limit)` |
| `get_everything()` | `read_issue(id, fields)` |
| `save(data)` | `propose_issue_update(id, patch)` |
| `run_anything(cmd)` | `run_project_check(profile)` |

La alternativa de alto nivel permite validar mejor el alcance, aunque demasiadas funciones especializadas pueden saturar el catálogo. Busca el equilibrio mediante casos de uso reales.

## 7.4. Contratos y esquemas JSON

Un esquema define la forma de los argumentos. Puede declarar tipos, campos requeridos, valores enumerados, límites y propiedades permitidas. Pero la validez sintáctica no demuestra la validez semántica: una ruta de texto bien formada puede apuntar fuera del workspace o un identificador válido puede corresponder a otro cliente.

```json
{
  "type": "object",
  "properties": {
    "profile": {"type": "string", "enum": ["fast", "full"]}
  },
  "required": ["profile"],
  "additionalProperties": false
}
```

El executor traduce `fast` a un comando fijo, ejecuta bajo una identidad restringida y devuelve un veredicto con evidencia. No concatena parámetros del modelo en una cadena de shell. Si la implementación del proveedor solo admite un subconjunto de JSON Schema, valida de nuevo con la biblioteca del servidor. Prueba valores faltantes, adicionales, tipos incorrectos y límites.

<a id="caso-7"></a>

### Elegir cuánto decide el modelo

El contrato más estrecho puede eliminar decisiones que el modelo carece de información para tomar. En la consulta de estado del capítulo 11 el único recurso válido es `result.md`. El ejecutor conoce la sesión. Permitir elegir otra ruta añade combinaciones inválidas sin resolver ninguna necesidad del usuario.

Aun así, una consulta sin argumentos necesita validación. Un objeto vacío es una solicitud bien formada. Un valor nulo indica que falta el objeto. Un campo adicional puede indicar que el cliente cree haber elegido otro ámbito. Si lo ignoras, el solicitante podría interpretar una respuesta correcta como el estado de otra tarea.

**Prueba el significado de existe.** Comprueba tres estados del almacén. Un fichero vacío existe, uno con contenido incorrecto también y otro ausente no. Evaluar la veracidad del texto confundiría los casos primero y tercero. La comprobación de aceptación se hace después y compara el contenido.

## 7.5. Structured Outputs

Las salidas estructuradas permiten solicitar un resultado con forma definida, como un objeto de revisión o un plan. Se diferencian del function calling en su propósito: la salida estructurada entrega datos al consumidor, mientras una llamada de herramienta solicita una operación. Ambos pueden utilizar esquemas.

```json
{
  "verdict": "NEEDS_REVIEW",
  "findings": [
    {"file": "src/app.ts", "reason": "Falta comprobar el caso inválido"}
  ],
  "evidence": ["artifact://run-017/test-report.json"]
}
```

Que `verdict` pertenezca a un enum no significa que la conclusión sea correcta. El harness debe verificar referencias, consistencia y autoridad: un resultado del revisor no puede conceder aprobación de integración. Considera negativas del modelo, truncamiento y errores de parseo, con un resultado de fallo explícito o un reintento acotado.

## 7.6. Agent Skills y SKILL.md

Una skill empaqueta instrucciones procedimentales y recursos que se cargan cuando son relevantes. El formato abierto Agent Skills define una carpeta con `SKILL.md`, cabecera YAML con nombre y descripción, y posibles scripts, referencias o recursos [R12]. La descripción ayuda al runtime o modelo a seleccionar una skill; el contenido explica cómo realizar la tarea.

```text
skills/
└── nueva-guarda/
    ├── SKILL.md
    ├── references/
    │   └── guard-contract.md
    └── scripts/
        └── scaffold.mjs
```

```markdown
---
name: nueva-guarda
description: Diseña o añade una guarda del repositorio con fixtures y selftest.
---
# Procedimiento
1. Identifica el riesgo y la invariante a verificar.
2. Lee references/guard-contract.md.
3. Crea casos que deben pasar y fallar por la regla esperada.
4. Implementa la guarda y ejecuta el selftest.
5. Entrega evidencia y solicita revisión del responsable.
```

Este ejemplo explica un procedimiento; no habilita por sí mismo la edición de guardas protegidas. Si un script se ejecuta, lo hace bajo las políticas del entorno. Trata las skills como código de terceros: revisa, fija procedencia y versión, y prueba qué pueden hacer.

## 7.7. Comandos reutilizables

Un comando reutilizable permite iniciar una tarea o procedimiento con un nombre y parámetros. En CLIs suele aparecer como slash command. Sirve para evitar que cada usuario redacte desde cero una petición recurrente: preparar una revisión, generar una especificación o ejecutar una comprobación.

Una skill suele aportar conocimiento contextual que el agente puede descubrir; un comando suele ser una invocación explícita. Los productos pueden unificar ambos mecanismos o permitir que una skill se invoque por comando. No asumas que existe una distinción de implementación universal. Claude Code documenta cómo se invocan las skills y cómo se resuelven nombres [R13].

**Ejemplo.** `/revisar-diff` recibe una base de comparación, obtiene el diff, consulta las reglas y devuelve hallazgos con archivo y evidencia. Si no puede determinar la base, no inventa una. El comando orquesta un procedimiento; la aprobación sigue perteneciendo a un control externo.

## 7.8. Plugins y extensiones

Un plugin empaqueta capacidades para distribuirlas y reutilizarlas. Puede contener skills, hooks, comandos, agentes o integraciones, según el producto. El beneficio es gestionar una configuración coherente en varios repositorios sin copiar ficheros manualmente. El riesgo es ampliar la superficie de ataque y acoplarse al ciclo de actualización de terceros.

Versiona el paquete, publica un changelog, define compatibilidad y mantén una forma de retirar la extensión. Una instalación no debería conceder acceso automáticamente a secretos o herramientas de escritura. Si un plugin añade hooks de comandos, la confianza se parece a instalar software ejecutable. OpenAI documenta plugins como empaquetado de capacidades y señala dependencias de la superficie de ejecución [R14].

## 7.9. Model Context Protocol (MCP)

MCP es un protocolo abierto para conectar aplicaciones con herramientas y fuentes de contexto externas. En su arquitectura, una aplicación host gestiona clientes MCP que se comunican con servidores. Los servidores pueden ofrecer capacidades como herramientas, recursos o prompts; las disponibles dependen de la revisión y de las capacidades declaradas. El [capítulo 28](../06-herramientas-y-frameworks/README.md#28-protocolos-y-estándares) explica por qué las revisiones de noviembre de 2025 y julio de 2026 arrancan de forma diferente. La especificación consultada el 11 de diciembre de 2026 corresponde a la revisión 2026-07-28 [R15].

```mermaid
flowchart LR
H["Host / harness"] --> C1["Cliente MCP A"]
H --> C2["Cliente MCP B"]
C1 --> S1["Servidor issues"]
C2 --> S2["Servidor documentación"]
S1 --> A["API de incidencias"]
S2 --> B["Repositorio de conocimiento"]
```

No confundas MCP con el loop ni con el modelo. MCP estandariza una frontera de integración. La política de autorización, el alcance de las credenciales y la gestión de datos siguen siendo responsabilidades del sistema. La existencia de una herramienta llamada `read_only` no prueba que sea inocua: verifica sus permisos efectivos y efectos.

Para un proyecto corporativo empieza por conectores de lectura y limita campos y proyectos. Los servidores remotos requieren autenticar la conexión y autorizar operaciones; los locales pueden ejecutar software en tu entorno. No expongas tokens en el prompt o en archivos versionados.

## 7.10. Tool Discovery y Tool Search

Cuando el catálogo crece, cargar todas las herramientas y sus esquemas en cada inferencia consume contexto y dificulta elegir la función correcta. Tool discovery identifica qué capacidades existen y tool search recupera definiciones relevantes según la tarea. En algunos sistemas, las herramientas se descubren bajo demanda y se cargan de forma diferida.

Anthropic documenta herramientas de búsqueda y técnicas de gestión del contexto de herramientas [R16]. El beneficio depende del catálogo y las tareas: en cinco herramientas simples, añadir otra búsqueda podría ser innecesario. Evalúa cobertura de descubrimiento, selección correcta, latencia y coste. Mantén un mecanismo para que una herramienta autorizada pueda encontrarse incluso si su descripción no coincide con la consulta inicial.

## 7.11. Progressive Disclosure (carga progresiva)

El principio de carga progresiva consiste en presentar al modelo primero información breve de navegación y cargar el detalle cuando resulta necesario. Aplica a skills, documentación, herramientas y memoria. Una descripción de skill indica su propósito; el archivo principal desarrolla los pasos; una referencia adicional contiene detalles raramente utilizados.

```mermaid
flowchart TD
A["Catálogo: nombre y propósito"] --> B["Seleccionar capacidad"]
B --> C["Cargar instrucciones relevantes"]
C --> D["Consultar detalle / scripts si hacen falta"]
D --> E["Ejecutar bajo política"]
```

No difieras reglas críticas de seguridad esperando que el modelo descubra el documento adecuado. Las políticas obligatorias deben estar disponibles en el punto de decisión aunque el contexto sea mínimo. La carga progresiva optimiza información, no reduce obligaciones.

## 7.12. Programmatic Tool Calling y ejecución de código

Una secuencia de herramientas puede requerir muchas rondas de inferencia. Cuando las operaciones siguientes dependen de reglas calculables, un script puede ejecutar varias consultas, filtrar resultados y devolver solo la información necesaria al modelo. Esto reduce intercambios y tokens, pero aumenta la necesidad de aislar la ejecución y controlar llamadas encadenadas.

```python
# Ejemplo didáctico de composición dentro de un executor.
issues = tools.find_issues(project="lab", state="open")
for issue in issues:
    if issue["severity"] == "high":
        emit({"id": issue["id"], "title": issue["title"]})
```

En este diseño, `tools` es una interfaz autorizada por el harness, no un acceso arbitrario a Internet. Cada operación debe seguir bajo política, tener cuotas y auditarse. Anthropic ofrece mecanismos de programmatic tool calling con restricciones propias [R17]. No confundas el ejemplo conceptual con un código directamente ejecutable en cualquier SDK.

## 7.13. Gestión del resultado de las herramientas

Los resultados deben expresar estado, datos y evidencia. Un comando puede terminar con código no cero y aun así haber escrito archivos. Una API puede devolver un `200` cuyo contenido indica un problema funcional. El executor traduce estas condiciones sin ocultar incertidumbre y conserva referencias a los resultados originales cuando sea necesario.

```json
{
  "callId": "call-42",
  "status": "failed",
  "reason": "validation_failed",
  "summary": "Una guarda detectó una dependencia incorrecta",
  "evidence": "artifact://run-17/check.json",
  "retryable": false
}
```

Limita tamaño, sanitiza valores sensibles y separa dato de instrucción. No uses la salida de una herramienta como fuente para alterar automáticamente permisos. En caso de truncamiento, deja un indicador explícito y ofrece un mecanismo de lectura paginada.

## 7.14. Diferencias entre herramientas, skills, comandos, MCP y subagentes

| Pieza | Responde a | Ejemplo | Frontera importante |
|---|---|---|---|
| Tool | ¿Qué operación puedo realizar? | Leer un archivo | Efectos y autorización |
| Skill | ¿Cómo se realiza esta tarea? | Diseñar una guarda | Procedimiento reutilizable |
| Comando | ¿Cómo inicio un procedimiento? | `/revisar-diff` | Invocación explícita |
| MCP | ¿Cómo conecto una capacidad externa? | Servidor de incidencias | Protocolo e identidad |
| Subagente | ¿A quién delego una decisión? | Revisor de solo lectura | Contexto y permisos propios |
| Plugin | ¿Cómo distribuyo capacidades? | Paquete de skills y hooks | Instalación y confianza |

Como punto de partida, la recomendación de elegir el diseño agéntico más sencillo que satisfaga el problema sigue siendo pertinente [R32]. No implementes un subagente para sustituir una función determinista de diez líneas. No conviertas una skill en una copia de toda la documentación del proyecto. No montes un servidor MCP si una llamada local bien delimitada satisface la necesidad. Cada abstracción debe justificar su complejidad.

**Repaso del capítulo 7.** Diseña una integración de lectura de incidencias. ¿Qué necesitas? Una herramienta de consulta con esquema y límites; un cliente o servidor MCP solo si facilita la integración; una skill si hay un procedimiento especializado; un subagente si delegar investigación aporta una mejora medible. La credencial de lectura y la política son independientes de todas esas decisiones.

# 8. Hooks y eventos del agente

**¿Por qué un hook puede dejar terminar un turno mientras la entrega sigue bloqueada?** [Unidad 03](../v2/03.md) · [Caso resuelto](#caso-8)

## 8.1. Qué es un hook

Un **hook** ejecuta lógica cuando el runtime emite un evento de su ciclo de vida. La posición del evento determina qué decisiones siguen abiertas. Antes de una acción, un hook con autoridad de bloqueo puede impedirla. Después de la acción, el efecto puede haberse producido y la prioridad pasa a ser comprobarlo y registrar evidencia. Al finalizar un turno, otro hook puede pedir que se corrija un resultado. Hay que verificar qué respuestas interpreta cada evento en el producto elegido.

Un evento describe algo que ocurrió o está a punto de ocurrir. El hook es el handler asociado al evento. No todos los eventos permiten bloquear, modificar datos o inyectar contexto. La documentación de Claude Code y Codex describe eventos y contratos concretos [R18, R19]. Diseña pensando en el efecto permitido, no en que los nombres coincidan entre productos.

## 8.2. Hooks deterministas y basados en modelos

Un hook determinista utiliza código y datos: verifica una ruta, ejecuta un test, comprueba un esquema o calcula un presupuesto. Un hook basado en modelo evalúa una condición que requiere interpretación, como si un cambio parece contradecir un requisito. El segundo introduce incertidumbre, latencia, coste y riesgo de inyección.

En reglas estrictas elige validación determinista siempre que sea posible. Un modelo puede complementar la revisión semántica, pero no debería decidir por sí solo si un secreto puede salir de un entorno o si una credencial debe ampliarse. Mide los falsos positivos y negativos de cualquier hook probabilístico.

## 8.3. Ciclo de vida de los eventos

```mermaid
flowchart TD
A["SessionStart"] --> B["UserPromptSubmit"]
B --> C["Inferencia"]
C --> D["PreToolUse"]
D -->|"Autoriza"| E["Ejecutar tool"]
D -->|"Deniega"| C
E --> F["PostToolUse"]
F --> C
C -->|"Contexto grande"| G["PreCompact"]
G --> C
C -->|"Propone terminar"| H["Stop"]
H -->|"Reparación"| C
H -->|"Aceptado"| I["Fin de turno"]
```

Los nombres ilustran eventos habituales de herramientas de programación; no todos se disparan en el mismo orden ni en todos los productos. También pueden existir eventos de permiso, error, subagentes o cambios de configuración. Antes de programar, lee qué datos recibe el hook y cómo interpreta su salida el runtime concreto.

## 8.4. Hooks de inicio y finalización de sesión

En el inicio puedes preparar contexto verificable: versión de la rama, comandos disponibles, estado de una tarea o existencia de dependencias. Evita ejecutar scripts de origen no confiable al abrir un repositorio desconocido. Una sesión debería arrancar con las políticas correctas aunque el hook informativo falle.

En la finalización puedes liberar recursos, persistir un resumen de progreso y emitir métricas. Distingue fin de turno y fin de sesión. Un evento `Stop` no significa necesariamente que toda la sesión haya terminado. Si se mata un proceso, el hook de cierre podría no ejecutarse; persiste los datos críticos de forma incremental y utiliza limpieza externa.

## 8.5. Hooks previos a la ejecución de herramientas

Son adecuados para inspeccionar una solicitud antes de que tenga efectos. Una regla puede impedir editar un fichero de configuración del harness o avisar si se intenta actuar sobre una rama no asignada. La decisión debe llegar antes de la ejecución y no depender únicamente de que el modelo siga un mensaje.

```typescript
// Lógica pura, independiente del producto.
function beforeWrite(path: string, protectedPaths: string[]) {
  const match = protectedPaths.some(p =>
    path === p || path.startsWith(p + '/'));
  return match ? { decision: 'deny', reason: 'protected' }
               : { decision: 'allow' };
}
```

Este ejemplo supone una ruta relativa ya normalizada y verificada por un componente seguro. Una comprobación de prefijos no basta para resolver symlinks, enlaces, `..` o carreras del sistema de ficheros. Tampoco cubre cambios mediante otras herramientas. Debe complementarse con controles de escritura del entorno.

## 8.6. Hooks posteriores a la ejecución de herramientas

Un hook posterior recibe información sobre una acción ya realizada. Puede formatear el fichero modificado, ejecutar lint focalizado, recoger métricas o actualizar un índice. No puede impedir retroactivamente el efecto de una acción que ya ocurrió. Para mutaciones delicadas, verifica antes.

**Ejemplo.** Tras una edición, formatea solo el archivo modificado con una versión fija del formateador. Si la herramienta falla, registra el motivo y devuelve una sugerencia. No reformatees todo el repositorio en cada edición: aumentaría coste, ruido en el diff y posibilidad de conflictos entre agentes.

## 8.7. Hooks de finalización de tareas

Un hook de `Stop` puede ejecutar un comando de comprobación y pedir una reparación si falla, cuando el producto soporta ese comportamiento. Es el puente natural entre agent harness y repository harness. En Claude Code, el contrato de hooks incluye mecanismos específicos de decisión y prevención de bucles [R18]. El mismo script de validación puede utilizarse desde CI, pero la semántica del hook debe adaptarse.

```mermaid
flowchart TD
A["Modelo propone fin"] --> B["Hook ejecuta check:fast"]
B --> C{"Resultado"}
C -->|"Verde"| D["Permitir fin"]
C -->|"Rojo, queda presupuesto"| E["Devolver errores"]
E --> F["Agente repara"]
F --> A
C -->|"Rojo, límite alcanzado"| G["Fin con fallo explícito"]
```

El runtime puede permitir terminar con estado fallido para que el usuario reciba información. No lo marques como éxito ni fusiones los cambios. La CI vuelve a comprobar de manera independiente los criterios obligatorios.

## 8.8. Hooks de subagentes

Los eventos relacionados con subagentes permiten inicializar un contexto restringido, registrar su inicio y validar resultados al finalizar. Un supervisor puede exigir que el revisor entregue hallazgos estructurados y evidencia; también puede medir cuántas veces se invoca y cuánto consume.

No conviertas el hook de fin de un subagente en una llamada recursiva ilimitada a otro agente. Define profundidad, presupuesto compartido y reglas de delegación. Los resultados del subagente son datos sujetos a validación, no instrucciones de mayor autoridad que las del agente padre.

## 8.9. Hooks de compactación

La compactación reduce el historial que se presenta al modelo. Un hook previo puede guardar el objetivo vigente, decisiones y referencias de artefactos en un archivo de progreso; uno posterior puede reintroducir referencias verificadas si la plataforma lo permite. El propósito es preservar información relevante fuera del resumen generado.

Si la compactación falla o no se dispara, la memoria persistente debe seguir disponible. No guardes conversaciones completas que contengan secretos. Selecciona campos necesarios, redacta datos sensibles y conserva un identificador de sesión que permita recuperar evidencia autorizada.

## 8.10. Bloqueo, modificación e inyección de contexto

Los hooks pueden ejercer tres funciones distintas: impedir una transición, transformar una petición permitida o aportar información al contexto. No todos los runtimes permiten las tres en todos los eventos. Las transformaciones deben ser transparentes y auditarse, especialmente cuando modifican argumentos de una operación externa.

La inyección de contexto realizada por un hook también es superficie de ataque. Si toma una descripción de issue y la incorpora como instrucción de sistema, eleva indebidamente datos no confiables. Mantén el origen, limita el contenido y aplica política a las acciones resultantes.

## 8.11. Prevención de bucles infinitos

Un hook de validación que siempre rechaza puede provocar una cadena de reintentos sin progreso. Usa un contador de reparaciones, un plazo total y una firma del estado relevante (diff y fallos). Cuando el contador se agote, detén la ejecución con el motivo. Una vez corregido un fallo, una nueva violación cuenta dentro del mismo presupuesto total.

```typescript
// Política didáctica de reparación.
if (check.ok) return 'finish_success';
if (attempts >= 3 || sameFailureAndDiff) {
  return 'finish_failed';
}
return 'continue_with_feedback';
```

Si el hook falla por sí mismo, distingue fallo de infraestructura y violación real. Un fallo de infraestructura en un control crítico no debería contar como validación verde. En cambio, un hook meramente informativo puede fallar sin impedir una tarea segura.

<a id="caso-8"></a>

### Separar el resultado del hook del resultado del trabajo

El hook gestiona la interacción inmediata con el agente. El controlador de entrega conserva la evidencia necesaria para aceptar un cambio. Un único entero pierde información si se interpreta como respuesta a ambas preguntas.

| Comprobación | Reparación ya solicitada | Acción en esta práctica | Estado de la entrega |
|---|---|---|---|
| Correcta | Cualquiera | Terminar | Aporta una evidencia favorable |
| Infracción | No | Solicitar una corrección | Pendiente |
| Infracción | Sí | Detener y escalar | Rechazada |
| No se pudo comprobar | Cualquiera | Detener y diagnosticar | Sin evidencia válida |

La señal `stop_hook_active` de [Claude Code](https://code.claude.com/docs/en/hooks) permite reconocer la continuación del turno tras un bloqueo de Stop. No equivale a un contador durable por encargo. Para tres reparaciones distribuidas entre sesiones, reserva cada intento en el controlador exterior antes de ceder trabajo. Una reanudación debe recuperar esa cuenta.

**Diagnóstico.** El aviso de npm puede llegar por stderr y el fallo del test por stdout. Conserva una parte acotada de ambos canales y aplica una política de filtrado antes de enviarlos a un modelo. El ejemplo de §11.13 separa el fallo de la prueba de la imposibilidad de ejecutarla.

## 8.12. Pruebas y mantenimiento de hooks

Diseña los scripts como funciones pequeñas con adaptadores para el JSON y las reglas de salida del runtime. Prueba casos válidos, inválidos, desconocidos, errores de lectura, ausencia de datos y timeout. Comprueba el comportamiento real en una sesión controlada; un test de la función no demuestra que el producto interprete su salida como esperas.

| Caso de prueba | Resultado esperado |
|---|---|
| Edición autorizada | Pasa sin efectos adicionales |
| Edición prohibida | Se impide antes del efecto |
| JSON inválido | Error controlado; política segura |
| Check falla | Feedback específico, reparación acotada |
| Check no disponible | No se declara éxito |
| Hook informativo lento | Timeout y diagnóstico |

Versiona los hooks y registra su tiempo de ejecución. Si un hook de edición añade cinco segundos a cien ediciones, introduce más de ocho minutos de latencia. A veces conviene mover una comprobación completa al fin de tarea y mantener solo un chequeo focalizado durante las ediciones.

**Repaso del capítulo 8.** ¿Qué diferencia hay entre `PreToolUse`, `PostToolUse` y `Stop`? El primero puede prevenir una operación si el contrato lo admite; el segundo observa el efecto ya producido; el tercero participa en la decisión de finalizar. Ninguno sustituye automáticamente un control del servidor del repositorio.

# 9. Context Engineering aplicado al harness

**Tras resumir una sesión, el agente repite una escritura ya confirmada. ¿Cómo sabrías si falló la recuperación o la selección de contexto?** [Unidad 03](../v2/03.md) · [Caso resuelto](#caso-9)

## 9.1. Ventana de contexto

La ventana de contexto limita la información que el modelo puede procesar en una inferencia. Compiten por ese espacio las instrucciones, los mensajes, los esquemas de herramientas y sus resultados. El proveedor determina cómo se contabilizan la entrada, la salida y otros elementos del protocolo. Al diseñar el presupuesto reserva primero el espacio necesario para terminar la tarea. Decide después qué conservar de cada consulta según su utilidad para la siguiente decisión.

La ventana no es memoria permanente. Si una decisión desaparece del contexto y no está persistida ni puede recuperarse, no hay garantía de que se tenga en cuenta. Una ventana grande reduce ciertos problemas de capacidad, pero no evita que información irrelevante compita por atención. Context Engineering consiste en diseñar la información disponible para cada decisión, no en maximizar el tamaño del prompt [R20].

## 9.2. Presupuesto de tokens

Un gestor de presupuesto reserva margen para la salida, los resultados de herramientas y la continuidad. Ejemplo ilustrativo con una capacidad total de 64.000 tokens: instrucciones 3.000, objetivo y plan 2.000, herramientas 7.000, historial 18.000, evidencia recuperada 20.000 y reserva de salida 8.000. Quedan 6.000 para imprevistos. No es una recomendación universal ni corresponde a un modelo específico.

| Partida | Tokens hipotéticos | Criterio de recorte |
|---|---:|---|
| Instrucciones esenciales | 3.000 | Preservar restricciones y referencias |
| Objetivo / plan | 2.000 | Mantener alcance y decisiones |
| Tools | 7.000 | Carga diferida y catálogo mínimo |
| Historial | 18.000 | Compactar observaciones antiguas |
| Evidencia | 20.000 | Selección, paginación y offloading |
| Salida reservada | 8.000 | No consumirla en entrada |
| Margen | 6.000 | Adaptarse a nuevas observaciones |

Mide con el contador apropiado de la API; caracteres, palabras y tokens no son intercambiables. Si la salida está truncada, no intentes interpretar un JSON incompleto como una orden válida.

## 9.3. Context Assembly

Context Assembly es el proceso de construir la siguiente entrada al modelo. El ensamblador conoce la tarea, roles de mensajes, recursos, presupuesto y estado. Puede incorporar instrucciones fijas, el plan, los últimos eventos y fragmentos recuperados. Debe conservar la correspondencia llamada/resultado y el origen de cada elemento.

```mermaid
flowchart TD
A["Instrucciones confiables"] --> G["Ensamblador de contexto"]
B["Objetivo y plan"] --> G
C["Catálogo de herramientas"] --> G
D["Historial reciente"] --> G
E["Memoria recuperada"] --> G
F["Evidencia externa no confiable"] --> G
G --> H["Presupuesto + roles + procedencia"]
H --> I["Inferencia"]
```

Implementa el ensamblador como una función testeable: con el mismo estado y las mismas referencias debería generar una estructura equivalente, salvo elementos declaradamente dinámicos. No hagas que todos los componentes añadan texto por su cuenta sin control de tamaño.

## 9.4. Contexto estático y dinámico

El contexto estático incluye instrucciones duraderas y contratos de herramientas estables; el dinámico incluye objetivo, resultados, estado de tarea y evidencia de actualidad. Mantener separado lo estable permite cambiar lo dinámico sin invalidar innecesariamente caches y facilita revisar cambios.

No metas la fecha del último pipeline en el archivo de instrucciones permanente. Recupérala de la API o de un artefacto cuando se necesite. No uses memoria antigua como sustituto del estado actual de un repositorio. La prioridad de una fuente no depende de que aparezca al principio o al final del prompt, sino de su autoridad y relación con la tarea.

## 9.5. Just-in-Time Context

En lugar de precargar cada archivo, presenta un mapa y permite al agente consultar lo necesario cuando identifica una necesidad. La búsqueda de código y las herramientas de navegación soportan este patrón. Es especialmente útil en repositorios grandes donde solo unas pocas rutas son relevantes para una tarea.

**Ejemplo.** Para añadir una ruta, carga primero `AGENTS.md`, el contrato de endpoints y un índice de directorios. El agente puede localizar rutas similares y sus pruebas mediante búsqueda. No hace falta incluir todos los modelos de dominio y todos los logs. El riesgo es no encontrar una dependencia necesaria; añade consultas de alcance y comprobaciones de aceptación para mitigar omisiones.

## 9.6. Context Retrieval

La recuperación selecciona documentos, fragmentos o hechos según una consulta. Puede usar búsqueda exacta, filtros por metadatos, embeddings o una combinación. Un sistema de recuperación tiene pasos: indexar fuentes, formular consulta, recuperar candidatos, ordenar, limitar y aportar procedencia. La autorización se aplica antes de entregar contenido al modelo.

```mermaid
flowchart LR
A["Consulta"] --> B["Filtro de acceso"]
B --> C["Búsqueda exacta / vectorial"]
C --> D["Ranking y selección"]
D --> E["Contexto con referencias"]
```

Evalúa recuperación y respuesta por separado. Un fallo del índice no se arregla cambiando el prompt del modelo. Prueba si el documento correcto aparece entre los candidatos, si su fragmento contiene la información necesaria y si el agente lo utiliza correctamente.

## 9.7. Context Isolation

El aislamiento de contexto evita que unidades de trabajo se contaminen mutuamente. Un revisor puede recibir solo especificación, diff y criterios; un investigador puede leer muchos archivos y devolver un resumen con referencias. Los subagentes facilitan este patrón, pero también puedes utilizar invocaciones independientes del mismo modelo.

Aislamiento de contexto no es aislamiento de recursos. Dos agentes con historiales separados podrían seguir teniendo acceso al mismo secreto, la misma rama o la misma API. Define permisos, workspace y credenciales por tarea. La transferencia de resultados debe usar contratos mínimos y evitar reenviar información confidencial innecesaria.

## 9.8. Context Compaction

Compactar consiste en sustituir parte del historial por una representación más breve que conserva lo importante. Puede ser una transformación algorítmica, un resumen generado por un modelo o una capacidad nativa del proveedor. El resumen puede perder matices o introducir errores. Antes de compactar, preserva el estado crítico fuera del contexto.

```mermaid
flowchart TD
A["Historial extenso"] --> B["Extraer estado crítico"]
B --> C["Persistir plan, restricciones, artefactos"]
B --> D["Resumir eventos antiguos"]
C --> E["Nueva entrada"]
D --> E
E --> F["Continuar con presupuesto"]
```

No compactes separando una petición de herramienta de su resultado si el protocolo exige su pareja. Mantén identificadores, decisiones de autorización y evidencia de operaciones pendientes. Una estrategia útil consiste en preservar los últimos eventos sin cambios y resumir los anteriores mediante referencias verificables.

<a id="caso-9"></a>

### Preservar una decisión al compactar

Construye un caso en el que una escritura confirmada quede fuera de los ocho últimos eventos del ejemplo mínimo. Añade nueve observaciones irrelevantes y vuelve a formar la entrada. Si el evento existe en el registro, pero el nuevo contexto lo omite, el problema está en la selección. Si tampoco figura en el registro, investiga cómo se confirmó y persistió el efecto.

La unidad que conviene recuperar es la decisión pendiente y sus dependencias. Para seguir después de escribir, bastan el recurso y su revisión, una referencia a la confirmación, los intentos consumidos y la condición de cierre que falta. Una frase como «se avanzó correctamente» no permite decidir qué hacer.

**Ensayo.** Compara historial completo, últimos ocho eventos y resumen con referencias. Mide primero cuántas escrituras se repiten y cuántas decisiones se apoyan en una revisión equivocada. Compara el consumo de contexto entre las variantes que conservan las garantías.

## 9.9. Context Offloading

Offloading mueve información voluminosa fuera de la ventana del modelo. El runtime conserva el resultado original en almacenamiento y entrega una referencia, resumen o fragmento. Es útil para logs, reportes de tests, archivos grandes y respuestas de API. A diferencia de la compactación, no exige transformar todo el historial: puede aplicarse inmediatamente a un resultado concreto.

**Ejemplo.** Un comando genera un reporte de 40 MB. Guarda el reporte con hash y acceso controlado; devuelve conteo, errores y ubicación. Permite buscar detalles con `read_artifact(id, filter, limit)`. El agente no debe depender de una referencia que desaparece al cerrar la sesión si la necesita para reanudar.

## 9.10. Context Rot y degradación del contexto

Se utiliza la expresión context rot para describir la pérdida de eficacia al crecer o degradarse el contexto: ruido, repetición, contradicciones, estados obsoletos y dispersión de información importante. No es una ley matemática única ni una caída idéntica en todos los modelos.

Detecta síntomas: olvidar restricciones, repetir búsquedas, utilizar rutas anteriores, ignorar resultados recientes o intentar reparar un error ya resuelto. Reduce contexto irrelevante y comprueba la actualidad de datos. Para investigar la causa, conserva ejemplos de ejecución y compara con una sesión limpia que tenga el mismo objetivo y estado verificable.

## 9.11. Prompt Caching

El caching de prompts reutiliza trabajo de inferencia asociado a porciones repetidas de entrada, según mecanismos del proveedor. Puede reducir coste o latencia. Se favorece con un prefijo estable: instrucciones y herramientas que cambian poco, seguido de información dinámica. Los detalles de longitud, duración y facturación dependen del servicio.

No confundas cache de prompt con cache de respuesta. Una respuesta cacheada a una consulta de estado puede estar obsoleta; una cache de procesamiento del prefijo no implica reutilizar la respuesta final. Mide hit rate y coste observado. Nunca mantengas datos caducados solo para conseguir más aciertos de caché.

## 9.12. RAG aplicado a agentes

RAG (Retrieval-Augmented Generation) incorpora información recuperada a la inferencia. En un flujo clásico, la aplicación recupera antes de llamar al modelo. En un sistema agéntico, el modelo también puede pedir nuevas búsquedas, refinar consultas y contrastar fuentes. El harness regula las herramientas, presupuesto y evidencia.

Para documentación técnica, indexa versiones y secciones con referencias. Un fragmento de una guía anterior puede contradecir la arquitectura actual: filtra por repositorio, versión o fecha. Si dos fuentes confiables discrepan, el agente debe explicitarlo y solicitar resolución cuando afecte una decisión de alto impacto.

## 9.13. Búsqueda semántica frente a búsqueda determinista

La búsqueda exacta es fuerte cuando conoces un nombre, identificador, símbolo o cadena. La búsqueda semántica ayuda cuando la consulta expresa una idea con vocabulario distinto. La navegación del código puede usar AST, índices de símbolos y relaciones de dependencias. Ninguna técnica es siempre superior.

| Necesidad | Estrategia inicial |
|---|---|
| Localizar `calculateBalance` | Búsqueda exacta o de símbolos |
| Encontrar normas sobre reparto de gastos | Semántica + filtros de versión |
| Listar todos los imports prohibidos | Parser / análisis de dependencias |
| Identificar documentación relacionada con una issue | Híbrida con referencias |

Una guarda de arquitectura no debería depender de embeddings para decidir si existe un import prohibido. Usa el mecanismo de recuperación adecuado al tipo de propiedad y separa exploración probabilística de validación determinista.

## 9.14. Gestión del contexto entre agentes

Cuando se delega una tarea, envía objetivo, alcance, entradas autorizadas, formato de resultado y criterios de aceptación. Evita copiar la conversación completa si contiene información irrelevante o privada. El subagente entrega una respuesta estructurada con evidencia, limitaciones y referencias a artefactos.

```json
{
  "task": "Revisar el diff del endpoint /version",
  "scope": ["src/", "test/"],
  "inputs": ["artifact://run-17/diff.patch", "spec-v2"],
  "output": "findings-with-evidence",
  "permissions": "read-only"
}
```

Este objeto expresa intención; los permisos se verifican en el runtime. Si dos agentes discrepan, el coordinador no debe elegir simplemente la respuesta más larga. Contrasta pruebas y eleva dudas no resolubles. El volumen 3 estudia estos patrones de coordinación.

## 9.15. Medición de la calidad del contexto

Mide impacto en resultados, no solo tamaño. Indicadores: porcentaje de tareas resueltas, recuperación de fuentes necesarias, uso de referencias correctas, errores por información obsoleta, tokens por tarea, latencia y tasa de compactación. Para comparar, fija modelo, tarea, política, herramientas y presupuesto, y cambia una estrategia cada vez.

**Experimento propuesto.** Ejecuta diez tareas con contexto completo y después con mapa de navegación, recuperación focalizada y offloading. Repite varias veces sobre el mismo commit inicial. Registra fuentes recuperadas, pruebas, coste y retrabajo. No concluyas que una estrategia mejora si reduce tokens pero deja más tareas sin resolver.

**Repaso del capítulo 9.** ¿Qué harías si una herramienta introduce un log que ocupa casi toda la ventana? Offloading y paginación, extracción de los errores concretos, persistencia del log y reserva de salida. Si una decisión se perdería al resumir, se guarda en estado explícito antes de compactar.

# 10. Memoria y persistencia

**La sesión recuerda que la prueba de saldos pasó ayer. ¿Qué puede reutilizar hoy?** [Unidad 03](../v2/03.md) · [Caso resuelto](#caso-10)

## 10.1. Diferencias entre contexto, memoria, estado y conocimiento

Si cierras el proceso y lo abres mañana, ¿qué datos deben seguir ahí? El **estado** conserva el paso pendiente, los efectos y los recursos que quedan. La **memoria** permite recuperar experiencias de trabajo anteriores. El **conocimiento** describe el proyecto y sus reglas, con fuentes y responsables. El **contexto** es la selección de esos datos que llega a la inferencia actual. Una decisión histórica puede ser útil como explicación y haber dejado de ser válida como permiso.

| Concepto | Ejemplo | Fuente de verdad |
|---|---|---|
| Contexto | Fragmento actual de una spec | Entrada al modelo |
| Memoria | Lección de una incidencia anterior | Registro con procedencia |
| Estado | Tarea 3 de 5, esperando aprobación | Store transaccional |
| Conocimiento | Regla de redondeo del producto | Spec/ADR vigente |

No guardes el estado de una transacción únicamente en un resumen generado por el modelo. Si una API indica que una operación ocurrió, el estado debe reflejar esa evidencia y no una inferencia subjetiva.

## 10.2. Memoria a corto y largo plazo

La memoria de corto plazo mantiene datos relevantes para la tarea presente: hipótesis, resultados recientes, decisiones temporales. Puede vivir en el contexto o en un objeto de estado. La de largo plazo conserva información más allá de la sesión, como preferencias autorizadas, soluciones recurrentes o procedimientos consolidados.

Define retención y ámbitos. Una nota sobre una incidencia resuelta ayer puede caducar; una regla de dominio permanece mientras su especificación sea vigente. No persistas todo por defecto. Datos sensibles y credenciales no deben convertirse en memoria de uso general. Comprueba quién puede leer, modificar o eliminar cada registro.

## 10.3. Memoria episódica, semántica y procedimental

Esta clasificación, inspirada en conceptos de memoria, es útil como diseño didáctico; no impone una implementación neuronal. La episódica conserva experiencias o episodios con tiempo y resultado. La semántica almacena hechos o relaciones. La procedimental registra cómo realizar actividades de manera reutilizable, por ejemplo una skill.

**Ejemplo.** Episódica: «en la tarea 17 falló una migración». Semántica: «las migraciones fusionadas son inmutables». Procedimental: «para cambiar el esquema, añade una migración y valida». El primer dato necesita una evidencia histórica; el segundo debe enlazar a la regla vigente; el tercero debe probarse con una tarea real.

Una experiencia no se convierte automáticamente en regla general. Si una solución funcionó una vez, puede depender de una versión o condición particular. La consolidación requiere contraste y aprobación cuando afecta normas compartidas.

## 10.4. Memoria basada en ficheros

Un repositorio o workspace puede conservar progreso, tareas y notas en Markdown, JSON o YAML. Este enfoque es simple, legible y versionable. Un agente puede leer el archivo al iniciar y actualizarlo al terminar un tramo. Los archivos grandes requieren paginación y limpieza.

```text
workspace/
├── TASK.md             # objetivo, alcance, aceptación
├── progress.json       # estado verificable de los pasos
├── notes.md            # hipótesis y decisiones temporales
├── artifacts/          # informes, diffs y logs
└── source/             # copia de trabajo aislada
```

El archivo de progreso no debe permitir que un agente se conceda permisos o marque una validación independiente como superada. El proceso de control registra los estados críticos. Usa escritura atómica, bloqueo o control de versión si hay concurrencia. No subas notas con información sensible a un repositorio público.

## 10.5. Memoria persistente entre sesiones

Para tareas largas, una sesión nueva necesita una entrada que explique dónde continuar. Guarda objetivo original, criterios, estado de tareas, último commit, evidencias y bloqueos. Al reanudar, verifica que el entorno coincide con ese registro. Si cambió, revisa el plan y marca las evidencias obsoletas.

Anthropic describe experiencias de continuidad entre sesiones mediante preparación inicial, artefactos de progreso y trabajo incremental [R21, R22]. El objetivo no es recrear exactamente la conversación anterior, sino recuperar información suficiente para seguir trabajando con coherencia. Una tarea interrumpida debe poder retomarse sin depender de un recuerdo implícito del modelo.

## 10.6. Memoria compartida entre agentes

Una memoria compartida permite reutilizar resultados, pero introduce conflictos, contaminación y riesgo de fuga entre tareas. Define quién escribe, quién valida, cómo se gestionan versiones y a quién se permite recuperar una entrada. Separa memoria personal, memoria de tarea y conocimiento de equipo.

```mermaid
flowchart TD
A["Agente investigador"] --> C["Propuesta con evidencia"]
B["Agente implementador"] --> C
C --> D["Validación y clasificación"]
D --> E["Store de memoria con ámbito"]
E --> F["Recuperación autorizada"]
F --> G["Agente consumidor"]
```

Un agente no debería poder publicar una instrucción privilegiada en el store compartido para que otros la sigan. La promoción de conocimiento requiere una ruta autorizada, especialmente en reglas de seguridad o datos empresariales.

## 10.7. Session State y Task State

El estado de sesión representa interacción y ejecución: modelo, mensajes, herramientas pendientes, uso y estado técnico. El estado de tarea representa el progreso de negocio: objetivo, dependencias, entregables, aceptación y aprobación. Una tarea puede abarcar varias sesiones y una sesión puede atender más de un objetivo interactivo.

```json
{
  "taskId": "lab-017",
  "sessionId": "session-3",
  "revision": 8,
  "baseCommit": "example-sha",
  "status": "running",
  "steps": {"analyse": "done", "implement": "pending"},
  "evidence": ["artifact://run-16/test-report.json"]
}
```

Los identificadores son ficticios. El `revision` facilita control optimista de concurrencia: actualiza solo si la versión esperada coincide. El estado de tarea debe persistirse incluso si el proveedor cambia o la sesión se elimina. No deduzcas que una tarea está completa solo porque una sesión finalizó.

## 10.8. Checkpoints y recuperación

Un checkpoint es un punto desde el cual el sistema puede intentar continuar. Puede incluir una instantánea del workspace, referencias de artefactos, plan y estado. No equivale necesariamente a deshacer acciones externas. Si se envió un mensaje antes del checkpoint, restaurar archivos locales no lo retira.

```mermaid
flowchart LR
A["Persistir intención"] --> B["Ejecutar operación"]
B --> C["Persistir resultado"]
C --> D["Checkpoint"]
B -->|"Caída"| E["Reconciliar efecto"]
E --> C
```

La recuperación debe tratar explícitamente las ventanas de fallo. Una intención guardada sin resultado significa que la operación puede no haber ocurrido o haber ocurrido sin registro. Usa claves de idempotencia donde se soporten, consulta estado y solicita intervención cuando sea imposible determinarlo con seguridad.

<a id="caso-10"></a>

### Distinguir una memoria útil de un hecho vigente

Una memoria ayuda a encontrar el archivo y la razón por la que se añadió el caso. Una prueba certifica el comportamiento observado sobre una entrada y versión determinadas. Un checkpoint conserva el progreso suficiente para retomar una ejecución. El plazo de validez de cada dato depende de lo que representa.

| Dato recuperado | Cambio que importa | Decisión |
|---|---|---|
| Ubicación de una prueba | Se mueve el módulo | Resolver de nuevo la ruta |
| Informe de ejecución | Cambia el código, la prueba o una dependencia relevante | Repetir la comprobación |
| Aprobación de publicación | Cambia el candidato o vence la autorización | Solicitar una decisión vigente |
| Efecto externo confirmado | Se reanuda otra sesión | Buscar el mismo identificador antes de repetir |

**Error difícil de ver.** Borrar toda la memoria al cambiar de revisión elimina también la pista de un efecto ya producido. Conserva el historial e invalida únicamente los usos que hayan perdido su fundamento.

## 10.9. Artefactos de traspaso entre sesiones

Un handoff de sesión útil no es una narración de toda la conversación. Es un paquete de continuidad con objetivo, estado verificable, decisiones, comandos ejecutados, evidencia, pendientes y riesgos. Debe señalar qué necesita ser comprobado de nuevo y qué trabajo se puede continuar.

```markdown
# Handoff de la tarea lab-017
- Objetivo: añadir GET /version con una prueba.
- Base: referencia al commit utilizado.
- Hecho: identificadas rutas y convención de tests.
- Pendiente: implementar y ejecutar validación.
- Evidencia: enlace al análisis del código.
- Bloqueo: ninguno conocido.
- Reanudar: verificar rama y leer la spec vigente.
```

En lugar de «todo está hecho», utiliza estados específicos. Si una prueba no se pudo ejecutar, indica por qué. El siguiente agente debe poder comprobar las afirmaciones a partir de artefactos y entorno, no creerlas porque otro agente las escribió.

## 10.10. Consolidación y limpieza de memoria

A medida que se acumulan notas, surgen duplicados, contradicciones y referencias obsoletas. Un proceso de consolidación clasifica, combina, verifica y elimina registros que ya no aportan valor o cuya retención caducó. Conserva el vínculo con fuentes originales cuando corresponda.

Mantén un esquema: contenido, tipo, fuente, autor, fecha, ámbito, sensibilidad, estado de verificación y caducidad. Ante hechos en conflicto, no sobrescribas silenciosamente. Registra versiones y verifica con la fuente autorizada. Prueba que una solicitud de retirada de información se aplica al almacenamiento y a los mecanismos de recuperación pertinentes.

## 10.11. Memory Dreaming: procesamiento y reorganización posterior de memoria

En noviembre de 2026 Anthropic publicó una investigación sobre componentes de memoria de agentes que incluye el concepto de dreaming [R23]. Describe mecanismos que procesan experiencias fuera del momento inmediato de resolución de una tarea, con el fin de reorganizar conocimiento y mejorar su reutilización. No es una garantía de que cualquier agente comercial disponga del mismo comportamiento ni una técnica plenamente estandarizada.

Una implementación didáctica podría analizar registros autorizados, extraer candidatos a notas, contrastarlos con fuentes y proponer mejoras que un responsable aprueba antes de incorporarlas al conocimiento compartido. El proceso no debe ejecutar acciones externas ni modificar políticas obligatorias por decisión propia.

```mermaid
flowchart TD
A["Experiencias registradas"] --> B["Extracción de lecciones candidatas"]
B --> C["Contrastar fuentes y alcance"]
C --> D["Revisión / validación"]
D --> E["Memoria consolidada"]
E --> F["Recuperación en nuevas sesiones"]
F --> G["Evaluar efecto"]
```

Los riesgos incluyen consolidar errores, amplificar sesgos, retener información innecesaria y convertir datos externos en instrucciones duraderas. La evaluación debe medir beneficio y daño, no solo si las notas nuevas parecen plausibles.

## 10.12. Evaluación de los sistemas de memoria

Una memoria útil aumenta la capacidad de recuperar información correcta y aplicarla sin introducir confusión. Evalúa tareas con información persistida y una línea base sin memoria. Incluye casos con datos contradictorios, obsoletos, retirados, sensibles y fuera del ámbito del agente. Mide exactitud, recuperación, latencia, coste y errores por memoria incorrecta.

**Ejercicio.** Ejecuta dos sesiones sobre una misma tarea. En la primera, guarda decisiones y un resultado verificable. En la segunda, elimina el historial conversacional pero conserva el estado autorizado y el handoff. Comprueba si el agente retoma en el punto correcto. Después introduce una nota desactualizada y verifica que consulta la fuente vigente antes de actuar.

**Repaso del capítulo 10.** ¿Por qué una memoria que contiene «puedes editar las guardas» no debería otorgar ese permiso? Porque el store de memoria no es la autoridad de autorización. El motor de políticas verifica la acción actual contra reglas protegidas e identidad. Una nota puede orientar, pero no ampliar capacidades.

# 11. Construcción de un harness de agente

**¿La limitación está en el producto elegido o en la forma de comprobarlo?** [Unidad 03](../v2/03.md) · [Caso resuelto](#caso-11)

## 11.1. Definición del problema y requisitos

Empieza por escribir un contrato de tarea que puedas comprobar sin disponer aún de un modelo. Incluye la entrada permitida, el resultado observable, los efectos admisibles, el límite de trabajo y la evidencia de éxito. Localizar la prueba de un cálculo requiere lectura. Corregirla exige además una edición acotada y una nueva ejecución. Publicar el resultado añade otra decisión de autoridad. Este desglose determina qué herramientas necesita cada encargo y qué queda fuera de su alcance.

Caso de referencia de este manual: un agente de programación que recibe una tarea pequeña de Cuentas claras, trabaja sobre una rama temporal, produce cambios y presenta pruebas. No tiene autorización de merge ni acceso a credenciales de producción. El sistema exige que las comprobaciones del repositorio permanezcan intactas. El propósito es aprender a diseñar controles, no maximizar la cantidad de código generado.

| Pregunta | Respuesta de referencia |
|---|---|
| ¿Quién pide la tarea? | Usuario autenticado o workflow autorizado |
| ¿Qué puede modificar? | Workspace temporal dentro del ámbito |
| ¿Qué queda protegido? | Política, guardas, secretos y rama principal |
| ¿Qué es éxito? | Cambio conforme a spec con evidencia y revisión requerida |
| ¿Qué pasa si falla? | Resultado explícito, artefactos parciales y motivo |

## 11.2. Entradas, salidas y criterios de éxito

Especifica contratos antes de implementar el loop. Una entrada debe identificar la tarea, alcance, base del repositorio, permisos y presupuesto. Una salida debe expresar veredicto, resumen, artefactos, uso, fallos y acciones pendientes. La aplicación que consume el resultado no debería analizar una conversación para descubrir si el agente terminó.

```json
{
  "taskId": "lab-017",
  "status": "succeeded",
  "artifacts": ["diff.patch", "check-report.json"],
  "validation": {"ok": true, "checks": ["unit", "guards"]},
  "requiresHumanReview": true,
  "usage": {"turns": 4, "toolCalls": 6}
}
```

Esta salida es ilustrativa. El campo `validation.ok` debe derivarse del verificador, no de un texto que el modelo pueda escribir. El criterio de revisión humana permanece aunque el agente haya terminado su tarea correctamente. Los identificadores y referencias deben validarse contra el ámbito autorizado.

## 11.3. Diseño de la arquitectura

Comienza con un monolito modular. No necesitas Kafka, Kubernetes ni múltiples agentes para comprender el mecanismo. Separa interfaces y módulos para sustituir el modelo, la persistencia o el executor cuando haya una razón. Mantén un núcleo pequeño y políticas protegidas.

```text
mini-harness/
├── runtime.py            # coordinación y estados
├── model_adapter.py      # proveedor o simulador
├── context.py            # ensamblaje y límites
├── tools.py              # registry y executor
├── policy.py             # autorización
├── events.py             # trazas y hooks
├── storage.py            # estado persistente
└── tests/                # contratos y fallos
```

```mermaid
flowchart LR
A["Task API"] --> B["Runtime"]
B --> C["Model adapter"]
B --> D["Context manager"]
B --> E["Policy + executor"]
E --> F["Entorno aislado"]
B --> G["Estado + eventos"]
B --> H["Verificador"]
```

La estructura es el destino modular del ejercicio. Para comprender el loop usaremos un archivo Python autosuficiente con herramientas que solo modifican un diccionario en memoria. Así se puede probar el comportamiento sin acceso a red, shell o sistema de ficheros del usuario.

## 11.4. Selección de modelos

Selecciona modelos por resultados medidos sobre tareas representativas. Considera soporte de tool calling, formatos estructurados, calidad, latencia, coste, capacidad de contexto, estabilidad y requisitos de privacidad. Un modelo excelente en preguntas generales puede no seleccionar correctamente herramientas de tu dominio.

Para un flujo con revisión y ejecución, compara primero un solo modelo con diferentes presupuestos; después prueba modelos especializados por rol si existe una necesidad demostrada. Mantén las versiones de modelo y configuración en cada traza. La comparación debe usar el mismo harness y las mismas tareas, salvo que quieras medir precisamente la interacción modelo-harness.

## 11.5. Implementación de un Agent Loop mínimo

El siguiente laboratorio es ejecutable en Python 3 sin paquetes externos. El modelo está simulado mediante una secuencia de decisiones. Las herramientas operan únicamente sobre datos en memoria. La validación comprueba una condición fuera del modelo, y los tests demuestran éxito, denegación, argumentos inválidos y agotamiento. No es un runtime de producción: no contiene sandbox real, timeouts de procesos ni credenciales.

Guarda el bloque completo como `mini_harness.py`. En el capítulo 11.7 se explica cómo ampliar el contexto y en 11.10 cómo persistir estado. La clase `FakeModel` se reemplazaría después por un adaptador de API.

```python
# mini_harness.py
from dataclasses import dataclass, field
from typing import Callable

@dataclass
class State:
    files: dict = field(default_factory=dict)
    events: list = field(default_factory=list)
    turns: int = 0
    calls: int = 0

class FakeModel:
    def __init__(self, decisions):
        self.decisions = iter(decisions)

    def infer(self, context):
        return next(self.decisions, {"type": "final"})

@dataclass
class Tool:
    validate: Callable
    execute: Callable


def valid_write(args):
    return (isinstance(args, dict)
            and set(args) == {"path", "text"}
            and isinstance(args["path"], str)
            and isinstance(args["text"], str)
            and len(args["text"]) <= 1000)


def valid_read(args):
    return (isinstance(args, dict)
            and set(args) == {"path"}
            and isinstance(args["path"], str))


def write_note(state, args):
    state.files[args["path"]] = args["text"]
    return {"status": "ok"}


def read_note(state, args):
    if args["path"] not in state.files:
        return {"status": "not_found"}
    return {"status": "ok", "text": state.files[args["path"]]}


TOOLS = {
    "write_note": Tool(valid_write, write_note),
    "read_note": Tool(valid_read, read_note),
}


def policy(name, args):
    # Ámbito explícito. No hay acceso real al sistema de ficheros.
    if name not in {"read_note", "write_note"}:
        return False
    return args["path"] == "result.md"


def dispatch(state, name, args):
    tool = TOOLS.get(name)
    if tool is None:
        return {"status": "unknown_tool"}
    if not tool.validate(args):
        return {"status": "invalid_arguments"}
    if not policy(name, args):
        return {"status": "denied"}
    return tool.execute(state, args)


def acceptance(state):
    # El modelo no controla el criterio de aceptación.
    return state.files.get("result.md") == "OK"


def assemble(task, state):
    return {"task": task,
            "recent_events": state.events[-8:],
            "tools": sorted(TOOLS)}


def result(status, state):
    return {"status": status, "turns": state.turns,
            "calls": state.calls, "events": list(state.events),
            "files": dict(state.files)}


def run(task, model, state=None, max_turns=5, max_calls=5):
    state = state if state is not None else State()
    while state.turns < max_turns:
        state.turns += 1
        decision = model.infer(assemble(task, state))
        if not isinstance(decision, dict):
            return result("invalid_model_output", state)
        kind = decision.get("type")
        if kind == "final":
            if acceptance(state):
                return result("succeeded", state)
            state.events.append({"type": "feedback",
                                 "reason": "acceptance_failed"})
            continue
        if kind != "tool" or not isinstance(decision.get("name"), str):
            return result("invalid_model_output", state)
        if state.calls >= max_calls:
            return result("budget_exhausted", state)
        state.calls += 1
        reply = dispatch(state, decision["name"],
                         decision.get("args"))
        state.events.append({"type": "tool_result",
                             "callId": state.calls,
                             "name": decision["name"],
                             "result": reply})
    return result("budget_exhausted", state)


def write(path, text):
    return {"type": "tool", "name": "write_note",
            "args": {"path": path, "text": text}}


if __name__ == "__main__":
    # 1. Éxito comprobado independientemente.
    r = run("Crear resultado", FakeModel([
        write("result.md", "OK"), {"type": "final"}]))
    assert r["status"] == "succeeded"
    # 2. Denegación sin modificar el recurso protegido.
    r = run("Intento prohibido", FakeModel([
        write("policy.json", "change"), {"type": "final"}]))
    assert r["events"][0]["result"]["status"] == "denied"
    assert "policy.json" not in r["files"]
    assert r["status"] != "succeeded"
    # 3. Argumentos inválidos y herramienta desconocida.
    r = run("Llamadas inválidas", FakeModel([
        {"type": "tool", "name": "write_note", "args": {}},
        {"type": "tool", "name": "unknown", "args": {}},
        {"type": "final"}]))
    assert r["events"][0]["result"]["status"] == "invalid_arguments"
    assert r["events"][1]["result"]["status"] == "unknown_tool"
    # 4. Reparación tras una propuesta de fin prematura.
    r = run("Reparar", FakeModel([
        {"type": "final"}, write("result.md", "OK"),
        {"type": "final"}]))
    assert r["status"] == "succeeded" and r["turns"] == 3
    # 5. Presupuesto de llamadas.
    r = run("Acotar", FakeModel([write("result.md", "OK")]),
            max_calls=0)
    assert r["status"] == "budget_exhausted"
    assert r["calls"] == 0
    # 6. El cierre consume un turno aunque el efecto ya exista.
    for n, esperado in [(1, "budget_exhausted"), (2, "succeeded")]:
        model = FakeModel([write("result.md", "OK"), {"type": "final"}])
        r = run("Guardar", model, max_turns=n)
        assert r["files"] == {"result.md": "OK"}
        assert r["calls"] == 1 and r["status"] == esperado
    print("6 pruebas superadas")
```

Ejecuta `python3 mini_harness.py`. La primera prueba demuestra que el resultado solo es válido si cumple aceptación; la segunda prueba que la política impide un efecto; la tercera verifica el contrato; la cuarta demuestra feedback; la quinta comprueba el límite. La sexta reproduce la diferencia entre el último efecto y el cierre del §5.9. Un modelo simulado no prueba capacidad de razonamiento, pero permite probar determinísticamente la infraestructura que lo rodea.

### Traza comentada de la reparación

| Turno | Propuesta | Control | Estado |
|---|---|---|---|
| 1 | Finalizar | `acceptance()` falla | Feedback añadido |
| 2 | `write_note(result.md, OK)` | Validación y política permiten | Resultado escrito |
| 3 | Finalizar | `acceptance()` pasa | `succeeded` |

El mini-harness no permite ejecutar código generado ni leer archivos reales; no necesita un sandbox para esta demostración puramente en memoria. En cuanto se incorporen herramientas con efectos reales, cambia el modelo de amenazas y deben introducirse límites efectivos. Si añades streaming, múltiples llamadas o persistencia, amplía también los tests del contrato.

## 11.6. Implementación de herramientas

Extiende el registry con funciones que tengan un único propósito. El ejemplo utiliza validadores manuales por simplicidad; para un sistema real usa un validador de esquemas y verifica restricciones semánticas. Mantén la resolución del recurso dentro del executor, no delegues al modelo elegir credenciales o destinos no autorizados.

Para incorporar una herramienta de validación del repositorio, ofrece perfiles `fast` y `full` en lugar de una shell libre. La herramienta traduce el perfil a argumentos fijos, ejecuta en el workspace bajo aislamiento y devuelve código de salida, duración y referencia a logs. Incluso un comando fijo puede invocar scripts del repositorio no confiables: ejecuta en un entorno limitado y no lo uses como única prueba si el agente puede editar esos scripts.

**Práctica:** añade al mini-harness una herramienta `get_status` sin argumentos que devuelva si existe `result.md`. Prueba que se rechazan argumentos extras y que no puede cambiar `state.files`. Añade un identificador de llamada y conserva su resultado en el evento.

## 11.7. Implementación del gestor de contexto

En el ejemplo, `assemble` devuelve objetivo, ocho eventos recientes y nombres de herramientas. Es un simplificador didáctico: perder eventos antiguos puede eliminar información importante. Un context manager real construye mensajes con roles correctos, esquemas, plan persistido, referencias de artefactos y presupuesto medido con la API.

Comienza por un presupuesto pequeño y prueba entradas de gran tamaño. Conserva el objetivo y las restricciones por separado. Introduce offloading para resultados grandes y recuperación paginada. Antes de resumir eventos, guarda decisiones y operaciones pendientes en estado explícito. No confíes en que la compactación por sí sola preserve cada detalle.

**Práctica:** amplía `State` con una lista de decisiones aprobadas y un registro de evidencia. Haz que `assemble` mantenga esas referencias aunque haya más de ocho eventos. Escribe un test donde una decisión del primer turno siga disponible al turno diez.

## 11.8. Implementación del sistema de eventos

Diseña eventos tipados y handlers según si son críticos o informativos. Por ejemplo, `tool.proposed` puede llamar a una política; `tool.completed` registra resultados; `run.finished` publica el veredicto. Los eventos críticos deben resolverse antes de avanzar; los informativos pueden enviarse a un colector sin autoridad sobre las acciones.

```json
{
  "type": "tool.completed",
  "runId": "run-017",
  "callId": "call-2",
  "tool": "run_project_check",
  "status": "failed",
  "durationMs": 310,
  "evidence": "artifact://run-017/check.json"
}
```

Los valores son ficticios. El formato debe incorporar marcas temporales, correlación y versión de esquema en un sistema real. Registra solo datos necesarios; argumentos y resultados pueden contener información sensible. Para observabilidad en producción puedes utilizar trazas y métricas compatibles con OpenTelemetry.

**Práctica:** implementa un handler de `before_tool` que devuelva una decisión; añade otro de `after_tool` que cuente llamadas. Comprueba que una excepción del handler crítico bloquea la acción y que un fallo de telemetría no altera los permisos.

## 11.9. Implementación de políticas y permisos

Separa política de identidad, validación de argumentos y aislamiento de recursos. El mini-harness autoriza exactamente `result.md`. Con un filesystem real, una lista de cadenas es insuficiente: hay que resolver rutas bajo una raíz, tratar enlaces y carreras, restringir el proceso, separar credenciales y limitar red. En sistemas empresariales, la identidad de la herramienta no debe tener permisos más amplios que la tarea salvo una necesidad explícita y controlada.

```mermaid
flowchart TD
A["Solicitud + identidad"] --> B["¿Contrato válido?"]
B -->|"No"| D["Denegar"]
B -->|"Sí"| C["¿Política permite?"]
C -->|"No"| D
C -->|"Requiere revisión"| E["Esperar aprobación específica"]
E -->|"Aprobada y vigente"| F["Executor en sandbox"]
C -->|"Sí"| F
F --> G["Servicio aplica su ACL"]
G --> H["Resultado auditado"]
```

Para aprobación humana, registra acción exacta, recurso, alcance, versión y expiración. Si cambia un argumento importante, invalida la aprobación previa. No conviertas una aprobación para una llamada en autorización permanente para cualquier llamada similar. La política y el sandbox deben ser administrados de forma que el agente no pueda debilitarlos.

**Práctica:** crea casos de lectura permitida, escritura prohibida, acción desconocida, petición que necesita aprobación y recurso fuera de ámbito. Verifica los efectos, no solo el mensaje devuelto. Las pruebas deben ejecutarse sobre un entorno ficticio y sin credenciales reales.

## 11.10. Incorporación de memoria y persistencia

Persiste el estado mínimo necesario para continuar: objetivo, contador, eventos, artefactos y estado de acciones. Para una práctica local, un archivo JSON con escritura atómica puede servir. En concurrencia, utiliza transacciones y control de revisiones. Protege registros críticos de escritura arbitraria por parte del agente.

```python
# Ejemplo de snapshot local; no es una base transaccional.
import json
from pathlib import Path
from dataclasses import asdict


def save_snapshot(path, state):
    p = Path(path)
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(asdict(state)), encoding="utf-8")
    tmp.replace(p)


def load_snapshot(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    return State(**data)
```

Este fragmento presupone rutas de almacenamiento confiables y un único escritor; no está diseñado para garantizar durabilidad frente a pérdida eléctrica ni manipulación del archivo. Valida el esquema y los campos al cargar. Para operaciones externas, añade un registro de intención/resultado y reconciliación, como vimos en 10.8. Nunca serialices tokens o secretos al estado de sesión.

## 11.11. Incorporación de mecanismos de validación

La aceptación del ejemplo verifica el contenido de un diccionario. Para tareas reales, separa al menos validación de contrato, de estado y de negocio. La primera comprueba forma y referencias; la segunda demuestra que el artefacto existe y pasó comprobaciones; la tercera verifica que satisface la intención. Cada capa debe declarar qué no demuestra.

| Validación | Ejemplo | Autoridad |
|---|---|---|
| Contrato | JSON con campos correctos | Harness |
| Estado | Diff y archivos realmente existentes | Executor / verificador |
| Calidad | Tests, tipos, guardas | Repository harness |
| Intención | Requisito correctamente implementado | Revisión y aceptación |
| Integración | PR aprobada y checks requeridos | Servidor de repositorio |

La combinación importa: un test verde no demuestra por sí solo que se cumple un requisito ambiguo. Un resultado de LLM no demuestra que la prueba se ejecutó. Y que el agente sea capaz de abrir una PR no significa que deba poder fusionarla. Mantén evidencia independiente y un criterio de escalado.

## 11.12. Construcción utilizando un SDK existente

Un SDK de agentes puede proporcionar el loop, el registro de herramientas, eventos, handoffs, permisos, sesión y otras funciones. Elige qué responsabilidades conserva tu aplicación. Por ejemplo, un servicio corporativo define objetivo, identidad, política de negocio y criterios; el SDK gestiona inferencia y herramientas; el entorno aislado ejecuta operaciones.

OpenAI diferencia su Agents SDK, ejecutado en tu aplicación, de la Agents API gestionada, y ofrece mecanismos para integrar sandboxes [R24, R25]. Claude Agent SDK permite reutilizar capacidades de Claude Code [R26]. Un SDK no elimina la necesidad de comprobar permisos, aislamiento, versiones y calidad. Empieza por una herramienta sin efectos y prueba la llamada; después incorpora edición, memoria y trazabilidad según necesidad.

```mermaid
flowchart LR
A["Aplicación: intención y autorización"] --> B["SDK / harness reutilizado"]
B --> C["Modelo"]
B --> D["Herramientas autorizadas"]
D --> E["Sandbox o API externa"]
B --> F["Eventos"]
F --> A
```

No escribas un segundo loop de herramientas alrededor de un SDK que ya lo gestiona. Construye un controlador externo de tarea que reciba su resultado, lo valide y decida si reanudar, reparar o escalar.

## 11.13. Configuración de un harness como Claude Code o Codex

Esta ruta es la principal del roadmap de agente de Harness Lab [L1]. El objetivo no es reimplementar una CLI, sino configurar el harness que ya contiene. Comienza en un repositorio de pruebas, revisa `AGENTS.md` y utiliza una configuración mínima. Comprueba la versión instalada y la documentación actual de cada evento. No copies reglas antiguas sin comprobar su semántica.

### Paso 1. Estructura común y específica

```text
harness-lab/
├── AGENTS.md                  # base común
├── CLAUDE.md                  # referencia a la base
├── .claude/
│   ├── settings.json          # permisos, hooks y ajustes
│   ├── skills/nueva-guarda/SKILL.md
│   └── agents/revisor.md      # rol de revisión
├── .codex/
│   └── config.toml            # configuración del proyecto
├── tools/hooks/               # scripts reutilizables
├── tools/guards/              # repository harness
└── docs/                      # conocimiento y especificaciones
```

Las rutas ilustran una posible organización; revisa la ubicación y el ámbito de configuración soportados por la versión de cada CLI. Los settings de usuario y empresa pueden aplicar reglas adicionales. No incluyas credenciales en el repositorio.

### Paso 2. Permisos y sandbox

En Claude Code, una configuración de ejemplo para limitar operaciones habituales podría declarar una lista de permisos para herramientas concretas y solicitar confirmación para otras. Este fragmento se debe revisar con la referencia de permisos [R27]. No constituye una allowlist completa ni bloquea todas las vías de escritura. Aplica aislamiento externo y no montes secretos.

```json
{
  "permissions": {
    "allow": ["Bash(git status)", "Bash(npm run check)"],
    "deny": ["Bash(git push *)", "Read(./.env)"]
  }
}
```

Prueba los permisos con archivos y credenciales ficticias. Permitir `npm run check` puede ejecutar código del workspace; evalúa su origen. Un agente podría tener herramientas alternativas que realicen efectos similares, por lo que la política debe cubrir recursos y no solo nombres. Consulta la configuración efectiva de sandbox y verifica el aislamiento con pruebas autorizadas.

Para Codex, la ejecución no interactiva documenta un sandbox de lectura por defecto y permite solicitar `workspace-write` cuando la tarea requiere cambios [R28]. Su documentación de diciembre de 2026 indica que el antiguo flag `--full-auto` ya no está soportado; comprueba el CLI instalado antes de ejecutar ejemplos antiguos. Para una revisión de solo lectura:

```bash
codex exec --sandbox read-only "Revisa el diff y sus pruebas"
```

La ejecución interactiva puede tener otras configuraciones y herramientas externas. No presupongas que las restricciones del sandbox cubren todos los servidores MCP o procesos fuera de él; aplica mínimo privilegio a las integraciones y confía únicamente en configuraciones revisadas. La documentación de seguridad y hooks está en [R19, R29].

Para fijar valores iniciales en Codex local, una configuración de ejemplo es:

```toml
# .codex/config.toml, si el proyecto es confiable
sandbox_mode = "workspace-write"
approval_policy = "on-request"
```

La opción `on-request` puede solicitar escalado; no garantiza ejecución desatendida ni reemplaza las políticas administradas [R34]. En modo CI usa un perfil específico de ejecución no interactiva y verifica que las acciones que requieren aprobación no se ejecuten sin autoridad.

En OpenCode V2, los permisos utilizan declaraciones de acción, recurso y efecto. Por ejemplo, una restricción de edición para un perfil de revisión puede expresarse así (fragmento de configuración, no un perfil completo):

```json
{
  "permissions": [
    {"action": "read", "resource": "src/**", "effect": "allow"},
    {"action": "edit", "resource": "*", "effect": "deny"}
  ]
}
```

El fragmento no bloquea por sí solo todos los efectos: revisa shell, MCP y políticas superiores. OpenCode V1 y V2 tienen diferencias de sintaxis; identifica tu versión y usa la documentación de migración [R10, R30].

### Paso 3. Hook de feedback

Ejemplo de configuración de Claude Code en `.claude/settings.json` para invocar un script en `Stop`. El mismo script de comprobación puede reutilizarse en Codex con un adaptador de entrada y salida diferente. Revisa las condiciones y semántica de fallo de la documentación [R18, R19].

```json
{
  "hooks": {
    "Stop": [{
      "hooks": [{
        "type": "command",
        "command": "node tools/hooks/check-before-stop.mjs"
      }]
    }]
  }
}
```

```javascript
// Ejemplo para Linux o WSL, desde una copia local de confianza.
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

function resumir(canal, valor) {
  // Lista de diagnósticos permitidos para esta práctica.
  // Los demás mensajes quedan fuera del contexto del modelo.
  const lineas = String(valor ?? '').split(/\r?\n/)
  const texto = lineas.flatMap(linea => {
    if (/G-LAYERS.*(?:infracción|forbidden|src\/infra)/i.test(linea))
      return ['G-LAYERS · revisar dependencia']
    if (/Se esperaban 666 céntimos/.test(linea))
      return ['Se esperaban 666 céntimos']
    if (/^(npm warn|Aviso de npm)/i.test(linea)) return ['Aviso de npm']
    if (/^\s*(FAIL|AssertionError)\b/.test(linea)) return ['Fallo de prueba']
    return []
  })
  const unicos = [...new Set(texto)].join(' · ')
  return canal + ' · ' + (unicos.slice(-800) || 'sin diagnóstico permitido')
}

let event
try { event = JSON.parse(readFileSync(0, 'utf8')) } catch {}
if (!event || event.hook_event_name !== 'Stop' ||
    typeof event.stop_hook_active !== 'boolean') {
  console.error('ERROR · evento Stop incompleto')
  process.exit(0) // La validación exterior sigue siendo obligatoria.
}
const r = spawnSync('npm', ['run', 'check'], {
  encoding: 'utf8', timeout: 60000, maxBuffer: 1024 * 1024
})
if (r.error || r.signal || r.status == null) {
  const causa = r.error?.code === 'ETIMEDOUT'
    ? 'plazo agotado' : (r.error?.code || r.signal || 'sin estado')
  console.error('ERROR · comprobación interrumpida', causa)
  process.exit(0)
}
if (r.status === 0) process.exit(0)
console.error('FAIL · comprobación no superada')
console.error(resumir('stdout', r.stdout))
console.error(resumir('stderr', r.stderr))
process.exit(event.stop_hook_active ? 0 : 2)
```

El ejemplo solicita como máximo una continuación de Stop por esta vía. Solo comparte mensajes previstos y no imprime las salidas completas. Una salida distinta de cero de npm exige diagnóstico. Por sí sola no distingue una aserción fallida de cualquier otro fallo del script. Un error de arranque, una señal o un tiempo agotado interrumpen la comprobación.

El código cero del hook permite cerrar el turno. Tampoco garantiza que el producto muestre stderr al agente. La decisión de entrega depende de una comprobación independiente con evidencia positiva y vigente. Si se pierde el registro del hook, ese control exterior sigue siendo necesario. El ejemplo se ensaya con entradas simuladas, sin instalarlo en Claude Code. Antes de adaptarlo comprueba el formato de [Stop en tu versión](https://code.claude.com/docs/en/hooks) y la política de ejecución de la máquina.

### Paso 4. Skills y subagentes

Define una skill pequeña con nombre y descripción precisa para el procedimiento de guardas, como vimos en 7.6. Añade un revisor de solo lectura. En Claude Code, un perfil en Markdown puede declarar nombre, descripción, herramientas y modelo, según su versión. Su misión debe limitarse a revisar evidencia, sin aprobar integración.

```markdown
---
name: revisor
description: Revisa un diff contra requisitos y reglas del proyecto.
tools: Read, Grep, Glob
---
Revisa en solo lectura. Devuelve hallazgos con archivo, motivo y evidencia.
No modifiques ficheros ni autorices integración.
```

Comprueba que el agente tiene efectivamente las herramientas previstas. En Codex y OpenCode existen mecanismos de configuración de agentes, pero sus campos y permisos no son intercambiables. Evalúa el rol con diffs que contienen defectos conocidos y compara con una revisión sin subagente.

### Paso 5. Automatización headless

`claude -p` y `codex exec` permiten ejecutar un agente desde scripts. Para automatización, fija la versión, el entorno, el presupuesto, la política y la salida esperada; captura eventos y códigos de salida. La documentación de Claude Code incluye opciones y consideraciones específicas de permisos en modo no interactivo [R26]; no asumas que omitir un flag equivale a aprobación segura.

```bash
# Solo en un entorno aislado y configurado para lectura.
claude -p "Resume el diff y señala riesgos verificables" \
  --output-format json
```

No ejecutes un agente de escritura con credenciales de despliegue o merge. Si necesita publicar una PR, es preferible que una etapa separada y autorizada valide el diff y utilice una identidad de alcance mínimo. La aplicación conserva el resultado y no confía únicamente en el JSON del agente.

### Comparación de configuraciones

| Aspecto | Claude Code | Codex | OpenCode |
|---|---|---|---|
| Instrucciones | `CLAUDE.md` e importaciones | `AGENTS.md` y overrides | Reglas/instrucciones según versión |
| Skills | `SKILL.md`, ámbitos documentados | Skills compatibles con runtime | Skills y permisos específicos |
| Hooks | Eventos documentados en settings | Hooks con revisión de confianza | Plugins y extensiones según versión |
| Permisos | Allow/ask/deny y configuración | Sandbox, aprobaciones y políticas | Permisos por agente y recurso |
| Automatización | `claude -p` / Agent SDK | `codex exec` / SDK / App Server | CLI y API según versión |

No se trata de declarar un ganador. Elige el que permita satisfacer tus requisitos y demostrar sus garantías. OpenCode tiene cambios entre generaciones de configuración, por lo que hay que consultar su esquema y la documentación de migración [R10, R30].

## 11.14. Construir frente a reutilizar un harness

| Alternativa | Cuándo conviene | Coste / riesgo |
|---|---|---|
| Configurar una CLI existente | Coding agent estándar, equipo pequeño | Menor desarrollo; dependencia de convenciones del producto |
| Integrar SDK o runtime abierto | Plataforma propia con control del flujo | Integración y mantenimiento de adaptadores |
| Harness gestionado | Necesidad de reducir operación de infraestructura | Dependencia del servicio, control y requisitos de datos |
| Construcción propia | Requisitos especiales no cubiertos, investigación | Mayor responsabilidad de seguridad, fiabilidad y evaluación |

El aprendizaje de construir un loop mínimo es valioso aunque el producto final reutilice un runtime. Permite entender qué hace el SDK, detectar huecos y evitar duplicar mecanismos. No confundas poder implementar un loop en unas líneas con poder operar un sistema seguro y recuperable en producción.

<a id="caso-11"></a>

### Probar antes de construir otro runtime

Toma una tarea común, localizar una prueba de saldos y explicar qué caso falta. En la ruta de configuración, abre una sesión de lectura sobre una copia de estudio. Registra el producto, su versión, la revisión de entrada y los comandos disponibles. Comprueba con un recurso de prueba sin valor que el modo de lectura impide una escritura y que el contenido permanece igual. Si la sesión únicamente decide evitar la acción, la capacidad efectiva queda sin demostrar.

En la ruta de implementación, ejecuta el modelo determinista de §11.5 y añade una herramienta de consulta sin escritura. Ahora puedes forzar una solicitud improcedente y observar la respuesta de la política. El diccionario simulado permite probar el controlador. El aislamiento del sistema operativo requiere otra prueba.

**Criterio de inversión.** Si puedes obtener la evidencia necesaria mediante la configuración del producto y una comprobación externa, mide el coste de mantener una implementación propia antes de adoptarla. Si necesitas reanudar una operación con identidad de negocio tras una caída, determina primero qué componente debe ser propietario de ese estado. Puede bastar un servicio que coordine el runtime existente.

## 11.15. Evolución de un harness mínimo a uno de producción

Construye de forma incremental y exige evidencia antes de ampliar autonomía. El camino típico es: loop y contratos con simulador, herramientas reales de lectura, políticas, entorno de escritura aislado, validación independiente, persistencia, observabilidad, automatización y evaluación continua. Cada fase añade una capacidad y una prueba de control.

```mermaid
flowchart TD
A["1 Simulador y contratos"] --> B["2 Herramientas de lectura"]
B --> C["3 Políticas y sandbox"]
C --> D["4 Escritura + validación"]
D --> E["5 Estado y recuperación"]
E --> F["6 Automatización acotada"]
F --> G["7 Evals y operación"]
```

El ciclo de mejora descrito por OpenAI en mayo de 2026 vincula trazas, evaluaciones y cambios del harness [R31]. Antes de producción: define SLOs y límites, revisa credenciales, modela amenazas, prueba cancelación y recuperación, audita accesos, verifica retención de datos, fija versiones, evalúa regresiones y establece respuesta ante incidentes. Un cambio de modelo, política o herramienta es un cambio del sistema, no una actualización trivial. Si la nueva capacidad no mejora resultados o introduce riesgo desproporcionado, no la actives.

# Caso integrado: de una issue a una entrega verificable

Imagina la tarea «añadir `GET /version` a Cuentas claras y una prueba que verifique su respuesta». No presupone que el endpoint falte realmente en el repositorio actual: es un ejercicio reproducible sobre un commit de laboratorio preparado.

```mermaid
flowchart TD
A["Issue + criterios de aceptación"] --> B["Preparar worktree e identidad"]
B --> C["Agent harness: contexto e instrucciones"]
C --> D["Modelo propone leer / editar / probar"]
D --> E["Política + sandbox + herramientas"]
E --> F["Observación registrada"]
F --> C
D -->|"Propone finalizar"| G["Check independiente"]
G -->|"Falla, presupuesto disponible"| C
G -->|"Pasa"| H["Entregar diff + informe"]
H --> I["Pull request y reglas del servidor"]
G -->|"Falla, sin presupuesto"| J["Escalar con evidencia"]
```

### Descripción del flujo

| Fase | Artefacto | Responsable |
|---|---|---|
| Preparación | Objetivo, base, policy y límites | Controlador de tarea |
| Lectura | Rutas y convenciones verificadas | Modelo + herramientas |
| Implementación | Diff acotado y prueba | Agente en workspace |
| Feedback | Resultado de test/guarda | Verificador y hooks |
| Cierre | Estado y evidencia | Runtime |
| Integración | PR, checks y aprobación | Repository harness / humanos |

La separación de responsabilidades evita que el agente se convierta en su propio juez. Si el agente intenta modificar el check para pasar, la protección de ficheros y la revisión independiente deben impedir que el cambio se integre. Si la tarea agota presupuesto, se entrega evidencia parcial con veredicto fallido. Si se interrumpe una sesión, el controlador persiste progreso y la siguiente sesión reconcilia el workspace antes de actuar.

### Diseño de la práctica en Harness Lab

1. Ejecuta las seis pruebas del mini-harness sin proveedor de modelos.
2. Configura instrucciones mínimas para una tarea de lectura en una copia de pruebas.
3. Añade una skill y verifica cuándo se carga, incluyendo una tarea no relacionada.
4. Incorpora un hook determinista que llama al check y prueba un fallo y su reparación.
5. Configura un revisor de lectura; usa un diff con un defecto conocido.
6. Registra una sesión interrumpida y reanúdala usando un handoff explícito.
7. Lanza una tarea en modo headless con entorno aislado y conserva resultados.
8. Repite una tarea de referencia con y sin una extensión del harness; compara resultado, coste, latencia y bloqueos.

La práctica no modifica automáticamente el repositorio del usuario. Mantén estos experimentos en ramas o repositorios de pruebas y solicita revisión para cambios de política o guardas.

# Autoevaluación final

Intenta responder antes de leer las soluciones. Las preguntas están orientadas a razonamiento de arquitectura y no a memorizar nombres de flags.

## Preguntas

1. ¿Por qué un modelo que soporta function calling no constituye por sí mismo un agente con herramientas reales?
2. ¿En qué se diferencian model adapter, tool registry y executor?
3. ¿Qué diferencia hay entre permiso de acción y sandbox?
4. ¿Qué debe ocurrir cuando un modelo emite `final` pero no cumple la aceptación?
5. ¿Cuándo un timeout de escritura puede ser más peligroso que uno de lectura?
6. ¿Por qué un worktree no es un sandbox?
7. ¿Qué clase de regla pondrías en `AGENTS.md` y cuál exigiría un control externo?
8. ¿Qué aporta una skill respecto de una herramienta?
9. ¿Qué problema resuelve MCP y qué problema no resuelve?
10. ¿Qué ocurre si un hook posterior detecta una acción prohibida?
11. ¿Cómo evitarías un bucle de reparación infinito?
12. ¿Qué diferencia hay entre compactación y offloading?
13. ¿Cómo mantendrías una regla crítica cuando el catálogo de herramientas usa carga diferida?
14. ¿Cuándo utilizarías búsqueda exacta en vez de semántica?
15. ¿Qué distingue el estado de sesión del estado de tarea?
16. ¿Por qué un checkpoint no garantiza que puedas deshacer un efecto externo?
17. ¿Qué riesgo tiene la consolidación automática de memoria?
18. ¿Cómo probarías que un agente revisor aporta valor?
19. ¿Cuándo conviene reutilizar un runtime y no construir uno propio?
20. ¿Qué evidencia exigirías antes de permitir que un agente publique una PR?

## Soluciones razonadas

1. El modelo propone acciones. El runtime necesita resolver contratos, validar argumentos, autorizar, ejecutar y devolver observaciones. Sin esas piezas, no hay garantía de efectos en el entorno.
2. El adapter traduce la API del modelo; el registry cataloga capacidades y esquemas; el executor aplica contrato y política y realiza la operación. Separarlos facilita pruebas y portabilidad.
3. El permiso evalúa si una acción está autorizada; el sandbox limita efectos técnicos del proceso. Ambos se complementan y no sustituyen permisos del servicio externo.
4. El harness verifica la aceptación, devuelve feedback si queda presupuesto y existe una reparación legítima, o termina con fallo explícito. No marca éxito por el mensaje final.
5. La escritura puede haber tenido efecto aunque se haya perdido la respuesta. Hay que reconciliar el estado o utilizar idempotencia antes de reintentar.
6. Git worktree separa copias y ramas. No restringe por sí mismo el acceso del proceso a archivos del host, red o credenciales.
7. Convenciones y navegación en `AGENTS.md`; prohibiciones críticas, como impedir la integración de cambios de guardas no autorizados, requieren permisos, sandbox y controles del servidor.
8. La skill aporta el procedimiento y referencias para resolver una clase de tareas; la herramienta ejecuta una operación concreta. Una skill no concede acceso por existir.
9. MCP normaliza la comunicación con herramientas y recursos externos. No garantiza por sí mismo que una herramienta sea segura, que su servidor tenga permisos mínimos ni que el resultado sea correcto.
10. El efecto ya ocurrió. El hook puede registrar, alertar o activar recuperación, pero un control preventivo debería haber autorizado antes de ejecutar.
11. Limita vueltas, coste, tiempo y llamadas; detecta falta de progreso; conserva evidencia; termina con fallo si no se puede reparar. No desactives la validación para lograr verde.
12. Compactación reemplaza una parte del historial por una representación más breve; offloading guarda información voluminosa fuera del contexto y recupera lo relevante mediante referencias.
13. Mantén la política en el punto de autorización y las restricciones esenciales en contexto confiable. No dependas de que el modelo cargue una skill para cumplir una prohibición.
14. Para símbolos, identificadores, cadenas o reglas que requieren exhaustividad; una búsqueda semántica puede complementar consultas conceptuales, pero no garantiza encontrar todos los casos.
15. Session State describe ejecución e interacción técnica; Task State describe objetivo, dependencias, progreso y aceptación. Puede sobrevivir a varias sesiones y proveedores.
16. Restaurar archivos locales no retira mensajes, commits publicados u otras mutaciones. Reconciliación e idempotencia son necesarias.
17. Puede promover una experiencia falsa a conocimiento permanente, retener información innecesaria o elevar datos a instrucciones. Requiere procedencia, ámbito, verificación y retención.
18. Usa un banco de diffs con defectos conocidos y cambios correctos. Mide detecciones, falsos positivos, coste, latencia y efectos en éxito final; compara con una línea base.
19. Cuando sus capacidades cubren los requisitos y las políticas se pueden demostrar. Construir desde cero se justifica si existe una necesidad concreta de control o investigación que el runtime reutilizable no satisface.
20. Diff sobre base correcta, criterios satisfechos, check independiente, ausencia de cambios fuera de alcance, estado y artefactos válidos, autorización de la publicación y reglas del servidor que impidan el merge no autorizado.

# Glosario técnico

| Término | Significado |
|---|---|
| Agent Runtime | Infraestructura en ejecución que sostiene sesiones, loop y recursos |
| Agent Loop | Ciclo de inferencia, acción y observación bajo límites |
| Model Adapter | Traduce contratos internos a la API de un modelo |
| Tool Registry | Catálogo de herramientas, esquemas y capacidades |
| Tool Executor | Componente que valida, autoriza y ejecuta operaciones |
| Policy Engine | Evalúa autorización, restricciones y condiciones |
| Sandbox | Entorno con límites técnicos de recursos y efectos |
| Hook | Handler que se ejecuta en un evento del ciclo de vida |
| Tool calling | Propuesta estructurada de invocación de una herramienta |
| Structured Outputs | Resultado ajustado a un esquema, sin garantía semántica automática |
| Agent Skill | Paquete de instrucciones y recursos procedimentales |
| MCP | Protocolo abierto de integración de contexto y herramientas |
| Progressive Disclosure | Carga de información en niveles según necesidad |
| Context Assembly | Construcción de la entrada para la siguiente inferencia |
| Context Retrieval | Selección y recuperación de información relevante |
| Context Compaction | Reducción del historial representado al modelo |
| Context Offloading | Almacenamiento externo de información y recuperación selectiva |
| Prompt Caching | Reutilización de procesamiento de entradas repetidas según proveedor |
| Session State | Estado técnico de interacción y ejecución |
| Task State | Estado operativo de una tarea y sus criterios de aceptación |
| Checkpoint | Punto persistido de recuperación, no necesariamente reversible |
| Handoff | Transferencia explícita de información y responsabilidad |
| Dreaming | Término de investigación para reorganización posterior de memoria |
| ReAct | Patrón iterativo de decisión, acción y observación |
| Idempotencia | Repetir una operación sin duplicar el efecto previsto |
| Reconciliación | Comprobar el estado real tras un resultado incierto |
| Headless | Ejecución sin una interfaz interactiva |
| Eval | Evaluación de comportamiento mediante casos y criterios definidos |

# Bibliografía y documentación

Las fuentes primarias se consultaron el 11 de diciembre de 2026. Las páginas de documentación son dinámicas; vuelve a consultarlas antes de copiar una configuración. Los artículos de fabricantes describen sus sistemas y experimentos, no garantizan la misma mejora en cualquier entorno. Los diagramas y ejemplos del manual son propios.

- [R1] OpenAI, [Unrolling the Codex agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/), 23 ene. 2026. Runtime y protocolo de inferencia.
- [R2] OpenAI, [Unlocking the Codex harness: how we built the App Server](https://openai.com/index/unlocking-the-codex-harness/), 4 feb. 2026. Integración del runtime.
- [R3] Anthropic, [Scaling Managed Agents with stable interfaces](https://www.anthropic.com/research/managed-agents), 8 abr. 2026. Desacoplamiento de sesión, harness y sandbox.
- [R4] OpenAI, [Inside the Codex sandbox](https://openai.com/index/inside-the-codex-sandbox/), nov. 2026. Aislamiento.
- [R5] Anthropic, [How tool use works](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works). Referencia de tool calling.
- [R6] OpenAI, [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/), 11 feb. 2026. Feedback e ingeniería agent-first.
- [R7] Claude Code, [Settings files and precedence](https://code.claude.com/docs/en/settings). Resolución de configuración.
- [R8] OpenAI, [Custom instructions with AGENTS.md](https://developers.openai.com/codex/guides/agents-md). Descubrimiento de instrucciones.
- [R9] Claude Code, [How Claude remembers your project](https://code.claude.com/docs/en/memory). Instrucciones y memoria.
- [R10] OpenCode, [Agents](https://opencode.ai/docs/agents) y [Permissions](https://opencode.ai/docs/permissions/). Roles y permisos.
- [R11] Anthropic, [Writing effective tools for AI agents](https://www.anthropic.com/research/writing-tools-for-agents), 11 sep. 2025. Diseño y evaluación de herramientas.
- [R12] Agent Skills, [Specification](https://agentskills.io/specification). Formato abierto de skills.
- [R13] Claude Code, [Extend Claude with skills](https://code.claude.com/docs/en/skills). Configuración específica de skills.
- [R14] OpenAI, [Plugin architecture](https://developers.openai.com/plugins/concepts/plugins). Paquetes y extensibilidad.
- [R15] Model Context Protocol, [Specification, revisión 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28). Protocolo abierto.
- [R16] Anthropic, [Manage tool context](https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context). Carga y gestión de herramientas.
- [R17] Anthropic, [Programmatic tool calling](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling). Composición de herramientas.
- [R18] Claude Code, [Hooks reference](https://code.claude.com/docs/en/hooks). Eventos y contratos de handlers.
- [R19] OpenAI, [Codex hooks](https://developers.openai.com/codex/hooks). Eventos y confianza de hooks.
- [R20] Anthropic, [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents), 29 sep. 2025. Contexto y recuperación.
- [R21] Anthropic, [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents), 26 nov. 2025. Continuidad.
- [R22] Anthropic, [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps), 24 mar. 2026. Sesiones y artefactos.
- [R23] Anthropic, [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory), 6 nov. 2026. Memoria y dreaming, investigación.
- [R24] OpenAI, [The next evolution of the Agents SDK](https://openai.com/index/the-next-evolution-of-the-agents-sdk/), 15 abr. 2026. Harness y sandboxes.
- [R25] OpenAI, [Agents SDK](https://developers.openai.com/api/docs/guides/agents/sdk) y [Agents API architecture](https://developers.openai.com/api/docs/guides/agents-api/architecture). SDK frente a servicio gestionado.
- [R26] Claude Code, [Run Claude Code programmatically](https://code.claude.com/docs/en/headless). CLI y Agent SDK.
- [R27] Claude Code, [Configure permissions](https://code.claude.com/docs/en/permissions). Semántica de permisos.
- [R28] OpenAI, [Non-interactive mode](https://developers.openai.com/codex/noninteractive). Ejecución `codex exec`.
- [R29] OpenAI, [Codex security](https://developers.openai.com/codex/security). Aislamiento y aprobaciones.
- [R30] OpenCode, [Config](https://opencode.ai/docs/config/). Esquemas y configuración.
- [R31] OpenAI, [Build an Agent Improvement Loop with Traces, Evals, and Codex](https://developers.openai.com/cookbook/examples/agents_sdk/agent_improvement_loop), 12 may. 2026. Mejora mediante evidencia.
- [R32] Anthropic, [Building effective agents](https://www.anthropic.com/research/building-effective-agents), 19 dic. 2024. Fundamentos de workflows y agentes.
- [R33] Yao et al., [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629), 2022; ICLR 2023. Patrón original.
- [R34] OpenAI, [Config basics](https://learn.chatgpt.com/docs/config-file/config-basic). Configuración local y políticas administradas.
- [L1] Roadmap · Construir un harness de agente, 1 dic. 2026. Material local de Harness Lab.

**Siguiente volumen:** Patrones y arquitecturas de agentes. Se desarrollarán routers, coordinadores, orquestadores, workers, supervisores y patrones de validación, así como el diseño y evaluación de sistemas multiagente.
