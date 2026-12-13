# Harness Engineering — Volumen 07: AI Software Factory

> Harness Lab · Edición 2.0 · 13 de diciembre de 2026

[Ruta de estudio](../README.md) · [PDF](Harness_Engineering_Volumen_07_AI_Software_Factory.pdf) · [Unidad 08](../v2/08.md) · [Repaso](../../auditoria-formacion/repaso-07.md) · [Laboratorio ZIP](Harness_Engineering_Volumen_07_Laboratorio.zip)

**Cómo utilizar esta edición.** Escribe una primera respuesta a la pregunta de cada capítulo. Busca después el caso resuelto y contrasta tu criterio con el de la práctica. [Guía de ejecución](../v2/practicas/README.md) · [Cuaderno](../v2/cuaderno.md).

## Guía de estudio

Una fábrica de software agéntica no nace al conectar cinco agentes a un repositorio. Nace al convertir una intención de negocio en un proceso de ingeniería repetible, auditable y capaz de entregar cambios verificables. En ese proceso, los agentes aportan capacidad de análisis y ejecución; la plataforma conserva la autoridad sobre el estado, los permisos, los presupuestos y las decisiones de integración. Una fábrica puede utilizar un único agente y seguir siendo una fábrica; un equipo de veinte agentes puede no serlo.

Los seis primeros volúmenes aportan los fundamentos: runtime y loop, patrones de coordinación, harness de repositorio, evaluación y seguridad, y selección tecnológica. Aquí se ensamblan esas piezas. La [defensa final](../v2/reto/README.md) integra los siete volúmenes con un cambio verificable de Cuentas claras. En este volumen se incluye un laboratorio autónomo, sin API de modelos, que demuestra la lógica de control entre fases y la separación de autoría, verificación e integración.

**Objetivos.** Al terminar podrás dibujar una arquitectura de referencia, definir contratos de tareas y evidencias, diseñar una cadena de desarrollo y otra de migración, decidir dónde situar las puertas de calidad y las aprobaciones, gestionar la recuperación y los presupuestos, y estimar el valor económico de una fábrica sin confundir generación de código con software aceptado.

**Cómo estudiar.** Comienza por el capítulo 32 y dibuja los dos planos sin mirar. En el 33 sigue un requisito de extremo a extremo. En el 34 identifica qué componente tiene autoridad para cambiar el estado y dónde se verifican los artefactos. En el 35 aplica el razonamiento a una migración empresarial. Después ejecuta el laboratorio, introduce errores y explica por qué las puertas los rechazan. La arquitectura de referencia no es una receta de productos ni un estándar universal.

**Criterio editorial.** Referencias [R1]–[R22] al final, consultadas el 12 de diciembre de 2026. Las publicaciones de ingeniería de fabricantes describen sus propios entornos; los textos de industria de diciembre de 2026 son perspectivas emergentes, no evidencia causal ni certificación de una arquitectura. Los contratos, niveles de madurez, cifras, diagramas y casos de este manual son propuestas didácticas propias. El caso Cuentas claras adapta los roadmaps de Harness Lab; no certifica que sus fases estén implantadas. El caso legacy es ficticio, sin datos ni documentación confidencial. El laboratorio local simula identidades, ejecución, revisiones y almacenes; no pretende ser una plataforma segura de producción.

```mermaid
flowchart TD
u["Intención / ticket / especificación"]
c["Control plane: estado y decisiones"]
e["Execution plane: agentes y entornos"]
v["Verificación independiente"]
g["Gate de integración"]
k["Conocimiento y observabilidad"]
u --> c
c --> e
e --> v
v --> c
c --> g
g --> k
k --> c
```

*Figura 1. Visión de conjunto: el resultado de un agente es una propuesta de cambio, no una autorización de integración.*

## Índice de capítulos

- [32. Arquitectura de una AI Software Factory](#32-arquitectura-de-una-ai-software-factory)
- [33. Ciclo de vida y workflows de desarrollo](#33-ciclo-de-vida-y-workflows-de-desarrollo)
- [34. Integración de harnesses y operación a escala](#34-integración-de-harnesses-y-operación-a-escala)
- [35. Aplicaciones empresariales, adopción y retorno](#35-aplicaciones-empresariales-adopción-y-retorno)
- [Anexo A. Caso integrado: de Cuentas claras a una fábrica mínima](#anexo-a-caso-integrado-de-cuentas-claras-a-una-fábrica-mínima)
- [Anexo B. Laboratorio ejecutable: mini Software Factory](#anexo-b-laboratorio-ejecutable-mini-software-factory)
- [Anexo C. Caso de arquitectura empresarial: migrar una aplicación Java/JSP](#anexo-c-caso-de-arquitectura-empresarial-migrar-una-aplicación-javajsp)
- [Anexo D. Autoevaluación con soluciones razonadas](#anexo-d-autoevaluación-con-soluciones-razonadas)
- [Anexo E. Glosario técnico](#anexo-e-glosario-técnico)
- [Bibliografía y referencias](#bibliografía-y-referencias)

# 32. Arquitectura de una AI Software Factory

**Cinco agentes dejan informes en una carpeta compartida. Tras un reinicio, ¿quién puede determinar si aún corresponde integrar?** [Unidad 08](../v2/08.md) · [Caso resuelto](#caso-32)

## 32.1. Qué es una AI Software Factory

Una **AI Software Factory** establece un proceso repetible para convertir un encargo en un resultado verificable. Combina agentes, programas convencionales y decisiones humanas mediante reglas versionadas. El primer paso es definir la entrega. Para una petición de análisis podría bastar un inventario con evidencias. Una migración puede exigir demostrar equivalencia funcional y obtener una aprobación. Una PR preparada para revisión y un despliegue confirmado corresponden a contratos de cierre distintos.

El concepto conecta con platform engineering: una plataforma ofrece caminos preferentes y servicios compartidos para que equipos distintos no reinventen sus mecanismos de ejecución y entrega. La diferencia es que ahora la plataforma debe prestar esos servicios también a actores no deterministas. Un agente puede leer instrucciones de manera incorrecta, elegir herramientas diferentes en dos ejecuciones o producir una solución plausible que no preserve un requisito. Por eso se necesita una infraestructura que traduzca esas acciones en resultados inspeccionables.

| Elemento | Pregunta que responde | Ejemplo |
| --- | --- | --- |
| Entrada | ¿Qué trabajo se solicita? | Añadir consulta de saldo por grupo |
| Proceso | ¿Cómo se gobierna el trabajo? | Especificación, plan, implementación, validación |
| Ejecución | ¿Quién realiza las acciones? | Worker con agente y entorno aislado |
| Evidencia | ¿Cómo sabemos si funciona? | Contrato HTTP, tests, diff y trazas |
| Autoridad | ¿Quién acepta el resultado? | Política de integración y dueño del producto |
| Aprendizaje | ¿Qué cambia tras observar un fallo? | Fixture nuevo o documentación corregida |

No existe una definición normativa única de AI Software Factory. Algunas publicaciones recientes la asocian a un alto grado de autonomía de plataformas agénticas [R1]; otras al proceso de entrega asistido de principio a fin [R2]. En R1 y R2 solo se ha podido consultar el resultado indexado, no el artículo completo. La definición que adoptamos es deliberadamente operacional: una fábrica tiene un contrato observable de entrega y mecanismos para mantenerlo. Ni un IDE con un asistente potente ni una red de agentes comunicándose demuestran por sí mismos esa propiedad.

**Ejemplo de frontera.** Un desarrollador pide al asistente que arregle un fallo, ejecuta tests manualmente y crea un PR. Tiene un flujo asistido. Si la organización registra el encargo, selecciona un workflow, crea un entorno limpio, valida criterios específicos, aplica la política de revisión y conserva la evidencia asociada al commit, dispone de una cadena reutilizable. Puede mantener la revisión humana en todos los cambios sin dejar de ser una fábrica.

## 32.2. Diferencias con asistentes, agentes y CI/CD tradicionales

Un asistente de programación ofrece interacción con el desarrollador. Un coding agent puede realizar acciones autónomas sobre el código dentro de su harness. La CI/CD automatiza la construcción, validación y entrega de cambios según reglas. La fábrica integra estas capacidades en un ciclo más amplio: recibe trabajo antes de que exista un commit y conserva el contexto de la intención hasta después de la integración.

| Dimensión | Asistente de IDE | Coding agent | CI/CD | Fábrica agéntica |
| --- | --- | --- | --- | --- |
| Entrada habitual | Pregunta local | Objetivo de tarea | Commit / PR | Encargo con criterios |
| Estado | Conversación | Sesión del agente | Ejecución de pipeline | Encargo, tareas y evidencias |
| Decisiones | Desarrollador | Modelo + harness | Reglas programadas | Política y workflow + agentes |
| Resultado | Sugerencia | Artefacto candidato | Veredicto / paquete | Entrega trazable |
| Alcance | Actividad individual | Tarea técnica | Desde cambios existentes | Desde intención a entrega |

La experiencia de ingeniería publicada por OpenAI [R3] muestra el valor de preparar repositorios y feedback para los agentes. Los trabajos de Anthropic sobre sesiones largas [R4] aportan ejemplos de progreso incremental y separación de funciones. Son experiencias concretas, no una prueba de que una arquitectura idéntica funcione en cualquier organización.

La fábrica no sustituye automáticamente la CI/CD. Un sistema agéntico que construye un pipeline ad hoc para cada encargo aumenta el riesgo de controles inconsistentes. Conviene reutilizar los checks establecidos, añadir comprobaciones ligadas al encargo y mantener el veredicto de integración fuera de la capacidad de escritura del worker. La CI existente es una ventaja: representa conocimiento ejecutable acumulado durante años.

La diferencia importante frente a un RPA tradicional es que parte de la ejecución necesita juicio semántico. Clasificar una historia ambigua o reconstruir una regla de negocio a partir de código puede requerir un modelo; decidir si un artefacto tiene el hash esperado no. Cuanto más objetiva sea una transición, menos justificación tiene delegarla a un modelo.

**Regla de diseño.** Utilizar programación convencional para garantías y coordinación repetible; reservar agentes para búsqueda, razonamiento, generación y adaptación cuando su incertidumbre sea útil y manejable.

## 32.3. Control plane y execution plane

El control plane representa la autoridad sobre el proceso. Conserva el registro de encargos, las versiones de workflows y políticas, las colas, los presupuestos, las concesiones de ejecución y los resultados de gates. El execution plane ejecuta el trabajo: runtimes de agentes, contenedores, sandboxes, builders, herramientas y entornos de prueba. Esta separación es una propiedad de autoridad y confianza, no necesariamente una separación física en dos clústeres.

```mermaid
flowchart TD
api["API de encargos / portal"]
wf["Control plane: workflow y scheduler"]
p["Políticas / aprobación / presupuesto"]
s["Estado durable y registro de eventos"]
q["Cola de tareas con leases"]
w["Execution plane: workers aislados"]
a["Agent harness y tools"]
r["Artefacto candidato"]
v["Verificador de confianza"]
api --> wf
p --> wf
wf --> s
wf --> q
q --> w
w --> a
a --> r
r --> v
v --> wf
```

*Figura 2. El plano de ejecución produce artefactos y observaciones; el plano de control decide el avance basándose en evidencias.*

El control plane puede empezar como un script con una base de datos. Para tareas concurrentes, workers remotos o esperas de horas y días, se vuelve útil un motor durable. Temporal, por ejemplo, registra el historial de ejecución del workflow y permite recuperar su progreso [R8]. No es obligatorio adoptar Temporal: SQLite, una máquina de estados y un runner único pueden ser suficientes en un laboratorio. Al pasar a múltiples escritores se necesitan transacciones, leases, control de concurrencia y recuperación robusta.

El plano de ejecución no debe poder editar el registro de aprobaciones ni la política que evalúa su resultado. Si la fábrica dispone de una API de cambio de estado, el worker puede enviar `task_result`; no puede enviar `approve_my_task` con autoridad sobre sí mismo. La transición debe comprobar tarea, intento, lease, revisión y evidencia.

Un tercer espacio lógico, el plano de datos, puede compartir almacenes de código, artefactos, conocimiento y telemetría. Debe conservar aislamiento por tenant y ACL. Separarlo conceptualmente facilita reconocer que el permiso para leer un repositorio no implica acceso a trazas de otros equipos. La arquitectura de componentes separados de agentes gestionados de Anthropic [R5] ilustra la utilidad de desacoplar sesión, harness y sandbox; nuestro control plane añade autoridad sobre el ciclo de entrega y no equivale al harness de inferencia.

<a id="caso-32"></a>

### El controlador que puedes reconstruir después de una caída

El plano de control necesita una respuesta inequívoca a tres preguntas. Qué encargo está vigente, qué candidato se está juzgando y quién puede ordenar el siguiente efecto. Para una fábrica pequeña basta empezar con una tabla de encargos, un registro de eventos y referencias a artefactos conservados fuera de la sesión.

| Dato | Para qué sirve | Qué sería peligroso inferir |
|---|---|---|
| Estado REVIEW | Indica qué decisión queda pendiente | Que la revisión ya fue favorable |
| Huella del candidato | Permite reconocer los mismos bytes | Que satisfacen el requisito |
| Informe de pruebas | Relaciona resultado, versión y criterio | Que concede autorización de integración |
| Aprobación vigente | Registra una decisión sobre el candidato | Que la base sigue siendo la misma |

**Ejercicio de recuperación.** Elimina de la escena la conversación de los agentes. Si no puedes decidir con los registros, el proceso depende de una memoria que puede desaparecer. Si sí puedes, identifica el dato mínimo que invalidaría la siguiente acción.

## 32.4. Orquestador: quién toma las decisiones

El orquestador es el componente que dirige un encargo: selecciona un flujo, decide qué tareas están listas, entrega contratos al scheduler, procesa resultados y activa transiciones. Puede ser determinista, basado en un agente o híbrido. La elección depende de cuánta incertidumbre exista en la estructura del problema.

En una fábrica de migración, el descubrimiento de dependencias entre programas legacy puede ser semántico; la comprobación de que un grafo no tenga ciclos y de que cada tarea tenga evidencia de aceptación es determinista. Un planner puede proponer un DAG (grafo dirigido acíclico), pero un controlador debe validar su forma y no permitir que el planner omita los gates obligatorios.

```mermaid
flowchart TD
s["Especificación aprobada"]
p["Planner: propone tareas y dependencias"]
v["Valida DAG, contratos y alcance"]
b["Scheduler: identifica tareas listas"]
w["Workers: ejecutan"]
c["Controlador: comprueba evidencias"]
f["Gate o reparación limitada"]
s --> p
p --> v
v --> b
b --> w
w --> c
c --> f
f --> b
```

*Figura 3. Patrón híbrido: el modelo propone la estructura; el controlador valida y aplica las transiciones.*

Un ejemplo de contrato de transición es el siguiente. Los estados permitidos no dependen de la explicación textual que produzca el modelo.

```python
# Pseudocódigo del control plane
if not lease.valid_for(task_id, attempt_id):
    return reject("STALE_ATTEMPT")
if report.status == "INFRA_ERROR":
    return retry_if_transient_and_budget_allows()
if not verify_report_identity(report, expected_commit, policy_version):
    return block("INVALID_EVIDENCE")
if report.required_checks_failed:
    return repair_if_authorized_else_block()
return advance_to_review()
```

No confundir el orquestador con un agente coordinador. El coordinador puede entender un objetivo y sugerir a quién asignarlo; el orquestador materializa el proceso. En sistemas pequeños ambos roles pueden vivir en el mismo módulo, pero la autoridad de transición debe quedar explícita. Si el mismo LLM produce código, evalúa su corrección y decide el merge sin controles externos, no hay separación suficiente aunque se utilicen tres prompts distintos.

## 32.5. Motor de workflows y máquinas de estados

Un workflow describe la evolución del encargo, no el razonamiento interno del agente. Una máquina de estados contiene estados, eventos, guardas de transición y efectos. Resulta adecuada cuando existen esperas de aprobación, reintentos, cancelaciones y finales diferenciados.

| Estado | Evento admisible | Condición | Destino |
| --- | --- | --- | --- |
| RECEIVED | SPEC_APPROVED | Identidad autorizada | SPECIFIED |
| SPECIFIED | PLAN_VALIDATED | DAG válido y completo | PLANNED |
| PLANNED | TASKS_LEASED | Capacidad y presupuesto | RUNNING |
| RUNNING | CANDIDATE_READY | Intento vigente | VERIFYING |
| VERIFYING | CHECKS_PASS | Evidencia válida | REVIEW |
| VERIFYING | CHECKS_FAIL | Queda presupuesto | REPAIR |
| REVIEW | APPROVED | Revisión vigente | READY |
| READY | MERGED | Gate de servidor confirmado | DONE |
| Cualquiera no terminal | CANCELLED | Política de cancelación | CANCELLED |

Esta tabla es un modelo simplificado de encargo; en producción los estados de cada tarea se gestionan por separado y las agregaciones se derivan de ellos. Un fallo de infraestructura no equivale a una violación funcional. Si el test runner está caído, el encargo debe quedar bloqueado o reintentarse con límites, no marcar el código como incorrecto ni correcto por ausencia de evidencia.

```mermaid
flowchart TD
r["Recibido"]
s["Especificado"]
p["Plan validado"]
a["Ejecutando"]
v["Verificando"]
f["Reparación"]
h["Revisión y aprobación"]
g["Gate de servidor"]
d["Entregado"]
b["Bloqueado / cancelado"]
r --> s
s --> p
p --> a
a --> v
v --> f
f --> a
v --> h
h --> g
g --> d
v --> b
g --> b
```

*Figura 4. Estados de referencia. Los caminos requieren condiciones verificadas; una flecha no significa que la transición sea libre.*

Versionar un workflow es esencial. Una ejecución iniciada con `migration-v3` no debe saltar a `migration-v4` silenciosamente durante una espera. Los cambios de definición necesitan una política explícita: terminar con la versión inicial, migrar estado bajo un procedimiento validado o cancelar y reiniciar. Una política de seguridad urgente, en cambio, puede necesitar aplicación inmediata a acciones futuras, invalidando aprobaciones que ya no cubran los efectos autorizados.

## 32.6. Task manager y scheduler

El task manager convierte el plan en unidades de trabajo persistentes. Cada tarea tiene identificador, dependencias, entradas versionadas, criterio de aceptación, clase de recursos, estado e historial de intentos. El scheduler decide cuál ejecutar ahora: no tiene que entender el negocio, pero sí restricciones operativas como concurrencia, presupuesto, cuotas de proveedor y prioridad.

Ejemplo: en una migración de un módulo de facturación, el inventario de contratos debe preceder a la implementación. Las pruebas de equivalencia pueden prepararse en paralelo después de congelar el contrato. La integración depende de ambos resultados. Si el scheduler lanza todos los workers a la vez, puede consumir recursos produciendo código sobre hipótesis que todavía no se han validado.

```mermaid
flowchart TD
d["Discovery"]
c["Contrato funcional aprobado"]
a["Implementación backend"]
b["Pruebas de equivalencia"]
m["Integración de candidatos"]
v["Validación de conjunto"]
d --> c
c --> a
c --> b
a --> m
b --> m
m --> v
```

*Figura 5. DAG de ejemplo para migración. La paralelización nace de dependencias verificadas, no del número de workers.*

**Lease y fencing token.** Una concesión de ejecución permite a un worker procesar una tarea hasta un plazo. Si expira, otro worker puede reclamarla. El token de fencing, creciente por concesión, permite rechazar resultados de un worker que ha seguido trabajando tras perder su lease. El mecanismo no elimina los efectos externos duplicados: cada efecto necesita idempotencia o reconciliación. Una cola puede entregar un mensaje más de una vez; el controlador debe deduplicar por operación lógica, no asumir entrega exactamente una vez.

**Planificación operativa.** Utiliza colas separadas para tareas interactivas y batch, reserva capacidad para trabajos críticos, aplica límites por tenant y define prioridades con envejecimiento para evitar inanición. Mide tiempo en cola aparte del tiempo de ejecución. Si el cuello de botella es revisión, añadir workers solo aumenta el inventario de cambios pendientes.

## 32.7. Catálogo de agentes y perfiles

Un catálogo no es un directorio con nombres y descripciones. Es un registro versionado de capacidades y restricciones comprobables: tipos de tareas, runtime, modelos permitidos, herramientas, región, clasificación de datos, permisos, presupuesto y compatibilidad con esquemas de entradas y salidas. Debe incluir evidencia de pruebas de contrato y un propietario.

```yaml
# Ejemplo didáctico; no es configuración de un proveedor.
profile: java-migration-worker
version: 2.1.0
capabilities:
  - java-edit
  - read-legacy-contract
  - run-target-tests
workspace: isolated-write
network: allowlisted
model_policy: engineering-eu
max_task_cost_usd: 2.00
allowed_data: [internal, synthetic]
output_schema: candidate/v1
owner: platform-migration
```

El perfil se resuelve en tiempo de ejecución a un backend compatible; el modelo no debe poder elevar sus permisos cambiando su propio prompt. La selección primero elimina perfiles que incumplen requisitos obligatorios. Después compara calidad esperada, coste, latencia y disponibilidad. Esta estrategia enlaza con el laboratorio del volumen 6: seleccionar por capacidades antes de seleccionar por marca.

El registro debe permitir retirar perfiles comprometidos, marcar versiones obsoletas, congelar una versión de un workflow y reconstruir qué agente intervino en un resultado. No hay que versionar la conversación de cada ejecución como si fuera configuración: se versiona el contrato del agente y se registra su versión en la ejecución.

## 32.8. Catálogo de skills y procedimientos reutilizables

Las skills encapsulan conocimiento procedimental: cómo añadir un endpoint, extraer reglas de un programa batch, escribir una prueba de equivalencia o actualizar una wiki con evidencias. Una skill puede incluir instrucciones, referencias, ejemplos y scripts, pero no es una autorización. El acceso a los scripts y a los recursos depende de la política del harness.

En una plataforma central, los procedimientos comunes se distribuyen como paquetes inmutables o refs versionadas. Cada proyecto puede añadir variantes explícitas. Por ejemplo, `migration/java/2.0` describe un proceso genérico; `customer-a/java/1.4` fija arquitectura de destino y convenciones particulares. El manifest indica la procedencia y compatibilidad. Un cambio en una skill central no debe modificar sin aviso los resultados de todas las ejecuciones en curso.

| Elemento | Qué versionar | Cómo comprobarlo |
| --- | --- | --- |
| Skill | Instrucciones y recursos | Tareas de regresión |
| Script de skill | Código y dependencias | Tests, revisión, digest |
| Perfil | Permisos y capacidades | Pruebas de contrato |
| Workflow | Estados y gates | Simulaciones de transición |
| Política | Reglas obligatorias | Casos positivos y negativos |

Los agentes deberían descubrir solo las skills relevantes para la tarea, en vez de cargar todo el catálogo. Esto reduce contexto y exposición a instrucciones maliciosas. Las skills importadas desde repositorios externos son código o contenido no confiable hasta pasar revisión; que un fichero se llame `SKILL.md` no lo convierte en una fuente de autoridad.

## 32.9. Adaptadores de harness y runtimes

El adaptador conecta la fábrica con un agente existente o un runtime propio. Su propósito es ofrecer una interfaz de trabajo estable, no borrar todas las diferencias entre proveedores. Debe ser capaz de iniciar una sesión, aportar contexto autorizado, limitar el trabajo, recibir eventos, cancelar y recoger artefactos. Si el backend no soporta una capacidad obligatoria, el adaptador debe rechazarla, no simularla engañosamente.

```python
from typing import Protocol

class Backend(Protocol):
    def capabilities(self) -> set[str]: ...
    def start(self, task: dict, lease: dict) -> str: ...
    def poll(self, session_id: str) -> dict: ...
    def cancel(self, session_id: str) -> None: ...
    def collect(self, session_id: str) -> dict: ...
```

Esto es un contrato ilustrativo, no una API oficial. En una implementación real se requieren errores tipados, autenticación, tiempos límite, idempotencia de inicio y compatibilidad de versiones. El adaptador debe traducir estados del proveedor a estados de sesión propios sin confundirlos con el estado del encargo. `completed` del runtime puede significar que terminó la generación, no que la implementación esté aceptada.

Codex documenta diferentes interfaces de integración para ejecución no interactiva, SDK y App Server [R6, R7]. Claude Code y otros coding agents exponen mecanismos distintos. Elige la superficie por necesidad: job efímero, ejecución programática o interacción persistente. No reimplementes un agent loop si una integración soportada satisface los requisitos de seguridad y observabilidad; tampoco asumas portabilidad de sesiones o permisos entre backends.

## 32.10. Knowledge plane: conocimiento de proyecto y organización

El conocimiento que necesitan los agentes suele tener dos ejes: conocimiento transversal (arquitectura objetivo, normas, patrones, stack autorizado) y conocimiento del producto (reglas de negocio, contratos, decisiones, defectos conocidos). Mezclarlos sin metadatos produce errores de alcance: una convención de un cliente puede aplicarse indebidamente a otro.

Un registro de conocimiento debe identificar fuente, versión, vigencia, clasificación, propietarios y evidencias. Un índice de búsqueda semántica es un mecanismo de recuperación, no la fuente de verdad. Una wiki generada por agentes debe distinguir hechos extraídos de fuentes primarias, inferencias pendientes de validar y decisiones aprobadas. En una migración, conservar el vínculo entre regla funcional, línea de código legacy y prueba de equivalencia aporta más valor que acumular resúmenes sin referencias.

```mermaid
flowchart TD
s["Fuentes: código, documentos y contratos"]
i["Ingesta y clasificación"]
x["Extracción de afirmaciones con citas"]
v["Verificación / propietario del conocimiento"]
k["Wiki versionada y registro de decisiones"]
r["Índice de recuperación con ACL"]
a["Agente: contexto mínimo relevante"]
s --> i
i --> x
x --> v
v --> k
k --> r
r --> a
a --> v
```

*Figura 6. El conocimiento se publica con revisión y procedencia; el agente puede proponer correcciones, no convertirlas automáticamente en hechos.*

La recuperación debe aplicar autorización antes de recuperar contenido, no después de enviarlo al modelo. Al consultar una norma se conserva su versión; si cambia durante una migración, las tareas afectadas se identifican explícitamente. Las actualizaciones del índice pueden ser asíncronas, pero la versión aprobada debe poder reconstruirse sin depender del índice actual. La arquitectura de conocimiento se amplía en el volumen 6 y en los roadmaps de Harness Lab, donde la documentación y los índices complementan controles ejecutables.

## 32.11. Entornos aislados y execution plane

Un worker necesita un espacio de trabajo que pueda destruirse, reconstruirse y auditarse. El entorno de ejecución se define mediante una imagen, herramientas y dependencias versionadas, referencia inicial del repositorio, recursos, acceso de red y credenciales acotadas. Se debe distinguir el worktree de Git, que separa árboles de trabajo, del sandbox, que impone restricciones de acceso. Un worktree no impide leer secretos del host ni modificar otro directorio.

```mermaid
flowchart TD
c["Control plane: concede tarea y lease"]
f["Provisioner: imagen y base SHA"]
s["Sandbox efímero"]
a["Coding agent con herramientas"]
e["Salida: patch, reportes y logs"]
v["Verificador en entorno independiente"]
c --> f
f --> s
s --> a
a --> e
e --> v
```

*Figura 7. Ciclo del entorno. Las credenciales y los permisos del verificador no se entregan al agente generador.*

Para código no confiable, usa una frontera acorde al riesgo: contenedor endurecido, VM o microVM, sin socket privilegiado del host, con restricciones de red y de recursos. La elección depende de amenazas y plataforma; no hay una frontera universal. La ejecución de tests también es ejecución de código candidato, por lo que el verificador necesita aislamiento aunque su lógica de comprobación sea de confianza.

Una imagen por digest mejora la reproducibilidad, pero no garantiza por sí sola determinismo: las dependencias externas, reloj, red y datos también influyen. Los secretos deben suministrarse por tarea y con caducidad; preferiblemente mediante identidades de workload y tokens de alcance limitado. Tras una ejecución, elimina el entorno conservando solo artefactos autorizados y evidencia útil. Conserva una estrategia de depuración sin guardar indiscriminadamente contenidos sensibles.

## 32.12. Servicios de validación y calidad

La validación responde a si el candidato cumple las condiciones definidas. La evaluación mide cómo de bien funciona el sistema de agentes y si una configuración supera a otra. La revisión aporta juicio experto sobre aspectos que no quedan completamente cubiertos por pruebas. Una fábrica utiliza las tres, con autoridades distintas.

Una validación de entrega debe fijar la identidad del candidato, la versión del contrato de aceptación, el conjunto de checks obligatorio y sus resultados. El verificador debe obtener el candidato mediante un canal de confianza y ejecutar sus comprobaciones con política protegida. Los reports que aporta el agente son pistas, no el veredicto autoritativo.

| Tipo | Comprueba | Ejemplo |
| --- | --- | --- |
| Contrato funcional | Conducta requerida | POST duplicado no crea dos gastos |
| Arquitectura | Invariantes de diseño | Dominio no depende de infraestructura |
| Seguridad | Ausencia de hallazgos bloqueantes conocidos | Escaneo con política vigente |
| Integración | Conjunto de cambios compatible | Tests contra base actual |
| Revisión | Riesgos o mantenibilidad no mecanizados | Evaluación por code owner |
| Eval de fábrica | Rendimiento del proceso | Coste por PR aceptado y tasa de regresión |

La salida de un validador debe ser útil para reparación: identificador de regla, ubicación, esperado, observado, severidad y ruta de evidencia. Evita mensajes genéricos como `FAIL`. No mezcles fallos de infraestructura con fallos del candidato. Una suite verde que no ejecutó todos los tests obligatorios no es una suite verde: es evidencia incompleta.

El trabajo sobre evals de agentes de Anthropic [R10] describe el valor de inspeccionar los resultados reales de una ejecución. La arquitectura de este manual aplica esa idea a gates de software, con verificación determinista cuando es posible y juicio humano cuando el requisito lo exige.

## 32.13. Policy engine, seguridad y gobierno

La política central traduce requisitos de organización a decisiones: qué datos pueden salir a qué proveedor, qué modelos y herramientas se autorizan, qué rutas pueden modificarse, qué acciones requieren aprobación y qué controles deben pasar. Debe ser un componente de autoridad separado de los prompts. En terminología de control de acceso, el PDP decide y el PEP hace cumplir esa decisión en el punto de ejecución; la distinción es útil aunque ambos estén en el mismo servicio.

```mermaid
flowchart TD
r["Solicitud de acción con identidad y alcance"]
p["Policy decision point"]
e["Policy enforcement point"]
a["Acción en entorno acotado"]
d["Denegación / solicitud de aprobación"]
l["Registro de decisión y política"]
r --> p
p --> e
e --> a
e --> d
p --> l
```

*Figura 8. La política no se limita a devolver una recomendación; un punto de ejecución debe impedir acciones no autorizadas.*

Una matriz de riesgos puede distinguir: lectura de código autorizado; edición en rama aislada; acceso a datos sensibles; publicación de PR; despliegue; modificación de controles. Las dos primeras pueden ser automatizables con límites. Las últimas necesitan políticas específicas y, según criticidad, aprobaciones humanas. La identidad del agente no debe compartir los privilegios de un administrador. Registra la relación usuario solicitante, servicio ejecutor y operación.

NIST SSDF [R12] proporciona un marco de prácticas de desarrollo seguro que sigue siendo relevante al incorporar agentes. Una fábrica no queda conforme a SSDF por incluir un prompt de seguridad o un scanner; debe demostrar la ejecución de los controles aplicables. Gestionar excepciones con alcance, responsable, justificación, caducidad y revisión; no permitir que el worker cree su propia excepción.

## 32.14. Artefactos, evidencias y aprobaciones

El artefacto es aquello que se entrega: patch, código, binario, inventario, documento, fixture. La evidencia es información que permite verificarlo: resultado de tests, informe de comparación, trazabilidad o firma. La aprobación es una decisión autorizada sobre un artefacto y su conjunto de evidencias. Son objetos distintos; ninguno sustituye a los demás.

Un registro mínimo para un resultado puede contener `task_id`, `attempt_id`, `base_sha`, `candidate_sha`, `spec_digest`, `policy_version`, `validator_version`, `artifact_digest`, `checks`, `status`, `issued_at` y la identidad del emisor. Los hashes detectan cambios de contenido; no acreditan por sí mismos que el informe sea verdadero o que proceda de un verificador confiable. La identidad del emisor debe autenticarse y la evidencia debe almacenarse con protección frente al candidato.

```mermaid
flowchart TD
c["Candidato inmutable"]
v["Validador confiable"]
e["Evidencia ligada a candidato y política"]
h["Aprobación ligada a la evidencia"]
g["Gate: comprueba vigencia y autoridad"]
m["Integración por identidad separada"]
c --> v
v --> e
e --> h
h --> g
c --> g
g --> m
```

*Figura 9. La aprobación de una revisión no se traslada automáticamente a una revisión diferente.*

Si cambia el candidato, se recalcula la evidencia y se invalida la aprobación que apuntaba al anterior. Si cambia la base de integración, hay que comprobar el resultado combinado según la política. Si el agente no responde, se conserva la evidencia previa pero no se presume la aceptación de una nueva acción. La aprobación humana debe mostrar qué se aprueba, los riesgos, las comprobaciones y la diferencia relevante, no un botón genérico que concede control indefinido.

## 32.15. Observabilidad central y arquitectura mínima

La fábrica debe poder explicar qué ocurrió a partir de trazas y registros, incluso después de que se destruya el sandbox. Correlaciona `run_id`, `task_id`, `attempt_id`, `session_id`, `trace_id` y revisión del repositorio. Separa métricas operativas (colas, utilización, fallos de infraestructura), métricas de calidad (rechazos, defectos escapados), métricas económicas (coste total y por entrega) y auditoría de seguridad (denegaciones, aprobaciones y cambios de política).

Una traza puede contener spans `workflow.run`, `task.lease`, `agent.session`, `tool.call`, `verify.candidate`, `approval.wait` e `integration.merge`. OpenTelemetry sirve de base de instrumentación [R18]; el contenido de prompts, código y respuestas debe registrarse solo cuando exista una razón y una política de retención. No uses identificadores de tarea como etiquetas de métricas de cardinalidad ilimitada; resérvalos para trazas y logs.

**Arquitectura mínima viable.** Para un equipo piloto basta un repositorio con `check`, un script controlador, un registro de estado, un backend de coding agent y un mecanismo de revisión por PR. Para varios equipos, añade aislamiento multi-tenant, catálogo, cuotas, ejecución durable, workers escalables y un sistema de evidencias. Introduce cada pieza cuando resuelva un fallo o una necesidad de escala observada, no porque figure en un diagrama.

| Capacidad | Piloto | Plataforma multi-equipo |
| --- | --- | --- |
| Estado | SQLite / registro local | DB transaccional y backups |
| Ejecución | Runner único aislado | Pool con leases y cuotas |
| Workflows | Script versionado | Motor durable y catálogo |
| Validación | Check + CI protegida | Verificadores y gates por política |
| Conocimiento | Markdown aprobado | Ingesta con ACL y vigencia |
| Operación | Logs estructurados | Trazas, SLO y on-call |

**Repaso del capítulo.** Una fábrica no se identifica por el número de agentes. Se identifica por el control del proceso y la evidencia de entrega. El control plane decide; el execution plane actúa. La política, el contrato de aceptación y la identidad del artefacto gobiernan el avance. Las decisiones probabilísticas pueden ayudar, pero no sustituyen los controles de autoridad.

# 33. Ciclo de vida y workflows de desarrollo

**¿Cómo distinguir un grafo que se puede ejecutar de un proceso que se debe permitir?** [Unidad 08](../v2/08.md) · [Caso resuelto](#caso-33)

Este capítulo propone una cadena de entrega de referencia. Los límites de las fases son lógicos: pueden coexistir en una misma ejecución o materializarse en distintos jobs. No todos los encargos necesitan discovery largo, arquitectura formal o varios agentes. La política selecciona el recorrido en función de riesgo, incertidumbre y alcance.

```mermaid
flowchart TD
r["Requisito / incidencia"]
d["Discovery y análisis"]
s["Especificación verificable"]
p["Plan y tareas"]
i["Implementación aislada"]
v["Validación y revisión"]
a["Aprobación y gate de integración"]
k["Entrega y conocimiento actualizado"]
r --> d
d --> s
s --> p
p --> i
i --> v
v --> a
a --> k
v --> i
```

*Figura 10. Cadena de entrega. Una reparación no debe cambiar la especificación sin volver al dueño de la decisión.*

## 33.1. Recepción de requisitos: el contrato de entrada

Al recibir una petición de Jira, GitHub Issues, ServiceNow o una API, crea un encargo interno con identidad estable, procedencia y revisión de entrada. Separa la descripción que aporta el solicitante de las capacidades que realmente puede delegar. Si la descripción cambia durante el análisis, conserva la versión sobre la que se preparó el plan y decide qué conclusiones deben revisarse. El texto de un ticket puede describir una operación sin tener autoridad para ordenarla.

El contrato inicial debe identificar objetivo, repositorio o producto, restricciones, criterios de aceptación conocidos, solicitante, clasificación de datos, riesgos y fecha o prioridad. Un requisito incompleto no se vuelve completo porque el agente lo reescriba con estilo convincente. La plataforma puede clasificarlo `NEEDS_CLARIFICATION`, devolver preguntas concretas o proponer hipótesis explícitas para aprobación.

```yaml
# Entrada interna ilustrativa
work_id: CC-42
source: issue/42
repository: cuentas-claras
objective: consultar el saldo neto de cada miembro
scope: [read-api, domain-calculation, tests]
constraints: [integer-minor-units, no-new-dependencies]
acceptance:
  - id: AC-1
    statement: la suma de saldos de un grupo es cero
  - id: AC-2
    statement: no se mezclan gastos de otros grupos
risk: medium
requested_by: product-owner
```

Este ejemplo inventado emplea la regla de conservación de saldo como criterio; no afirma que exista dicho endpoint en Harness Lab. Antes de ejecutar se precisa el contrato HTTP, las reglas de reparto y el tratamiento de redondeos. La deduplicación del encargo por referencia externa y versión evita procesar dos veces el mismo evento. Una actualización de ticket puede convertirse en una revisión de intención, no sobrescribir la versión que un worker ya está implementando.

## 33.2. Discovery: descubrir antes de decidir

Discovery produce un mapa del problema y sus incertidumbres. En desarrollo nuevo inspecciona el repositorio, arquitectura, dependencias, tests y convenciones. En migración identifica componentes, interfaces, reglas de negocio, dependencias de datos, procesos batch, pantallas y restricciones del destino. Su resultado es un conjunto de evidencias, no una propuesta de código.

```mermaid
flowchart TD
s["Ticket y alcance autorizado"]
c["Inventario de código y documentos"]
r["Búsqueda de contratos y dependencias"]
f["Hechos con fuente / hipótesis / preguntas"]
a["Revisión del responsable"]
p["Base para especificar"]
s --> c
c --> r
r --> f
f --> a
a --> p
```

*Figura 11. Discovery de solo lectura. Las hipótesis se mantienen diferenciadas de los hechos hasta su resolución.*

Una implementación recomendable produce un manifest con el commit inspeccionado, ficheros relevantes, identificadores de reglas y enlaces al origen. Cuando una regla depende de un sistema externo inaccesible, se marca como desconocida, se identifica el dueño de la información y se bloquea solo el trabajo que dependa de ella. No se inventan contratos para evitar el bloqueo.

En código legacy, que una rama del código exista no demuestra que sea alcanzable en producción. Complementa análisis estático con configuración real autorizada, trazas anonimizadas o casos de prueba de usuarios. Las fuentes pueden discrepar: documentación obsoleta frente a comportamiento actual. La decisión sobre qué preservar pertenece al responsable funcional; el agente aporta la discrepancia y evidencias.

**Salida mínima:** inventario, mapa de dependencias, hechos con fuente, incertidumbres, propuesta de alcance y recomendación de workflow. **Gate:** las incertidumbres críticas están resueltas o declaradas como bloqueantes; las demás tienen dueño y plan de resolución.

## 33.3. Análisis funcional y técnico

El análisis traduce el objetivo a comportamiento esperado y evalúa alternativas de diseño. El analista identifica actores, entradas, salidas, invariantes, excepciones, flujos alternativos y dependencias. El arquitecto relaciona esos requisitos con módulos, interfaces y restricciones técnicas. Ambos pueden ser personas, agentes o una combinación. La separación de roles no obliga a dos sesiones de IA.

Supongamos que un usuario pide consultar el saldo de un grupo. El análisis debe responder: ¿saldo positivo significa acreedor o deudor?, ¿qué miembros aparecen si no tienen gastos?, ¿qué ocurre con un grupo inexistente?, ¿cómo se redondean importes no divisibles?, ¿qué identidad puede consultar el grupo? El agente puede localizar precedentes en el código; las respuestas que no estén establecidas se elevan al responsable.

| Hallazgo | Evidencia | Decisión |
| --- | --- | --- |
| Importes en céntimos | Contrato de dominio | Conservar enteros |
| Reparto con resto | Test existente | Preservar orden de asignación si es contractual |
| Significado de saldo positivo | No documentado | Preguntar al dueño funcional |
| Consulta entre grupos | Restricción de acceso | Probar aislamiento |

El análisis técnico debe preferir cambios compatibles con la arquitectura existente. Si para una historia pequeña el agente propone sustituir la base de datos o introducir un nuevo framework, se requiere una justificación y aprobación separadas. Un ADR documenta la alternativa elegida, las descartadas y sus consecuencias. No se convierte cada detalle local en un ADR: reserva ese mecanismo para decisiones significativas.

## 33.4. Specification-Driven Development

La especificación es el contrato que guía implementación y verificación. No es una descripción exhaustiva de cómo programar; identifica el comportamiento observable y las restricciones que la implementación debe respetar. Debe ser lo bastante precisa para construir pruebas independientes sin depender del código que genere el agente.

Ejemplo de criterios para un cálculo de saldo: `saldo = aportado - parte asignada`; todos los importes son enteros en céntimos; la suma de los saldos de un grupo cerrado es cero; los gastos de otros grupos no afectan al resultado. Si se desea un contrato HTTP, se fijan estados, formato, autorización y tratamiento de errores. Si hay un cambio intencional respecto al comportamiento previo, se registra como tal.

```gherkin
Feature: Saldos del grupo
  Scenario: Dos miembros comparten un gasto de 1000 céntimos
    Given Ana ha pagado 1000 céntimos
    And Ana y Luis comparten el gasto a partes iguales
    When se calculan los saldos del grupo
    Then el saldo de Ana es 500
    And el saldo de Luis es -500
    And la suma de los saldos es 0
```

Gherkin es solo una forma de expresar escenarios; no garantiza que estén ejecutados. Conviene acompañar ejemplos concretos con propiedades. La propiedad de conservación detecta clases de errores que no cubre un ejemplo aislado, pero por sí sola no detecta que ambos saldos estén invertidos. La combinación de ejemplos, propiedades y casos de autorización proporciona mejor cobertura.

Mantén una matriz requisito → criterio → prueba → evidencia. Si se altera la especificación, se versiona y se vuelve a revisar el impacto. Un agente que cambia el criterio para que su implementación pase está cambiando el encargo, no reparando código. El gate debe verificar la versión aprobada, no la última versión que encuentre en el candidato.

## 33.5. Planificación: diseñar el camino sin ejecutar todavía

El plan explica cómo alcanzar la especificación: cambios previstos, dependencias, riesgos, pruebas, estrategia de integración y rollback. Debe ser proporcional. Un cambio de una línea con criterio inequívoco puede necesitar un plan breve; una migración con bases compartidas requiere análisis de despliegue y coexistencia.

```yaml
plan_version: 1
spec: CC-42/spec-v1
tasks:
  - id: T1
    objective: definir contrato HTTP y casos límite
    depends_on: []
    outputs: [contract, fixtures]
  - id: T2
    objective: implementar cálculo de dominio
    depends_on: [T1]
    outputs: [domain-patch]
  - id: T3
    objective: preparar pruebas de aceptación independientes
    depends_on: [T1]
    outputs: [acceptance-tests]
  - id: T4
    objective: integrar endpoint y ejecutar gates
    depends_on: [T2, T3]
    outputs: [candidate, evidence]
```

Un planner puede producir este objeto mediante salida estructurada. El controlador valida IDs únicos, referencias existentes, ausencia de ciclos, presupuesto y alcance. Debe comprobar que cada criterio obligatorio esté cubierto por una tarea de validación. La existencia de una tarea llamada `test` no es evidencia de cobertura. Para tareas nuevas que se descubran en ejecución, se requiere una política de replanning: añadir nodos sin invalidar resultados previos cuando sea compatible, o crear una revisión del plan y reabrir los afectados.

**Gate de plan:** el grafo es ejecutable, las responsabilidades están acotadas, el coste estimado cabe en presupuesto y los riesgos que necesitan aprobación se muestran antes de conceder permisos. Los planes son hipótesis operativas; no se consideran pruebas de éxito.

## 33.6. Descomposición y preparación de tareas

Una buena tarea tiene cohesión, criterios propios y una salida útil para otras tareas. Si es demasiado grande, agota contexto y dificulta identificar fallos. Si es demasiado pequeña, aumenta el coste de coordinación y el riesgo de perder decisiones importantes. Divide por dependencias y contratos, no por una cantidad arbitraria de líneas de código.

Por ejemplo, separar todos los ficheros Java en tareas individuales puede dejar cinco agentes intentando modificar la misma interfaz compartida. Una descomposición por verticales funcionales con interfaces previamente definidas reduce conflictos. Si los cambios son inseparables, un único worker puede ser más eficiente.

| Señal | Decisión |
| --- | --- |
| Tareas sin dependencias y con rutas distintas | Paralelizar si existe capacidad |
| Misma interfaz y edición concurrente | Secuenciar o reservar el módulo |
| Trabajo largo con puntos naturales de verificación | Crear checkpoints y tareas reanudables |
| Requisito incierto | Discovery antes de implementación |
| Gran coste de handoff | Agrupar en una unidad coherente |

El contrato de tarea contiene el contexto mínimo: referencia de especificación, base de código, artefactos de dependencias, rutas permitidas, herramientas, aceptación, límites y procedimiento de escalado. El worker debe poder resolverla sin conocer toda la conversación anterior. Los handoffs en forma de artefactos reducen la pérdida de contexto que aparece al copiar resúmenes entre sesiones.

<a id="caso-33"></a>

### Un plan ejecutable puede omitir el paso decisivo

Un plan construir → integrar tiene una ordenación topológica válida. También permite publicar antes de verificar. Añadir un nodo de verificación aislado no corrige el defecto. El motor podría ejecutar ese nodo después de integrar.

Para una política de dependencias obligatorias, recorre hacia atrás desde integrar. Exige que revisión y verificación sean antecesores necesarios y que la revisión dependa de la verificación. Comprueba además que ambas se refieren al mismo candidato. Si el lenguaje de planes permite ramas opcionales, fallos tolerados o rutas alternativas, comprobar la mera existencia de un camino deja huecos. Cada ruta que autoriza la integración debe satisfacer las condiciones.

**Decisión del anexo.** El laboratorio admite un único plan protegido tras comprobar su estructura. Este diseño descarta algunos planes potencialmente válidos a cambio de una política pequeña y comprobable. Amplíalo solo cuando puedas expresar y probar qué variantes deseas admitir.

## 33.7. Asignación y aprovisionamiento

El scheduler selecciona un perfil compatible y concede una ejecución con identidad, lease, base SHA y presupuesto reservado. El provisioner prepara un workspace reproducible y entrega únicamente las capacidades autorizadas. El runtime recibe el contrato y ejecuta la tarea. La preparación debe quedar registrada antes de iniciar acciones que consuman recursos.

```mermaid
flowchart TD
r["Tarea lista y dependencias satisfechas"]
p["Filtro de perfiles y políticas"]
b["Reserva de presupuesto / lease"]
w["Workspace desde base inmutable"]
a["Inicio de sesión de agente"]
e["Registro de ejecución y eventos"]
r --> p
p --> b
b --> w
w --> a
a --> e
```

*Figura 12. Asignación. La disponibilidad de un modelo no basta: la tarea también exige un entorno y permisos compatibles.*

Si falla el aprovisionamiento, libera la reserva solo cuando se conozca que el trabajo no ha empezado o se haya reconciliado su coste. Si se pierde la respuesta de inicio, usa un identificador idempotente para consultar la sesión existente. Lanzar otra ejecución a ciegas puede duplicar costes o efectos. Para tareas sin perfil compatible, reporta `NO_COMPATIBLE_BACKEND`; no degradas los controles obligatorios por falta de capacidad.

## 33.8. Implementación: el ciclo del worker

El worker emplea su agent harness para leer contexto, inspeccionar ficheros, editar, ejecutar herramientas y observar resultados. El repository harness aporta feedback cercano: lint, tests rápidos, guardas de capas, checks de contrato. El objetivo es que los defectos se detecten lo antes posible, sin confundir feedback del workspace con la aceptación oficial.

```mermaid
flowchart TD
t["Contrato de tarea"]
a["Agent loop: leer y modificar"]
l["Checks locales rápidos"]
f["Feedback accionable"]
c["Candidato y resumen de cambios"]
v["Validación independiente"]
t --> a
a --> l
l --> f
f --> a
l --> c
c --> v
```

*Figura 13. Inner loop de desarrollo frente al outer loop de aceptación.*

Es importante definir cuándo el worker debe detenerse. Puede detenerse al producir un candidato, agotar el presupuesto, necesitar una decisión funcional o encontrar un impedimento de permisos. No debe afirmar que ha integrado el cambio si solo tiene un patch local. El informe de salida indica archivos modificados, tests ejecutados, limitaciones, preguntas pendientes y referencias. El informe se considera no confiable hasta contrastar con el estado del repositorio y las evidencias del verificador.

El worker no debe editar las guardas obligatorias como respuesta a un fallo de guarda. Si el requisito necesita cambiar arquitectura o tests de aceptación, se abre una tarea de modificación de política o contrato con propietario y revisión independientes. Esta regla procede del diseño de autoprotección tratado en el volumen 4 y los roadmaps de Harness Lab.

## 33.9. Validación: comprobar el resultado, no su relato

El servicio de validación recibe una referencia inmutable al candidato, recupera el contrato aprobado y ejecuta comprobaciones protegidas. Comprueba cobertura del conjunto obligatorio, resultados completos, emisor autorizado y concordancia de identidad. Si el agente adjunta un informe diciendo que todo pasó, se conserva como diagnóstico, no como prueba de aceptación.

Ejemplo: una implementación de saldo que devuelve siempre cero cumple la propiedad de suma cero, pero no los escenarios concretos. Otra que calcula bien el saldo puede mezclar gastos de grupos. Los tests deben cubrir propiedades y comportamiento específico. El candidato debe pasar validación funcional, arquitectónica y de seguridad conforme a política. Si alguna comprobación es opcional, su ausencia se distingue explícitamente de las obligatorias.

```json
{
  "task_id": "T4",
  "candidate_sha": "<commit-inmutable>",
  "spec_version": "CC-42/spec-v1",
  "policy_version": "delivery-v3",
  "validator_version": "acceptance-v2",
  "checks": {"contract": "PASS", "architecture": "PASS", "security": "PASS"},
  "verdict": "PASS"
}
```

El objeto es ilustrativo; en producción la confianza depende del canal autenticado y de los datos protegidos, no de escribir `validator_version` en JSON. Para una merge queue, debe verificarse la combinación con la base y demás cambios relevantes. Un resultado válido sobre un commit no necesariamente es válido sobre el resultado integrado.

## 33.10. Reparación y gestión de excepciones

Cuando falla una verificación, el controlador clasifica el fallo. Un error de comportamiento corregible produce una tarea de reparación con la evidencia exacta. Una denegación de seguridad puede requerir bloqueo en lugar de reparación automática. Un fallo de infraestructura puede justificar retry con backoff. Una discrepancia de requisitos necesita aclaración. Reintentar todo de la misma manera incrementa coste y puede causar efectos repetidos.

| Clase | Ejemplo | Respuesta |
| --- | --- | --- |
| Candidato incorrecto | Caso límite falla | Reparar con presupuesto limitado |
| Evidencia inválida | SHA no coincide | Reobtener y verificar; no aceptar |
| Infraestructura | Runner no disponible | Retry acotado o escalado |
| Contrato ambiguo | Regla sin decisión | Pedir decisión funcional |
| Política denegada | Ruta protegida | Bloquear y revisar alcance |

```mermaid
flowchart TD
f["Fallo observado"]
c["Clasificación por controlador"]
r["Reparación con evidencia"]
i["Retry de infraestructura"]
h["Escalado / decisión humana"]
v["Nueva validación"]
b["Bloqueo si supera límites"]
f --> c
c --> r
c --> i
c --> h
r --> v
i --> v
v --> b
```

*Figura 14. Las reparaciones son transiciones explícitas; no un loop infinito del modelo.*

Limita el número de intentos, coste acumulado y tiempo total. Si dos reparaciones producen el mismo fallo o un ciclo de cambios, eleva el problema. No reinicies el presupuesto al crear una sesión nueva. Una excepción legítima a una guarda debe indicar alcance, razón, propietario y caducidad; no equivale a hacer que el check devuelva éxito incondicional. La aceptación con excepción debe dejar evidencia de esa decisión.

## 33.11. Revisión y aprobación humana

La revisión inspecciona el cambio bajo una perspectiva diferente a la implementación. Puede combinar herramientas estáticas, un agente reviewer sin permisos de escritura y personas responsables. La revisión de IA puede detectar problemas de semántica y mantenibilidad, pero sus comentarios son probabilísticos y necesitan evidencia. Una política puede exigir que un humano apruebe los cambios de alto riesgo; nunca debe sustituirse su aprobación por una opinión del modelo.

El paquete de revisión debe contener intención, diff, criterios y resultados, cambios de arquitectura, riesgos, limitaciones y enlaces a artefactos. No conviene pedir a un humano que lea toda la traza de inferencia. Presenta lo necesario para decidir y permite investigar el detalle. El revisor puede pedir cambios, aprobar o rechazar; una solicitud de cambios crea otra revisión de candidato y normalmente invalida aprobaciones anteriores.

La autorización debe estar ligada al candidato, la política y el alcance. Una aprobación de editar una rama no autoriza el despliegue. Una aprobación de una PR no autoriza un nuevo commit añadido después. Los mecanismos de branch protection de GitHub ofrecen opciones para invalidar revisiones obsoletas y exigir checks [R9]. Verifica su disponibilidad y configuración efectiva en tu instalación. La plataforma no debe asumir que activar CODEOWNERS por sí solo vuelve obligatoria una revisión.

## 33.12. Integración, despliegue y actualización de conocimiento

El último tramo transforma un candidato aceptado en un cambio integrado. El merge debe realizarlo una identidad que solo actúe si el servidor confirma condiciones obligatorias. Puede abrirse una PR antes de la validación para facilitar colaboración; abrirla no equivale a integrarla. La fábrica registra el resultado real del proveedor Git y el commit final, no solo el intento de llamada.

```mermaid
flowchart TD
c["Candidato validado"]
a["Aprobación vigente"]
g["Servidor: checks y protección"]
m["Merge confirmado"]
b["Build / artefacto con procedencia"]
d["Despliegue según política"]
o["Observación / rollback si procede"]
k["Actualizar conocimiento con evidencia"]
c --> g
a --> g
g --> m
m --> b
b --> d
d --> o
m --> k
o --> k
```

*Figura 15. Integración y entrega son hitos diferentes; puede existir una política adicional de despliegue.*

Si cambia la base, usa el mecanismo de integración compatible con la plataforma: actualización de rama, merge queue o verificación del commit de merge. La cola de GitHub comprueba la combinación con la rama destino y los cambios de la cola [R11]; los workflows requeridos deben admitir el evento correspondiente según su documentación. No uses un check de un candidato anterior para un nuevo estado.

Para despliegues, construye artefactos con procedencia, separa credenciales de build y despliegue, valida el entorno y usa estrategias como canary, blue/green o rollout progresivo cuando aporten valor. El rollback de código no deshace automáticamente una migración de datos: define compatibilidad y recuperación antes de ejecutar cambios irreversibles.

La wiki se actualiza a partir del cambio aceptado: nuevos contratos, ADR, reglas y enlaces a evidencias. Un intento fallido puede aportar aprendizaje a un registro de problemas, pero no debe publicarse como descripción del sistema actual. La trazabilidad final vincula encargo, especificación, plan, tareas, candidatos, verificaciones, aprobación y commit integrado. Así se puede investigar una regresión sin reconstruir todas las conversaciones.

**Repaso del capítulo.** Cada fase tiene un propósito, un artefacto y una condición de salida. El discovery reduce incertidumbre, la especificación define aceptación, el plan organiza dependencias, el worker produce candidatos y la validación independiente proporciona evidencia. La integración depende de políticas y del servidor, no de la satisfacción del agente.

# 34. Integración de harnesses y operación a escala

**Un trabajador recupera conexión después de que otra ejecución haya reclamado la tarea. Ambos se identifican con el mismo nombre. ¿Cuál puede entregar?** [Unidad 08](../v2/08.md) · [Caso resuelto](#caso-34)

El error de arquitectura más frecuente es dibujar el agente en el centro y conectar todo lo demás como herramientas. En una fábrica, la tarea de entregar software exige controles que el agente no gobierna. El agent harness optimiza la ejecución de una sesión; el repository harness protege las propiedades del software; el evaluation harness mide los resultados del sistema y su evolución. Un orquestador externo conecta las tres responsabilidades.

## 34.1. Contratos entre los harnesses

La separación entre componentes se comprueba observando qué ocurre al sustituir uno de ellos. El agente entrega un candidato identificado. El harness de repositorio recibe esa revisión y devuelve resultados ligados a ella. El de evaluación compara escenarios y configuraciones. Si el verificador necesita leer la conversación privada del agente para averiguar qué debe probar, falta una parte del contrato. Incluye el requisito, la identidad del artefacto y la referencia al criterio de aceptación en el intercambio.

```mermaid
flowchart TD
f["Control plane / workflow"]
a["Agent harness: sesión y herramientas"]
c["Candidato inmutable"]
r["Repository harness: validación"]
e["Evaluation harness: escenarios y métricas"]
g["Gate de integración"]
f --> a
a --> c
c --> r
r --> f
c --> e
r --> e
e --> f
f --> g
```

*Figura 16. Integración de los tres harnesses. El evaluation harness puede informar una política de despliegue de la fábrica, pero no sustituye los checks de cada candidato.*

| Contrato | Emisor | Receptor | Garantía buscada |
| --- | --- | --- | --- |
| TaskSpec | Orquestador | Agent harness | Alcance y límites identificables |
| Candidate | Agent harness | Validador | Artefacto recuperable y versión |
| CheckReport | Repository harness | Control plane | Evidencia verificable |
| EvalResult | Evaluation harness | Equipo de plataforma | Comparación de configuraciones |
| IntegrationDecision | Gate | Integrador | Decisión acotada al candidato |

La tarea tiene que conservar referencias y no copias de estado que puedan divergir. Si un runner genera un informe sobre `sha-A` y el worker publica `sha-B`, el gate lo rechaza. Si la especificación cambia de versión, se vuelve a evaluar el candidato bajo la nueva especificación antes de aceptar. Si un evaluator propone mejorar un prompt, crea una propuesta de configuración nueva; no modifica el agente que se está midiendo en mitad de la misma muestra.

**Prueba de integración.** Inyecta un informe completo y correcto sobre otro commit. Debe ser rechazado aunque todos los checks indiquen PASS. Inyecta un informe que omita un check obligatorio; también debe ser rechazado. Comprueba que un fallo de infraestructura no active el camino de integración. Estas pruebas de contrato son independientes del modelo elegido.

## 34.2. Ejecución headless y adaptadores de proceso

Headless significa ejecutar sin una interacción humana continua con la terminal o interfaz. No significa ejecutar sin autorización. Un workflow puede arrancar una sesión, entregar una tarea, observar eventos y detenerla sin una persona frente al teclado, manteniendo las puertas de aprobación externas.

Un adaptador headless debe resolver inicio, captura de salida estructurada, cancelación, tiempo máximo y recogida de artefactos. No conviene analizar frases en stdout para decidir si el trabajo es aceptable. Cuando el runtime ofrece una API de eventos o resultados estructurados, usa su contrato documentado. Cuando solo existe una CLI, encapsula los argumentos como una lista, limita salida, registra código de retorno y recupera el estado del workspace de forma independiente.

```python
# Pseudocódigo: los argumentos concretos dependen del runtime.
process = start_process(
    argv=validated_backend_args,
    cwd=workspace,
    env=allowlisted_env,
    timeout_seconds=900,
    shell=False,
)
result = collect_result(process)
if result.timed_out:
    terminate_process_tree(process)
    record_infrastructure_failure()
else:
    candidate = inspect_workspace(workspace)
    submit_candidate(candidate, result.diagnostics)
```

La función `start_process` es conceptual. Un proceso real puede dejar hijos o tareas remotas después de un timeout; la cancelación debe cubrir ese ámbito. La plataforma necesita límites externos al CLI, no confiar solo en que el agente acepte detenerse. Un exit code 0 indica terminación exitosa del programa de acuerdo con su contrato, no que la solución sea funcionalmente correcta. No expongas credenciales de administrador mediante variables heredadas del entorno.

El road map práctico de Harness Lab plantea un job headless de issue a MR. Al trasladarlo a GitHub, la salida equivalente es una PR, y el pipeline debe conservar las restricciones de la rama y de la identidad ejecutora. El modo no interactivo es una etapa del laboratorio, no una razón para permitir comandos ilimitados.

## 34.3. Validación independiente y fronteras de confianza

La independencia relevante no es que el validador utilice otro nombre de agente. Es que el candidato no controle la política, los criterios de aceptación, el veredicto ni su publicación. Si un agente puede editar el workflow que valida su PR y esa edición entra en vigor inmediatamente, hay un riesgo circular. La solución depende del proveedor: workflows requeridos desde una fuente protegida, validadores externos, revisión de cambios de control y reglas de servidor.

```mermaid
flowchart TD
w["Workspace candidato: no confiable"]
p["Patch / commit propuesto"]
t["Verificador: lógica protegida"]
s["Sandbox de tests sin secretos"]
r["Informe autenticado"]
g["Gate con política protegida"]
i["Identidad de integración"]
w --> p
p --> s
t --> s
s --> r
r --> g
g --> i
```

*Figura 17. El código de prueba puede ejecutarse aislado aunque la lógica que define los checks provenga de una fuente de confianza.*

Ejecutar pruebas de un PR con credenciales privilegiadas es peligroso porque el candidato puede incluir scripts que se ejecuten durante el build o la instalación de dependencias. Separa jobs de código no confiable de jobs con autoridad de publicación. La documentación de GitHub advierte específicamente sobre combinar triggers privilegiados como `pull_request_target` o `workflow_run` con checkout y ejecución de PR no confiables [R13]. No copies una receta de CI sin identificar de dónde proceden workflow, código y credenciales.

El validador no es infalible. Su propia lógica necesita selftests, fixtures negativos, tests de mutación, canarios y pruebas adversariales, como se desarrolló en el volumen 4. Debe comprobarse que cada fallo bloquea por la razón correcta y no por otro error incidental. Protege las versiones de las herramientas y de sus reglas. Una modificación legítima al validador necesita su propio ciclo de entrega y aprobación.

## 34.4. Gestión de artefactos y handoffs

Un handoff es un contrato entre tareas. Debe incluir el resultado necesario, su referencia inmutable, tipo de contenido, identidad del productor, relación con el encargo y requisitos de consumo. No es simplemente enviar el último mensaje del agente siguiente. Un informe de discovery puede tener una estructura legible por humanos y un manifest legible por máquinas.

```json
{
  "artifact_type": "discovery/contract-inventory-v1",
  "work_id": "MIG-17",
  "producer_task": "inventory",
  "source_commit": "<source-sha>",
  "digest": "sha256:<content-digest>",
  "classification": "internal",
  "payload_ref": "artifact-store/<digest>",
  "open_questions": ["Q-04"]
}
```

El consumidor valida que la versión del esquema sea compatible, que el artefacto pertenezca a la ejecución y que las preguntas abiertas no bloqueen su contrato. No se debe aceptar un inventario de otro módulo porque comparte nombre de archivo. El almacén puede utilizar contenido direccionado por hash, pero debe aplicar autorización por tenant y ámbito. Los hashes no sustituyen ACL ni control de procedencia.

En una cadena de migración, un cambio de contrato aprobado invalida los artefactos derivados que dependan de él. Modela esa dependencia como un grafo de procedencia. No hace falta recalcular todo el proyecto si solo cambia una regla de un módulo; identifica los consumidores afectados. En el caso de documentos, la actualización incremental debe mantener las referencias correctas incluso si se regeneran los índices.

Para binarios desplegables, conserva información de origen del build y vincula la entrega a su digest. La especificación SLSA 1.2 describe niveles de protección de procedencia del build [R14]. Generar un fichero de procedencia sin proteger su emisor no otorga por sí solo un nivel SLSA. El control de publicación de una fábrica debe utilizar la política de cadena de suministro de la organización.

## 34.5. Reintentos, idempotencia y recuperación

Distingue identidad de encargo, de tarea, de intento y de operación de negocio. Un intento nuevo es legítimo cuando se repara una tarea, pero un retry de publicación de la misma PR no debe crear otra PR por cada timeout. Usa claves estables para efectos que representan la misma intención lógica; no generes una clave nueva al reintentar una operación incierta.

Ejemplo: el integrador envía una petición de merge, el servidor la aplica y la respuesta se pierde. El control plane no sabe si hubo éxito. Al recuperar, consulta el estado de la PR y el commit integrado antes de repetir. La idempotencia puede ser nativa del servicio, implementarse con registro de operaciones y reconciliación, o requerir intervención humana si la acción es irreversible y no hay forma segura de determinar el resultado.

```mermaid
flowchart TD
s["Persistir intención de efecto"]
a["Invocar servicio externo"]
r["Respuesta confirmada"]
u["Timeout / resultado desconocido"]
q["Consultar estado del efecto"]
f["Registrar resultado confirmado"]
b["Bloqueo si no se puede reconciliar"]
s --> a
a --> r
a --> u
u --> q
q --> f
q --> b
r --> f
```

*Figura 18. Recuperación ante una respuesta perdida. La rama incierta no equivale automáticamente a fallo.*

En motores durables, separa el código del workflow, que debe obedecer las restricciones de replay de la plataforma, de las actividades que realizan efectos externos. Temporal documenta workflows y activities como responsabilidades diferenciadas [R8, R15]. Si una actividad puede repetirse, el efecto debe ser idempotente o estar reconciliado. El laboratorio del volumen 5 demuestra esta propiedad con dos almacenes persistentes; este volumen la sitúa dentro del ciclo completo de entrega.

Aplica retry con backoff y jitter para fallos transitorios, límites acumulados y circuit breaker ante caída generalizada. Evita lanzar una tormenta de reintentos por una caída de proveedor. Distingue la espera legítima de aprobación de un bloqueo técnico y conserva la capacidad de cancelar. Las sesiones de agente pueden ser efímeras; el estado del encargo no debe depender de mantener viva una conversación.

<a id="caso-34"></a>

### Por qué un trabajador lento pierde la autoridad

Una concesión temporal decide durante cuánto tiempo se puede trabajar. Un identificador de intento permite al receptor distinguir una respuesta anterior de la vigente. Supón que el primer intento obtiene el token A en el instante 0 y vence en el 10. Un segundo intento recibe B en el 10. Cuando llegan las dos respuestas en el 11, el receptor comprueba token y vigencia junto con la actualización del estado.

El nombre del trabajador coincide y el contenido podría ser idéntico. Aun así, aceptar A podría sobrescribir un resultado posterior o consumir una autorización ya sustituida. El laboratorio comprueba el rechazo del token antiguo y contabiliza dos intentos.

**Límite de la garantía.** Rechazar una entrega tardía protege el estado del controlador. Si el trabajador ya produjo un efecto en otro servicio, el rechazo local no lo deshace. Ese servicio necesita su propio contrato de idempotencia o de control de vigencia.

## 34.6. Gates, checkpoints y aprobaciones

Un gate aplica una decisión de política sobre evidencia actual. Un checkpoint conserva suficiente estado para recuperar un proceso. Una aprobación registra una decisión humana o de una autoridad autorizada. Un checkpoint puede existir sin aprobación, y aprobar no significa que se hayan ejecutado comprobaciones. Mezclar los conceptos hace imposible explicar qué garantías se poseen.

| Punto | Evidencia obligatoria | Autoridad de avance |
| --- | --- | --- |
| Discovery | Fuentes e incertidumbres críticas | Responsable funcional |
| Especificación | Contrato y aceptación | Dueño del producto |
| Plan | DAG, recursos y alcance | Controlador + política de riesgo |
| Candidato | Checks completos y auténticos | Verificador |
| Revisión | Diff y evidencias vigentes | Revisor autorizado |
| Integración | Protección y revisión de servidor | Identidad integradora |
| Despliegue | Artefacto, entorno, plan y autorización | Política de entrega |

Un workflow de bajo riesgo puede combinar algunos gates, siempre que no pierda garantías necesarias. Un workflow de alto riesgo puede añadir verificación de equivalencia, revisión de seguridad, reconciliación de datos y aprobación de operaciones. No toda transición necesita un modelo ni un humano. El valor de un gate se mide por los errores que detecta, el coste que añade y el riesgo residual que deja.

**Fallo cerrado.** Si un servicio de aprobación no responde, no interpretes silencio como consentimiento. Si un informe es inválido, no lo clasifiques como warning para cumplir el plazo. Si una regla nueva bloquea toda la fábrica, existe un procedimiento de excepción gobernado, con revisión y caducidad; no un bypass que cualquier worker pueda invocar.

## 34.7. Selección de harnesses por tarea

La misma fábrica puede utilizar varios backends. Para una tarea que requiere conocimiento de un repositorio y edición controlada, un coding harness existente puede ser adecuado. Para clasificación de tickets o extracción de reglas estructuradas, un SDK de agentes con herramientas de solo lectura puede ser más simple. Para una verificación determinista, no hace falta un modelo.

| Trabajo | Backend candidato | Razón |
| --- | --- | --- |
| Triage de historias | Clasificador / agente con schema | Interpretar texto y devolver campos |
| Inventario de repositorio | Analizador estático + agente | Extraer hechos y explicar incertidumbre |
| Implementar endpoint | Coding harness | Loop de edición y tests |
| Comprobar arquitectura | Script / herramienta estática | Regla reproducible |
| Revisar semántica | Reviewer y humano según riesgo | Juicio sobre casos no mecanizados |
| Coordinar migración | Motor de workflows | Estado y esperas durables |

La selección debe ser explícita en el contrato de workflow. Un perfil de solo lectura no se transforma en un perfil de escritura porque el agente cree que necesita arreglar un archivo. Si surge una nueva necesidad de capacidad, el controlador solicita autorización o replantea la tarea. Los modelos más capaces pueden tener mejor rendimiento en algunas tareas, pero no se presume superioridad general. Evalúa sobre tareas representativas y conserva el conjunto de casos de reserva.

## 34.8. Ejecución distribuida, concurrencia y worktrees

El escalado distribuido introduce fallos de red, resultados atrasados, contención, duplicados, versiones incompatibles y efectos parciales. El controlador debe actuar como fuente autoritativa del estado, no confiar en relojes de workers ni en que todos los mensajes lleguen en orden. Los eventos deben incluir claves de idempotencia y el intento al que pertenecen. El storage transaccional evita dos claims válidos sobre la misma tarea.

En Git, cada tarea puede utilizar una rama y un worktree asociado [R16]. Esto evita que distintos agentes compartan el árbol de trabajo activo, pero no aísla los procesos del sistema ni resuelve conflictos semánticos. Dos ramas pueden compilar por separado y fallar juntas si cambian la misma interfaz. El integrador debe validar la combinación contra el estado real de la base.

```mermaid
flowchart TD
b["Base SHA congelada"]
a["Worker A / rama A"]
c["Worker B / rama B"]
v["Checks de cada candidato"]
m["Integrador: combina o detecta conflicto"]
g["Validación de conjunto"]
b --> a
b --> c
a --> v
c --> v
v --> m
m --> g
```

*Figura 19. La aceptación de componentes no implica aceptación del conjunto. La combinación necesita su propia verificación.*

Ejemplo de conflicto semántico: el worker A modifica el signo del saldo y actualiza sus tests; el worker B añade un endpoint que sigue interpretando el signo antiguo. Puede no existir conflicto textual en Git. La solución es estabilizar contratos antes de paralelizar, compartir artefactos versionados y ejecutar tests de integración después. Si cambia un contrato, invalida las tareas derivadas afectadas.

Para escalar, aplica límites por proyecto, prioridad y capacidad. No permitas que trabajos batch consuman toda la cuota y dejen sin servicio tareas interactivas. Reserva recursos de validación y revisión: el throughput depende del cuello de botella más lento, no de cuántos agentes generen código simultáneamente.

## 34.9. Meta-harness y mejora de la plataforma

El meta-harness es una categoría didáctica para mecanismos que verifican, evalúan o mejoran los propios harnesses y workflows. No designa necesariamente otro agente. Puede incluir pruebas de regresión de configuración, verificación de políticas, canarios de revisión, experimentos A/B y análisis de fallos. Su autoridad no consiste en permitirse modificar cualquier control automáticamente.

```mermaid
flowchart TD
r["Ejecuciones reales y banco de tareas"]
t["Trazas / resultados / costes"]
f["Clasificación de fallos"]
p["Propuesta de mejora versionada"]
e["Evals y selftests independientes"]
a["Aprobación y rollout controlado"]
r --> t
t --> f
f --> p
p --> e
e --> a
a --> r
```

*Figura 20. Ciclo de mejora de la fábrica. El cambio del propio sistema sigue sujeto a una entrega validada.*

Si varios agentes incumplen una regla, primero identifica la causa: falta de información, instrucciones contradictorias, incapacidad del runtime, ausencia de una guarda o criterio incorrecto. Añadir otra instrucción al prompt puede ser suficiente para un problema de legibilidad, pero no para un control de autorización. Convierte fallos de comportamiento reproducibles en tests; fallos de contexto en conocimiento recuperable; fallos de política en mecanismos de enforcement.

Un agente puede proponer una mejora a un harness, incluyendo tests y análisis. La promoción a una configuración efectiva requiere evaluación independiente, comparación con baseline y aprobación de la autoridad adecuada. Una fábrica que se modifica a sí misma sin esos límites puede eliminar precisamente las garantías que debían gobernarla.

## 34.10. Portabilidad y contratos de compatibilidad

La portabilidad útil significa poder sustituir un backend sin reescribir todo el flujo. No significa poder transferir una sesión privada, un prompt de sistema o una garantía de sandbox de un proveedor a otro. Mantén el estado de la fábrica y los artefactos fuera de los runtimes. Usa adaptadores con capacidades explícitas y tests de contrato.

Una prueba de compatibilidad puede verificar que el backend respeta `read-only`, cancela una ejecución, limita el resultado y produce una referencia de candidato. Las dos primeras propiedades necesitan pruebas del entorno, no una simple respuesta JSON del backend. Los adapters deben reportar `unsupported` si no pueden satisfacer un requisito. MCP, A2A, ACP y AG-UI pueden reducir costes de interoperabilidad en sus respectivas capas, pero no sustituyen políticas de autorización ni contratos específicos de entrega.

Para datos y modelos, registra configuración, versión, clasificación permitida, región y límites. No envíes contenido a un fallback automáticamente si no cumple los mismos requisitos obligatorios. Un proveedor alternativo puede cambiar la calidad y el coste de una tarea; un cambio de routing debe tratarse como modificación de la configuración que se mide en evals.

La arquitectura de portabilidad debe identificar qué se abstrae y qué se expone. Un contrato `run_task` que oculta todos los eventos dificulta observabilidad. Un contrato que copia cada detalle del SDK de un único fabricante dificulta sustitución. Define un núcleo común y extensiones versionadas cuando se necesiten capacidades específicas.

## 34.11. Escalabilidad, gobernanza central y operación

Una fábrica empresarial es un servicio interno con clientes, SLO, responsables y ciclo de vida. Un equipo de plataforma ofrece golden paths, interfaces estables, soporte y guardas comunes. Los equipos de producto mantienen el conocimiento funcional y la autoridad sobre cambios de su dominio. Seguridad y compliance definen requisitos transversales; la política efectiva se verifica en la plataforma.

Un modelo operativo puede ofrecer tres niveles: entorno experimental sin datos sensibles; entorno de desarrollo autorizado con PR y revisión; entorno de entrega con controles reforzados. No todos los proyectos necesitan llegar al último nivel. La incorporación de un nuevo repositorio exige inventario de datos, clasificación, checks, propietarios y una prueba de integración que demuestre que los gates funcionan.

| Dimensión | Control operativo |
| --- | --- |
| Tenants | Identidades, ACL, cuotas y aislamiento |
| Versiones | Manifests, rollout, rollback y compatibilidad |
| Disponibilidad | SLO de cola, ejecución y validación |
| Seguridad | Revocación, incidentes, auditoría y excepciones |
| Costes | Reservas, reconciliación y alertas |
| Calidad | Eval continua, canarios y revisión de fallos |
| Conocimiento | Propietario, fuente, vigencia y correcciones |

Define un kill switch que pueda suspender nuevas ejecuciones y revocar credenciales, así como un procedimiento para reconciliar las activas. No prometas que cancelar un job deshace todos sus efectos. La operación debe conocer los estados de resultado incierto. OIDC puede reducir el uso de credenciales de larga duración en CI cuando la plataforma y el proveedor cloud lo admiten [R17], pero la política de confianza del token debe restringir repositorio, workflow y entorno.

Una arquitectura central sin capacidad de adaptación local puede convertirse en un cuello de botella. Una arquitectura totalmente descentralizada duplica controles y produce garantías dispares. Conviene un núcleo de políticas no negociables, contratos comunes y extensiones específicas de proyecto. Cada excepción debe ser visible y temporal. Mide satisfacción del desarrollador y tiempo de entrega junto con calidad, seguridad y coste; la adopción obligatoria no demuestra que la plataforma sea útil.

**Repaso del capítulo.** La fábrica necesita interfaces entre responsabilidades, no una colección de prompts. La integración depende de artefactos inmutables, verificaciones externas, estados durables y políticas. Escalar exige resolver concurrencia, idempotencia, identidades y operación. La mejora del propio harness debe quedar gobernada por controles independientes.

# 35. Aplicaciones empresariales, adopción y retorno

**Una pantalla migrada de Java/JSP a una API y Angular muestra el mismo número de facturas. ¿Qué evidencia falta?** [Unidad 08](../v2/08.md) · [Caso resuelto](#caso-35)

Una fábrica puede servir a muchos procesos de ingeniería, pero no todos deben compartir el mismo workflow. La diferencia entre migrar una aplicación bancaria, arreglar una errata y desplegar una actualización de seguridad no está solo en el prompt: están en juego permisos, contratos, evidencias, tiempos y consecuencias distintas. Este capítulo ofrece criterios de aplicación y una ruta de adopción gradual.

## 35.1. Desarrollo de software nuevo (greenfield)

Al desarrollar desde cero, el equipo tiene pocos resultados históricos con los que contrastar una propuesta. Empieza por un recorrido que un usuario pueda completar y define la evidencia de que funciona. Para Cuentas claras podría ser introducir un gasto y consultar el saldo por persona. Construye una primera sección funcional con un comando reproducible, documentación mínima, reglas de acceso y una decisión de arquitectura registrada. Amplía el sistema en cambios pequeños que atraviesen las capas necesarias y mantengan ese recorrido verificable.

```mermaid
flowchart TD
p["Objetivo de producto"]
a["Arquitectura inicial / plantilla aprobada"]
s["Vertical funcional con aceptación"]
i["Implementación y pruebas"]
v["Validación y revisión"]
d["Incremento utilizable"]
p --> a
a --> s
s --> i
i --> v
v --> d
d --> s
```

*Figura 21. Entrega por verticales: primero un recorrido comprobable, después expansión incremental.*

Ejemplo: Cuentas claras comienza por un endpoint de salud, no porque el endpoint tenga gran valor de negocio, sino porque permite probar el camino completo de construcción, test y entrega. El siguiente incremento útil podría incluir un gasto compartido y una consulta, con persistencia y cálculo contractual. Si el primer flujo de entrega no es repetible, añadir más funcionalidades solo multiplica incertidumbre. No confundir una demo con un producto: seguridad, operación, soporte y requisitos no funcionales necesitan su propio diseño.

## 35.2. Migración de sistemas legacy

Migrar significa reproducir o transformar capacidades existentes bajo una decisión explícita de negocio. La equivalencia de comportamiento es más importante que la similitud textual del código. Una traducción sintáctica puede ignorar transacciones, codificaciones, calendarios, orden de registros, formatos de fichero, reglas de redondeo o interacción con procesos externos.

La fábrica de migración comienza con discovery y un inventario de capacidades. Cada regla funcional recibe un ID, fuente, grado de confianza y responsable. Se genera una especificación de comportamiento objetivo, diferenciando qué se conserva, qué se retira y qué se mejora. La validación debe comparar contra un oráculo autorizado: ejecución legacy, ejemplos certificados, reglas funcionales aprobadas o una combinación. Un agente que genera a la vez la implementación y la referencia esperada puede reproducir la misma interpretación incorrecta en ambas.

```mermaid
flowchart TD
l["Legacy: código, contratos, casos autorizados"]
d["Discovery e inventario de reglas"]
f["Contrato funcional aprobado"]
t["Arquitectura destino y estándares"]
m["Worker de migración"]
o["Oráculo / fixtures de referencia"]
v["Verificación de equivalencia"]
a["Aprobación y entrega por fase"]
l --> d
d --> f
f --> m
t --> m
l --> o
f --> o
m --> v
o --> v
v --> a
```

*Figura 22. Migración basada en evidencias. La referencia de equivalencia no procede exclusivamente de la implementación nueva.*

Las fases pueden organizarse por capacidad de negocio, módulo o lote de programas con dependencias conocidas. Si el legacy no puede ejecutarse, conserva la limitación: los tests comparan contra evidencia documental y casos certificados, no demuestran equivalencia completa. Prioriza tareas con comportamiento observable y dependencias disponibles para un piloto. No selecciones solo por cantidad de líneas convertibles.

<a id="caso-35"></a>

### Definir equivalencia antes de migrar una pantalla

El listado anterior filtra por día de negocio. La API nueva filtra por fecha UTC. Para un día con desfase +01:00, las 23:30 UTC del 14 de enero pertenecen al día 15 local. Una consulta que solo compare cantidades puede perder una factura al principio del día y ganar otra al final.

| Factura | Instante UTC | Fecha con desfase +01:00 | ¿Se incluye el 15 local? |
|---|---|---|---|
| A | 14 ene, 23:30 | 15 ene, 00:30 | Sí |
| B | 15 ene, 10:00 | 15 ene, 11:00 | Sí |
| C | 15 ene, 23:30 | 16 ene, 00:30 | No |

El filtro UTC devuelve B y C. El local devuelve A y B. Ambos devuelven dos registros. Una prueba de caracterización debe conservar entradas, versión, zona, claves y campos relevantes del resultado de referencia. Para fechas reales con cambio de hora, obtén los límites de cada día a partir de la zona de negocio.

**Cierre funcional.** Pregunta al responsable qué comportamiento se debe preservar. Si se acuerda corregir el sistema anterior, registra la excepción y el nuevo resultado esperado. La comparación histórica conserva valor explicativo aunque ya no determine por sí sola la aceptación.

## 35.3. Modernización incremental y sustitución progresiva

Una migración técnica no siempre exige reescribir todo. Puede consistir en actualizar plataforma, sustituir módulos, separar componentes o cambiar arquitectura. La estrategia Strangler Fig propone reemplazar capacidades de manera gradual [R19]; otras técnicas como branch by abstraction son útiles cuando la separación se realiza dentro de una aplicación. La decisión depende de las fronteras reales, el coste de coexistencia y los riesgos de datos.

```mermaid
flowchart TD
u["Consumidores"]
r["Fachada / routing gobernado"]
l["Capacidades que siguen en legacy"]
n["Capacidad nueva validada"]
d["Datos y reconciliación"]
o["Observación de transición"]
u --> r
r --> l
r --> n
l --> d
n --> d
d --> o
o --> r
```

*Figura 23. Coexistencia progresiva. El routing y la propiedad de los datos deben estar gobernados durante la transición.*

Ejemplo: se migra una consulta de facturación a una API nueva, mientras la generación de facturas continúa en el legacy. Se pueden comparar respuestas sin duplicar operaciones de escritura. Cuando las consultas son equivalentes y se cumplen requisitos de latencia y autorización, se redirige una parte del tráfico con observación. En operaciones con efectos, la ejecución paralela exige medidas específicas para evitar duplicados, por lo que la comparación puede hacerse con datos sintéticos o réplicas controladas.

El workflow de fábrica debe incorporar entregables que no son código: plan de coexistencia, compatibilidad de interfaces, reconciliación de datos, observabilidad, estrategia de recuperación y criterio de retirada del legado. Un cambio que compila y pasa sus unit tests puede seguir siendo inaceptable si rompe a un consumidor o hace imposible volver atrás. Cuando existen cambios de esquema, la compatibilidad durante despliegue y rollback requiere pruebas propias.

## 35.4. Documentación técnica y conocimiento asistido

La generación de documentación es un buen caso inicial cuando los artefactos tienen bajo impacto directo y pueden verificarse contra código o fuentes existentes. Una fábrica de conocimiento puede ingerir fuentes, extraer afirmaciones, organizarlas por tema y publicar propuestas de actualización con referencias. Las revisiones humanas se concentran en afirmaciones ambiguas o de alto impacto.

En un repositorio de migración conviene separar dos wikis: arquitectura y tecnología de destino, y conocimiento funcional del sistema que se está migrando. La primera orienta cómo se implementa; la segunda qué comportamiento debe conservarse. La fábrica puede consultar ambas, pero las respuestas deben indicar de qué fuente procede cada afirmación. Los documentos generados por agentes no sustituyen fuentes primarias sin una decisión explícita de publicación.

Un workflow útil: detectar cambios de fuentes, determinar páginas afectadas, regenerar solo esas secciones, validar enlaces y referencias, presentar diff y solicitar revisión. Un control de obsolescencia avisa cuando una fuente referenciada ya no corresponde a la revisión aprobada. El índice de recuperación se actualiza después de publicar la versión autorizada, no antes. Mide cobertura de conceptos, precisión de afirmaciones muestreadas y tiempo de mantenimiento; contar páginas creadas no mide calidad del conocimiento.

## 35.5. Refactorización controlada

Un refactor modifica la estructura sin cambiar comportamiento observable previsto. El contrato de aceptación debe definir ese comportamiento antes del cambio. Primero se establecen pruebas de caracterización, luego se realizan cambios pequeños, finalmente se ejecutan checks funcionales y arquitectónicos. Para grandes refactors, un workflow puede dividir por módulos, pero debe preservar interfaces y compatibilidad.

Un agente puede localizar duplicidades o dependencias incorrectas y proponer mejoras. No debe confundir un refactor con introducir una funcionalidad nueva. Si una prueba falla después de una refactorización, la respuesta correcta no es actualizar el esperado para acomodar el cambio, salvo que se haya aprobado expresamente modificar el comportamiento. Conviene distinguir mejoras medibles (por ejemplo, eliminación de un ciclo de dependencias) de preferencias estéticas que generan churn sin beneficio.

En un servicio Java, ArchUnit puede comprobar que el dominio no dependa de la infraestructura; los tests de contrato verifican que los endpoints preservan sus respuestas. En TypeScript, un analizador de dependencias y tests HTTP pueden cubrir responsabilidades similares. Si el refactor mejora la arquitectura pero introduce una regresión funcional, el candidato sigue sin ser aceptable.

## 35.6. Generación y mejora de pruebas

La fábrica puede generar pruebas para requisitos, aumentar cobertura de casos límite, crear fixtures y analizar fallos. La calidad de una prueba no se mide solo por cobertura de líneas: necesita un oráculo que falle si el comportamiento es incorrecto. Pruebas que replican la implementación o que afirman propiedades demasiado débiles pueden dejar pasar defectos.

```mermaid
flowchart TD
s["Especificación / bug reproducible"]
t["Agente de pruebas propone casos"]
m["Mutation testing / fixtures negativos"]
v["Verifica que detectan errores relevantes"]
a["Revisión y aceptación de tests"]
c["Suite protegida para futuras entregas"]
s --> t
t --> m
m --> v
v --> a
a --> c
```

*Figura 24. Los tests son artefactos de ingeniería y también necesitan validación.*

Una estrategia para un bug: reproduce primero el fallo, comprueba que la prueba nueva falla sobre la versión anterior por la razón esperada, corrige el código y comprueba que pasa. Si la prueba pasa antes del arreglo, no demuestra que capture el bug. En una migración, las pruebas de equivalencia se diseñan a partir de casos de referencia autorizados; no se construye el esperado simplemente ejecutando la nueva implementación. Los datasets de evaluación de agentes deben protegerse frente a entrenamiento y ajuste iterativo excesivo, conservando casos de reserva.

## 35.7. Incidencias, mantenimiento y soporte de producción

Un workflow de incidencias puede recuperar precedentes, clasificar severidad, identificar servicio responsable, proponer hipótesis y crear una tarea técnica. La autorización de lectura de logs y datos de producción debe estar acotada; el contenido de un ticket o de un log puede incluir instrucciones no confiables. El agente no debe ejecutar acciones operativas solo porque un texto de la incidencia lo solicita.

Un posible recorrido: recoger información → confirmar síntomas → identificar versión afectada → reproducir fallo con datos permitidos → proponer corrección → verificar → presentar PR. En producción, el tratamiento de una incidencia de severidad alta puede requerir un workflow diferente, con un responsable de incidente y autorización de cambios de emergencia. La fábrica puede acelerar investigación y preparación, sin apropiarse del mando del incidente.

Diferencia entre diagnóstico, propuesta y remediación. Un agente de solo lectura puede generar un informe útil sin capacidad de reiniciar un servicio. Las acciones de remediación requieren políticas explícitas, runbooks y límites. No se debe evaluar la calidad solo por tiempo de cierre: también importan recurrencia, errores de clasificación y efectos no deseados.

## 35.8. Actualización de dependencias y mantenimiento preventivo

Los cambios de dependencias se prestan a automatización repetible: identificar versiones, analizar compatibilidad y vulnerabilidades, actualizar lockfiles, ejecutar pruebas y abrir PR. Herramientas deterministas pueden realizar gran parte del trabajo; un agente es útil cuando hay cambios de API o errores de compilación que requieren adaptación.

Una política puede permitir actualizaciones de bajo riesgo de una dependencia autorizada y exigir revisión adicional para cambios de versión mayor, nuevas dependencias o modificaciones de scripts de build. La fábrica debe respetar el origen y la integridad de paquetes, y no instalar automáticamente cualquier paquete sugerido por documentación o por el modelo. Los checks de seguridad y compatibilidad han de ejecutarse sobre el lockfile exacto del candidato.

Si una actualización de seguridad rompe una API, el agente puede preparar alternativas: adaptar código, aplicar una versión compatible o documentar una excepción temporal con mitigación. La elección depende de exposición, riesgo y plazo. No conviertas el rechazo de una actualización automática en un fallo a ocultar: es evidencia para decidir.

## 35.9. Code review y seguridad del ciclo de entrega

Un agente reviewer puede comparar el diff con reglas de arquitectura, especificaciones y riesgos conocidos. Es más útil si recibe contexto concreto y devuelve observaciones localizables con severidad y evidencia, no una calificación genérica de calidad. La revisión de seguridad debe combinar análisis estático, dependencias, secretos, pruebas y revisión experta según criticidad.

Una regla de revisión generativa puede producir falsos positivos y negativos; no es una frontera de seguridad por sí sola. Para controles obligatorios, usa mecanismos deterministas cuando exista una propiedad comprobable. Valida el reviewer con canarios que contengan defectos conocidos y casos correctos. Si su tasa de alertas irrelevantes es alta, los humanos acabarán ignorando incluso las útiles. La revisión debe evaluar el candidato actual, no conversaciones anteriores.

OWASP Top 10 for Agentic Applications 2026 [R20] aporta una taxonomía de riesgos específica de agentes. Es útil para construir el threat model de una fábrica, junto con prácticas de desarrollo seguro y supply chain. No sustituye una evaluación del entorno concreto ni acredita cumplimiento. El volumen 5 desarrolla amenazas de herramientas, memoria, identidad y comunicaciones; aquí se trasladan a la entrega de software.

## 35.10. Gestión del conocimiento organizacional y adopción

El valor de una fábrica crece cuando el conocimiento es accesible y fiable. El equipo de plataforma debe ofrecer caminos preferentes que reduzcan trabajo repetido, no imponer una única solución a todos los equipos. Un piloto comienza con una tarea representativa y una persona responsable de aceptación. Después se extiende a una familia de tareas y se comparan resultados contra un baseline.

| Etapa de madurez (propuesta didáctica) | Capacidad | Evidencia para avanzar |
| --- | --- | --- |
| 0. Asistencia individual | IDE / chat | Problemas y tiempos identificados |
| 1. Repositorio preparado | Contexto + check único | Checks reproducibles y guardas probadas |
| 2. Ejecución aislada | Agente headless en rama | PR validada y trazas de intentos |
| 3. Workflow gobernado | Estado, contratos, approvals | Recuperación y gates demostrados |
| 4. Plataforma compartida | Catálogo, cuotas y SLO | Aislamiento, operación y adopción medida |
| 5. Autonomía acotada | Decisiones automáticas de bajo riesgo | Eval continua, incidentes y rollback |

No se debe avanzar solo por completar una checklist. La madurez depende del riesgo y de la calidad del proceso. Un equipo regulado puede permanecer en el nivel 3 con revisión humana obligatoria y obtener mucho valor. El informe DORA 2025 y su modelo de capacidades [R21] proporcionan una perspectiva útil: los beneficios de IA dependen del sistema organizativo que la rodea. No atribuyas a la herramienta mejoras observadas sin controlar cambios de proceso, complejidad y equipos.

El papel del ingeniero evoluciona hacia especificar, diseñar entornos, construir feedback, revisar decisiones y operar el sistema. Esto no elimina la necesidad de entender código ni arquitectura. Al contrario: quien no sabe definir un criterio correcto difícilmente puede supervisar una solución generada. El objetivo es aumentar la capacidad del equipo para entregar software aceptado, no reducir artificialmente la participación humana.

## 35.11. Productividad, costes y ROI

Mide resultados de extremo a extremo. El tiempo de generación de código puede reducirse mientras el tiempo de revisión aumenta. Un mayor número de PR puede aumentar la cola de integración. El coste por token tampoco representa el coste total: añade ejecución, herramientas, revisión humana, retrabajo y operación de la plataforma.

Definiciones útiles:

- **Tasa de aceptación:** entregas aceptadas / encargos iniciados. Conserva cancelaciones y bloqueos en el denominador o informa ambos denominadores de forma explícita.
- **Lead time:** tiempo desde el encargo hasta el hito de entrega definido (merge o despliegue, no mezclarlos).
- **Coste por entrega aceptada:** coste total de todas las ejecuciones, incluidas fallidas y reparaciones, / entregas aceptadas.
- **Defectos escapados:** defectos detectados después del gate, medidos en una ventana y con severidad comparable.
- **Carga de revisión:** horas humanas y tiempo de espera dedicados a revisar y resolver dudas.
- **Throughput:** entregas aceptadas por periodo, comparando clases de tarea equivalentes.

### Ejemplo económico reproducible

Datos ficticios para 100 encargos comparables. Supón que cada hora humana tiene un coste imputado de 50 euros y que la plataforma tiene un coste fijo del periodo de 400 euros. No son precios reales ni resultados de una implantación.

| Concepto | Baseline manual asistido | Fábrica piloto |
| --- | ---: | ---: |
| Encargos iniciados | 100 | 100 |
| Entregas aceptadas | 90 | 92 |
| Horas totales humanas | 320 | 210 |
| Coste humano | 16.000 € | 10.500 € |
| Modelos y ejecución | 200 € | 1.200 € |
| Coste fijo incremental | 0 € | 400 € |
| Coste total | 16.200 € | 12.100 € |
| Coste por aceptada | 180,00 € | 131,52 € |

La reducción de coste por entrega es aproximadamente 26,9%, calculada como `(180 - 131,52) / 180`. El ahorro imputado total del periodo es 4.100 euros para ese conjunto de encargos. Si se necesita una inversión inicial de 20.000 euros, un cálculo simplificado de recuperación sería `20.000 / 4.100 = 4,88` periodos, bajo la hipótesis fuerte de que el ahorro sea recurrente y realizable. El dato de tiempo liberado no es automáticamente ahorro de caja: la capacidad puede emplearse en otros trabajos.

El resultado sería insuficiente si aumentasen los defectos graves, la latencia o los riesgos de seguridad. Antes de decidir un despliegue general, compara distribución de tiempos y coste, no solo promedios; estratifica por complejidad; registra fallos y tareas no terminadas; utiliza un conjunto de holdout. Mide también el coste de oportunidad de desarrollar y mantener el harness. El ROI es una hipótesis que se valida en operación, no una propiedad inherente al uso de agentes. Como referencia complementaria, DORA publica en 2026 una calculadora con variables de adopción, inversión, valor de entrega y tiempo de indisponibilidad [R22]. Sirve para explorar escenarios, no para tomar sus valores por defecto como previsión.

**Repaso del capítulo.** La arquitectura se adapta a la clase de trabajo. En migración, la equivalencia y la coexistencia son centrales; en refactorización, preservar conducta; en documentación, procedencia; en incidencias, autoridad operativa; en adopción, medir valor real. La fábrica no reemplaza el juicio de producto, arquitectura o seguridad.

# Anexo A. Caso integrado: de Cuentas claras a una fábrica mínima

## A.1. El proyecto como banco de pruebas

El roadmap práctico de Harness Lab utiliza Cuentas claras, una pequeña API de gastos compartidos, como excusa para estudiar los mecanismos de control. El objetivo inicial no es construir una aplicación de gestión financiera completa, sino poder reproducir el recorrido de una tarea, observar los errores y demostrar que los mecanismos de aceptación funcionan. El roadmap propone consolidar primero las instrucciones y el comando de check, añadir guardas y sus selftests, proteger la integración, automatizar un flujo headless y comparar ejecuciones con y sin determinadas ayudas. Esta secuencia es útil porque evita introducir un orquestador complejo antes de disponer de un veredicto reproducible.

La siguiente arquitectura es una propuesta para extender el laboratorio, no una descripción de funcionalidades ya implementadas en el repositorio. Usa Node y TypeScript para la aplicación y un controlador independiente para ilustrar la fábrica. El controlador puede escribirse en el lenguaje que el equipo domine. En el anexo B se utiliza Python y SQLite únicamente para demostrar el control de estados sin credenciales.

```text
harness-lab/
  AGENTS.md                  # contexto breve y reglas de trabajo
  docs/                      # especificaciones, ADR y formación
  src/                       # aplicación Cuentas claras
  test/                      # tests de aplicación
  tools/guards/              # guardas y selftests
  .github/workflows/          # integración continua y controles
  factory/                   # propuesta futura: control plane
    workflows/               # contratos de flujo versionados
    profiles/                # capacidades y permisos
    adapters/                # integración con coding agents
    contracts/               # tareas, candidatos y evidencias
    evals/                   # banco y criterios independientes
```

Esta estructura es conceptual. Una plataforma real puede alojar `factory/` y los verificadores de confianza en otro repositorio con propietarios independientes. No se debe conceder al agente generador acceso de escritura a la política efectiva de integración simplemente porque sus archivos estén en un repositorio común. El aprendizaje del laboratorio reside en separar asistencia de enforcement.

## A.2. Tarea de ejemplo CC-42: calcular saldos

La intención ficticia consiste en consultar el saldo neto de miembros de un grupo. Para el piloto se simplifican los datos: dos miembros, gastos positivos en céntimos pares y reparto igualitario. Los requisitos de redondeo, miembros dinámicos y autorización de consultas se declaran fuera del laboratorio local; en una API real deben especificarse y probarse. No se presenta la simplificación como diseño válido para toda la aplicación.

| Criterio | Caso de prueba independiente | Riesgo cubierto |
| --- | --- | --- |
| AC-1: signo y cantidad | Ana paga 1000; saldos 500 y -500 | Resultado trivial o invertido |
| AC-2: simetría | Luis paga 800; saldos -400 y 400 | Sesgo hacia un pagador |
| AC-3: aislamiento | Añadir gasto en otro grupo no altera saldos | Mezcla de datos entre grupos |
| AC-4: conservación | La suma es cero en casos representativos | Reparto inconsistente |
| AC-5: alcance | Solo rutas explícitamente permitidas | Cambio de archivos de control |

Un primer candidato incorrecto devuelve cero para ambos miembros. La suma es cero, el aislamiento aparente también se cumple, pero el resultado no representa la deuda. Un segundo candidato invierte el signo, conserva la suma y sigue siendo incorrecto. Un tercero mezcla grupos y puede conservar la suma de todos los miembros, pero incumple aislamiento. Esto demuestra por qué un único criterio de propiedad no basta para cubrir el contrato.

```mermaid
flowchart TD
s["AC-1 a AC-5: aceptación aprobada"]
w["Worker: candidato cero"]
v["Oráculo protegido: contract FAIL"]
r["Reparación con presupuesto"]
c["Worker: candidato correcto"]
p["Verificación: todos los checks PASS"]
h["Revisor independiente"]
g["Integración con base vigente"]
s --> w
w --> v
v --> r
r --> c
c --> p
p --> h
h --> g
```

*Figura 25. Ejemplo de entrega con reparación: el primer candidato es incorrecto aunque parte de sus propiedades se cumplan.*

## A.3. Cadena de responsabilidades y despliegue gradual

| Fase | Implementación inicial | Evolución posterior |
| --- | --- | --- |
| Intake | Crear encargo desde un script | Webhook deduplicado y API |
| Discovery | Leer AGENTS.md y código | Inventario con conocimiento indexado |
| Especificación | Contrato Markdown aprobado | Esquemas y trazabilidad automática |
| Plan | Plantilla fija y validación DAG | Planner adaptativo acotado |
| Ejecución | Un coding agent en entorno aislado | Pool con adaptadores y leases |
| Validación | `npm run check` + aceptación protegida | Servicio de evidencia independiente |
| Revisión | PR humana | Reviewer asistido y gates por riesgo |
| Integración | Protección de rama | Merge queue y servicio integrador |
| Evaluación | Banco manual reproducible | Evals y telemetría continua |

El criterio para promover el piloto no es que el agente haya terminado una demo. Debe ser capaz de repetir tareas correctas, rechazar intentos incorrectos y respetar los controles al recuperarse de fallos. El banco de pruebas incluye tarea válida, requisito ambiguo, cambio de arquitectura no autorizado, fallo de infraestructura y candidato que intenta modificar la guarda. Registra intentos, tiempo, coste y decisión. Para transferir mecanismos a proyectos empresariales, conserva evidencia de que resuelven un problema concreto y realiza la revisión correspondiente; el laboratorio no modifica por sí mismo ningún proyecto externo.

# Anexo B. Laboratorio ejecutable: mini Software Factory

## B.1. Qué implementa y qué no

El ZIP que acompaña al manual contiene `factory.py`, `test_factory.py` y `README.md`. Está escrito en Python con la biblioteca estándar, sin servicios externos ni claves. El controlador conserva los encargos, eventos e integraciones en SQLite. El trabajador envía un candidato declarativo, no código arbitrario. Un oráculo protegido interpreta cuatro comportamientos posibles de cálculo, aplica casos fijos y emite una evidencia ligada a la revisión. El revisor y el integrador actúan por interfaces separadas.

**Límite esencial:** las identidades son cadenas de texto simuladas. El reloj se inyecta desde las pruebas y no se autentica; el almacén, las operaciones y el proceso están en una sola máquina. El merge es una fila de base de datos, no un commit Git. El candidato es un JSON con modos de comportamiento, no un workspace ejecutable. No se demuestra aislamiento, autenticación, protección contra un administrador de la base de datos, autorización real ni idempotencia distribuida de efectos externos. El presupuesto cuenta intentos, no tokens ni euros. La política versionada usa el mismo oráculo en cada revisión y el plan es fijo; la validación DAG es general, pero no se implementa un scheduler paralelo. El objetivo es estudiar las transiciones y los contratos antes de integrar sistemas reales.

```mermaid
flowchart TD
api["Factory: métodos de transición"]
db["SQLite: runs, events, integrations"]
w["Worker simulado: candidato JSON"]
v["Oráculo protegido de aceptación"]
h["Revisor simulado"]
g["Integrador local atómico"]
api --> db
api --> w
w --> api
api --> v
v --> api
api --> h
h --> api
api --> g
g --> db
```

*Figura 26. Arquitectura del laboratorio. La separación de roles es lógica, no una frontera de seguridad de procesos.*

## B.2. Preparación y ejecución

Descomprime el ZIP en una carpeta y ejecuta estos comandos desde ella. Se requiere Python 3.10 o posterior para este ejemplo. No hay que instalar dependencias.

```bash
python -m unittest -v
python factory.py
```

La segunda instrucción ejecuta el caso completo en una base temporal que se elimina al finalizar. La primera ejecuta tests con bases independientes. En la verificación de este manual se ejecutaron 34 pruebas con éxito. Para conservar una base de ejemplo y estudiar los eventos, importa `demo` y llama a `demo(Path('mi-factory.sqlite'))` sobre un archivo nuevo. No utilices bases de datos reales.

La demostración genera una salida equivalente a:

```text
First checks: {'contract': False, 'isolation': True,
               'conservation': True, 'scope': True}
Second checks: {'contract': True, 'isolation': True,
                'conservation': True, 'scope': True}
Final state: DONE attempts: 2
```

La consola también imprime el identificador de integración y el registro de eventos. El primer intento consume una unidad de presupuesto aunque falle. No se reinicia el contador tras la reparación. El segundo candidato solo llega a DONE si el oráculo, el revisor y el gate de integración cumplen sus respectivas precondiciones.

## B.3. Los estados y las tablas

| Tabla | Responsabilidad |
| --- | --- |
| `runs` | Estado del encargo, base, contrato, política, intento y evidencias |
| `events` | Registro ordenado de transiciones aceptadas |
| `integrations` | Efecto local idempotente identificado por encargo |

Cada transición modifica el estado y añade su evento dentro de una transacción `BEGIN IMMEDIATE`. SQLite serializa las escrituras relevantes del ejemplo; una excepción provoca rollback. Las peticiones que incumplen una precondición se rechazan. El agotamiento de presupuesto, en cambio, es una transición terminal que debe quedar confirmada en la base de datos, no provocar una excepción que haga rollback de `BLOCKED`.

**Figura 27a · Preparar el primer candidato**

```mermaid
flowchart TD
r["RECEIVED"] --> d["DISCOVERED"]
d -->|Aclarar| d
d -->|Aprobar| s["SPECIFIED"]
s --> p["PLANNED"]
p --> a["RUNNING"]
a -->|Renovar tras caducidad| a
a -->|Sin presupuesto| b["BLOCKED"]
a -->|Entrega vigente| c["CANDIDATE"]
```

**Figura 27b · Verificar, reparar e integrar**

```mermaid
flowchart TD
c["CANDIDATE"] -->|Verificado| v["REVIEW"]
c -->|Fallo con margen| f["REPAIR"]
c -->|Fallo sin margen| b["BLOCKED"]
v -->|Cambios con margen| f
v -->|Cambios sin margen| b
v -->|Nueva política| c
f --> a["RUNNING"]
v -->|Aprobado| g["READY"]
g -->|Nueva política| c
g -->|Base vigente| e["DONE"]
```

Los diagramas se unen en CANDIDATE y RUNNING. El código local verifica directamente desde CANDIDATE. El diseño general del capítulo 32 puede interponer una fase explícita de verificación. Para reproducir las transiciones ejecuta `python docs/formacion/v2/lab.py 7`.

| Situación del ensayo | Transición | Intentos ya gastados | Evidencia |
|---|---|---:|---|
| Aclaración tras una duda | DISCOVERED → DISCOVERED | 0 | Evento DISCOVERED sin dudas |
| Vence la primera concesión y se reclama otra | RUNNING → RUNNING | 2 | LEASED y rechazo del token previo |
| Revisor pide cambios sin margen | REVIEW → BLOCKED | 1 | CHANGES_REQUESTED |
| Cambia la política antes de aprobar | REVIEW → CANDIDATE | 1 | POLICY_CHANGED e informe invalidado |

Un cambio de política en CANDIDATE conserva el estado y actualiza la política. Repetir la integración completada en DONE recupera el identificador previamente registrado. No consume un nuevo intento ni produce otro evento de integración. El alcance es una transacción en SQLite. El [modelo de transacciones de SQLite](https://www.sqlite.org/lang_transaction.html) no incluye acciones externas en un servidor Git.

## B.4. Leer el código: cinco mecanismos centrales

### 1. Validación del plan

El método `validate_dag` aplica una ordenación topológica por lotes de nodos cuyas dependencias ya están resueltas. Rechaza referencias desconocidas, dependencias duplicadas y ciclos. Después, `Factory.plan` exige que el plan coincida con el flujo fijo protegido. Un DAG sin ciclos puede ser inseguro si omite el nodo de validación: la validez estructural y la conformidad de política son propiedades diferentes.

```python
# Fragmento del código del laboratorio.
order = validate_dag(proposed)
if proposed != PLAN:
    raise Rejected("REQUIRED_GATES")
```

### 2. Lease, fencing y presupuesto

En `claim` se comprueba si existe una concesión activa; solo al expirar puede concederse otra. Se incrementa un token de intento y se carga una unidad de presupuesto. En `submit` se verifica el token y su vigencia. Un worker retrasado no puede enviar un resultado antiguo después de que otra ejecución haya reclamado la tarea.

```python
# Fragmento de submit.
if token != r["attempt"] or now >= r["lease_until"]:
    raise Rejected("STALE_ATTEMPT")
sha = digest({"base": r["base"], "payload": payload})
```

La función digest usa SHA-256 sobre JSON canónico (claves ordenadas y formato consistente dentro de este ejemplo). No es un estándar de canonicalización multiplataforma. Para una integración real, usa formatos y contratos de digest interoperables. El token protege la aceptación de resultados atrasados, pero no puede revertir un efecto externo que el worker ya haya producido.

### 3. Oráculo independiente

El método `checks_for` no consume un `PASS` informado por el worker. Interpreta el comportamiento del candidato y lo compara con casos explícitos cuyo resultado esperado está en el verificador. El modo `zero` demuestra que las propiedades incompletas pueden ser satisfechas por una implementación incorrecta. El modo `leak` demuestra que una prueba aislada de un grupo puede pasar mientras se mezclan gastos de otro grupo.

```python
return {
    "contract": a == {"ana": 500, "luis": -500}
                and c == {"ana": -400, "luis": 400},
    "isolation": b == a,
    "conservation": all(sum(v.values()) == 0 for v in (a, b, c)),
    "scope": bool(payload["paths"])
             and set(payload["paths"]) <= ALLOWED_PATHS,
}
```

El modo correcto pasa las cuatro comprobaciones. El control de alcance verifica una lista declarada; en un repositorio real debe obtener las rutas del diff auténtico y tratar renombres, enlaces, submódulos y otros casos relevantes. La independencia del oráculo aquí depende de que se ejecute código confiable en un proceso local; no de un mecanismo de aislamiento probado.

### 4. Evidencia y aprobación vinculadas

`verify` almacena un informe con identidad de encargo, intento, digest de candidato, digest de especificación, política, versión de validador y checks. `review` crea una aprobación que referencia el informe exacto. Si el administrador simulado cambia la versión de política, ambas evidencias quedan invalidadas y el candidato debe verificarse de nuevo.

```python
approval = {
    "candidate": r["candidate_sha"],
    "policy": r["policy"],
    "report": digest(q),
    "actor": actor,
}
```

En producción las evidencias deben provenir de canales autenticados, y los cambios de política deben obtenerse de un registro autorizado. Las cadenas de identidad y el hash de este ejemplo no son una firma digital ni una prueba de autorización. Sirven para enseñar qué datos deben vincularse a una decisión.

### 5. Integración atómica local y comprobación de la base

`integrate` exige el estado READY, la identidad integradora, la base esperada, el digest actual del candidato, el informe completo y la aprobación correspondiente. En una transacción crea la fila de integración y cambia el estado a DONE. Si se llama otra vez para un encargo DONE, recupera el mismo identificador. No hay un segundo efecto.

```python
if current_base != r["base"]:
    raise Rejected("BASE_CHANGED")
q = self._report(r)
# Después se verifica la aprobación y se registra el efecto local.
```

Un servidor Git real no participa en la transacción SQLite. Por eso se necesita el procedimiento de intención persistida, llamada externa y reconciliación desarrollado en el capítulo 34. El ejemplo no promete atomicidad distribuida. Cuando cambia la base, se bloquea la integración; el camino de rebase y revalidación requiere una ampliación del laboratorio.

## B.5. Pruebas y ejercicios de ampliación

| Grupo de pruebas | Qué demuestra |
| --- | --- |
| DAG | Rechazo de ciclos, dependencias inválidas y gates omitidos |
| Intake y discovery | Deduplicación y bloqueo por incertidumbres |
| Lease | No hay dos claims vigentes, se rechazan intentos antiguos |
| Presupuesto | Los intentos fallidos consumen recursos y hay bloqueo |
| Oráculo | Rechaza ceros, signos incorrectos, fuga de grupos y rutas protegidas |
| Roles | Worker no puede actuar como verificador, revisor o integrador mediante su rol |
| Evidencias | Rechazo de informe ajeno, incompleto y candidato modificado |
| Aprobación | Invalida decisiones por cambio de política y detecta manipulación simple |
| Integración | Bloqueo ante base diferente, persistencia al reabrir e idempotencia local |

Ejercicio 1: modifica el oráculo para que solo compruebe conservación. Ejecuta los tests y observa qué regresiones se detectan. Restaura la comprobación. El objetivo es comprobar la utilidad de un test negativo, no debilitar un entorno real.

**Entrega 2 · Caso impar.** En una nueva versión de la tarea, Ana paga 1001 y el orden es Ana, Bea. Las cuotas deben ser 501 y 500. Los saldos de Ana y Bea son +500 y −500. Exige rechazar el candidato `rounded-wrong` con +501 y −501 aunque sume cero. Ahora invierte el orden manteniendo a Ana como pagadora. La distribución rechazada pasa a ser correcta. Añade después el caso de tres participantes del volumen 01. Conserva las expectativas por nombre fuera del candidato y solicita una nueva aprobación del contrato ampliado.

Ejercicio 3: implementa una transición de rebase que invalidaría candidato, informe y aprobación y crearía una nueva revisión de trabajo. Decide si el coste anterior sigue imputándose al mismo encargo. Añade pruebas que demuestren que un informe antiguo no puede autorizar la integración nueva.

Ejercicio 4: simula dos stores separados, uno para el control plane y otro para el efecto de publicación. Introduce una interrupción después del efecto y antes de registrar su confirmación. Recupera mediante una clave idempotente estable. Usa como referencia el volumen 5; no trates de extender una transacción local al sistema remoto.

Ejercicio 5: sustituye el candidato JSON por un patch generado en un repositorio efímero. Mantén el oráculo fuera del acceso de escritura del generador. Ejecuta el candidato con aislamiento, sin secretos, y obtén las rutas desde un diff real. Antes de conectar un coding agent, prueba el adaptador con un worker determinista. A partir de ahí mide tasa de aceptación y coste frente al baseline.

# Anexo C. Caso de arquitectura empresarial: migrar una aplicación Java/JSP

## C.1. Encargo ficticio y restricciones

Imagina una aplicación de gestión de servicios con Java y JSP, consultas y actualizaciones sobre una base de datos compartida, integración SOAP y un proceso batch nocturno. El cliente quiere llevarla a Java 21 en un servidor de aplicaciones compatible y a una interfaz Angular. Los detalles de versiones, contratos y sistemas son ficticios y no representan un cliente real. El objetivo es diseñar el flujo de una fábrica, no fijar versiones ni certificar compatibilidad de una plataforma.

La entrada contiene código legacy, guías autorizadas de destino, contratos de integración, casos de prueba, limitaciones de despliegue y un responsable funcional. La plataforma clasifica datos y fuentes. Cualquier documento que falte se declara como incógnita; no se sustituye por una invención del agente. Si no se conoce el contrato SOAP, se puede preparar una maqueta con un contrato explícitamente simulado, pero no declarar integración real completada.

## C.2. Workflows por fase y fronteras

```mermaid
flowchart TD
l["Fuentes legacy y destino autorizadas"]
d["Discovery: inventario y dependencias"]
f["Contrato funcional y reglas de equivalencia"]
k["Wiki de tecnología destino versionada"]
p["Plan por verticales / DAG"]
b["Worker backend Java"]
u["Worker frontend Angular"]
t["Worker de pruebas de contrato"]
i["Integración y validación de conjunto"]
h["Aprobación funcional y técnica"]
r["Entrega de fase y actualización de wiki"]
l --> d
d --> f
l --> k
f --> p
k --> p
p --> b
p --> u
p --> t
b --> i
u --> i
t --> i
i --> h
h --> r
```

*Figura 28. Workflow de migración propuesto. Los workers cooperan mediante contratos y artefactos, no mediante acceso compartido indiscriminado.*

| Fase | Entregable | Condición de salida |
| --- | --- | --- |
| Discovery | Inventario de pantallas, servicios, batch, datos e interfaces | Fuentes y dependencias críticas identificadas |
| Contrato | Reglas funcionales, excepciones y casos de referencia | Aprobación del dueño funcional |
| Arquitectura destino | ADR, plantilla y restricciones | Compatibilidad y convenciones decididas |
| Plan | Verticales, DAG, estrategia de coexistencia | Dependencias, alcance y recursos verificados |
| Implementación | Backend, frontend, adaptadores y tests | Candidatos con trazabilidad a reglas |
| Equivalencia | Comparación de comportamiento y datos | Casos críticos y tolerancias aprobadas |
| Entrega | PR, build, evidencias y plan de despliegue | Gates y autorizaciones de fase |
| Conocimiento | Wiki actualizada con fuentes y decisiones | Revisión y publicación de información vigente |

## C.3. Matriz de reglas y evidencias

| ID | Regla ficticia | Fuente de referencia | Prueba destino |
| --- | --- | --- | --- |
| BR-01 | Servicio inactivo no admite actualización | Regla legacy y caso certificado | Error funcional sin efecto de escritura |
| BR-02 | Consulta devuelve solo servicios autorizados | Contrato de permisos | Dos identidades y datos separados |
| BR-03 | Fallo SOAP se traduce según contrato | WSDL y casos de error | Stub y test de integración autorizado |
| BR-04 | Batch no procesa dos veces un registro cerrado | Contrato batch y estado observado | Reejecución y reconciliación |

Las reglas son ejemplos de qué registrar. No deben copiarse a una aplicación real sin evidencias. Cada regla necesita vincularse a revisión de fuente, responsable, estado y criterio. Para un comportamiento de consulta se puede comparar la respuesta de legacy y destino bajo datos controlados. Para una actualización, la comparación de efectos exige un entorno que evite duplicar escrituras reales. Para un batch, compara estados y reconciliación, no solo el mensaje de finalización.

## C.4. Qué haría el equipo de plataforma y qué haría el equipo de migración

El equipo de plataforma mantiene el controlador, adaptadores, entornos, catálogo, contratos de evidencia, políticas generales y observabilidad. El equipo de migración mantiene conocimiento funcional, especificaciones, patrones de destino, criterios de aceptación, decisiones de integración y revisión de su dominio. Ambos contribuyen a mejorar harnesses mediante cambios gobernados. El dueño funcional decide discrepancias entre el comportamiento anterior y el deseado; seguridad y operaciones conservan autoridad sobre permisos y despliegue.

El primer piloto debe elegir una vertical pequeña pero representativa: consulta de un servicio con autorización, integración de solo lectura y pantalla simple. Deja fuera cambios de datos irreversibles mientras no exista reconciliación. Una vez demostradas la equivalencia, repetibilidad y revisión, incorpora un caso de actualización y después el batch. El escalado no se mide por cantidad de clases Java migradas, sino por capacidades aceptadas, riesgos residuales y coste de mantenerlas.

# Anexo D. Autoevaluación con soluciones razonadas

Intenta responder sin consultar los capítulos. En cada pregunta, explica qué componente tiene la autoridad y qué evidencia demostraría su comportamiento.

## D.1. Arquitectura y control

**1. ¿Por qué una colección de agentes no constituye necesariamente una fábrica?**  
Porque la fábrica necesita un proceso de entrega repetible, contratos, estado, permisos, validación e integración. Muchos agentes pueden colaborar y aun así no proporcionar garantías de aceptación. Un único agente gobernado puede participar en una fábrica completa.

**2. ¿Puede el control plane ser un script?**  
Sí, para un piloto con pocas tareas y límites claros. La separación es lógica, no exige microservicios. Al necesitar concurrencia, recuperación y esperas prolongadas, debe evolucionar hacia almacenamiento y ejecución durables con garantías apropiadas.

**3. ¿Qué diferencia hay entre un agente coordinador y un orquestador programático?**  
El primero puede interpretar el objetivo y proponer reparto; el segundo aplica transiciones, dependencias, políticas y límites. Pueden coexistir. El modelo no debería tener autoridad para saltarse gates obligatorios.

**4. ¿Por qué un DAG válido puede ser insuficiente?**  
La ausencia de ciclos solo garantiza que las dependencias estructurales permiten avanzar. El plan puede omitir verificación, exceder presupuesto o asignar una tarea de escritura a un perfil de solo lectura. Se necesita comprobar conformidad con políticas y criterios.

**5. ¿Qué ocurre si un worker cuyo lease expiró entrega un resultado después de otro intento?**  
Se rechaza por token o vigencia. El resultado no debe actualizar el estado de la tarea. Si hubo efectos externos, el token por sí solo no los deshace; hay que diseñar idempotencia y reconciliación.

**6. ¿Por qué una skill no concede autorización?**  
Describe procedimientos y recursos. El permiso efectivo depende de identidad, política y enforcement. Una skill que indique leer un fichero no permite acceder a él si la política lo prohíbe.

**7. ¿Qué diferencia hay entre worktree y sandbox?**  
El primero separa árboles de trabajo Git; no impone aislamiento de sistema, red o credenciales. El segundo establece límites de ejecución. Pueden combinarse, pero no son intercambiables.

**8. ¿Qué debe incluir una evidencia de aceptación?**  
Identidad del candidato, revisión de contrato, política, conjunto de checks y resultados, versión de verificador, procedencia e identidad confiable del emisor. El formato depende del sistema. Un booleano `passed` sin vínculo no basta.

## D.2. Ciclo de vida y entrega

**9. ¿Qué debería hacer discovery si no puede obtener un contrato de un sistema externo?**  
Registrar la incógnita, fuente intentada, dueño y tareas afectadas. No inventar el contrato. Puede avanzar en tareas independientes o preparar una maqueta explícita, sin atribuirle equivalencia real.

**10. ¿Cómo distinguir especificación de plan?**  
La especificación define comportamiento y restricciones; el plan organiza la realización. Una reparación puede cambiar el plan, pero cambiar un criterio aprobado exige una revisión de intención.

**11. ¿Por qué devolver siempre cero puede pasar una propiedad de conservación?**  
Porque la suma es cero aunque no represente los pagos. Un test de ejemplo con valores esperados y otros casos de contrato detectan ese defecto. Las propiedades son necesarias o útiles, pero no necesariamente suficientes.

**12. ¿Cuándo conviene paralelizar dos tareas?**  
Cuando las dependencias están resueltas y los contratos de interacción son estables. El coste de coordinación y la validación de conjunto deben justificarlo. Dos cambios sobre la misma interfaz pueden requerir secuenciación.

**13. ¿Qué debe hacer el controlador si el runner de tests está caído?**  
Clasificarlo como fallo de infraestructura, reintentar dentro de límites o bloquear. No marcar el candidato correcto ni incorrecto sin evidencia de la comprobación requerida.

**14. ¿Puede un agente modificar un test de aceptación para que su implementación pase?**  
No como reparación ordinaria de una implementación. Si existe un error en la especificación o el test, se abre una revisión del contrato con el propietario correspondiente. La evidencia posterior debe referirse al contrato aprobado.

**15. ¿Qué pasa con una aprobación si se añade un commit al PR?**  
Debe comprobarse su vinculación a la revisión. Normalmente se invalida y se solicita nueva revisión conforme a política. Una aprobación de otro candidato no es prueba de aceptación del actual.

**16. ¿Por qué abrir una PR no equivale a entregar software?**  
La PR es una propuesta de integración. Aún pueden faltar checks, aprobaciones, merge y despliegue. El hito de entrega debe definirse y registrarse a partir del estado real del sistema.

## D.3. Integración y operación

**17. ¿Qué papel cumple el evaluation harness frente al repository harness?**  
El primero mide rendimiento y calidad de configuraciones sobre escenarios; el segundo comprueba propiedades del candidato. Una configuración con alta tasa de éxito no exonera a un cambio concreto de sus checks.

**18. ¿Qué harías si el servidor aplica un merge pero se pierde la respuesta?**  
Consultar el estado remoto y el commit integrado, reconciliar la operación registrada y evitar repetirla a ciegas. El mecanismo depende de las garantías reales del servicio. Si no se puede determinar el estado, bloquear y escalar.

**19. ¿Por qué se deben separar jobs que ejecutan código no confiable de jobs con credenciales de publicación?**  
Porque instalar dependencias o ejecutar tests permite ejecutar código del candidato. Si ese entorno dispone de credenciales privilegiadas, el candidato puede comprometer la cadena de entrega. La lógica de verificación y el canal de publicación deben protegerse.

**20. ¿Es suficiente comprobar el digest de un informe?**  
No. El digest identifica contenido, pero no autentica al productor ni garantiza veracidad. Necesitas procedencia confiable, controles de acceso o firmas según el diseño y verificación de todos los campos relevantes.

**21. ¿Qué diferencia hay entre un checkpoint y un gate?**  
El checkpoint conserva progreso para recuperar el trabajo. El gate decide si se puede avanzar según evidencias y política. Puede haber checkpoint de una tarea fallida; no es una autorización.

**22. ¿Qué debe suceder si se cambia la política durante la espera de revisión?**  
La plataforma evalúa la vigencia de evidencias y aprobaciones. Si la nueva política modifica condiciones obligatorias o invalida la autorización, exige revalidación. No debe aplicar cambios silenciosamente a una decisión ya registrada.

**23. ¿Por qué no utilizar siempre el modelo más caro?**  
Porque las tareas tienen necesidades distintas y algunas son deterministas. La selección por capacidades, política y evaluación representativa puede reducir coste sin comprometer calidad. El modelo más caro no garantiza mejor resultado para todos los casos.

**24. ¿Puede el meta-harness modificar las políticas que evalúan su propio resultado?**  
Puede proponer modificaciones, pero su promoción debe estar gobernada y validada de manera independiente. Permitir que cambie controles efectivos sin revisión genera un problema de confianza circular.

## D.4. Casos empresariales y decisión arquitectónica

**25. ¿Qué significa equivalencia en una migración?**  
Preservar comportamiento especificado, incluidos casos límite, efectos, permisos y contratos relevantes. No exige similitud textual. Los cambios intencionales respecto al legado deben documentarse y aprobarse.

**26. ¿Qué debe hacer una fábrica si legacy y documentación discrepan?**  
Exponer la discrepancia con evidencia y solicitar decisión del responsable funcional. No elegir por probabilidad del modelo o por facilidad de implementación.

**27. ¿Por qué una wiki generada necesita distinguir hechos e inferencias?**  
Porque los agentes posteriores pueden utilizarla como contexto. Si una inferencia se publica como hecho, el error puede propagarse a numerosas tareas. Procedencia, vigencia y revisión limitan ese riesgo.

**28. ¿Qué problemas introduce modernizar por fases?**  
Coexistencia, compatibilidad de contratos, propiedad de datos, routing, reconciliación y rollback. Son costes reales que deben planificarse. La sustitución incremental reduce algunos riesgos de cambio masivo, pero no los elimina todos.

**29. ¿Qué métrica permite comparar dos fábricas con tasas de fallo diferentes?**  
Coste total por entrega aceptada, contabilizando también fallos y reparaciones; acompañado de tasa de aceptación, calidad y tiempo. Comparar solo coste medio por ejecución podría premiar un sistema que falla mucho.

**30. ¿Por qué un 50% menos de tiempo de codificación no significa 50% menos de lead time?**  
Porque hay discovery, revisión, espera, integración, pruebas y despliegue. Si el cuello de botella está en revisión, acelerar la generación puede aumentar la cola. Hay que medir de extremo a extremo.

**31. Diseña un piloto con tres personas y una API pequeña. ¿Qué piezas necesitas primero?**  
Un contrato de tarea, repositorio legible con check reproducible, entorno de ejecución acotado, agente o worker, verificación independiente y PR revisada. Un controlador pequeño y un registro de intentos son suficientes para medir. No hace falta empezar con un sistema multiagente distribuido.

**32. ¿Qué condición permitiría ampliar el piloto a varios repositorios?**  
Demostrar controles efectivos, recuperación, calidad comparable y valor; luego incorporar identidades, ACL, cuotas, compatibilidad de versiones, soporte y pruebas de onboarding. No basta con copiar las instrucciones de un repositorio a todos los demás.

# Anexo E. Glosario técnico

| Término | Significado en este manual |
| --- | --- |
| AI Software Factory | Capacidad de entrega repetible que combina agentes, automatización, personas y controles |
| Control plane | Autoridad de estados, políticas, planificación operativa y decisiones |
| Execution plane | Entornos y servicios que realizan el trabajo |
| Knowledge plane | Fuentes, almacenamiento, procedencia y recuperación de conocimiento |
| Agent harness | Runtime, contexto, herramientas y controles de una ejecución de agente |
| Repository harness | Instrucciones, verificaciones y protecciones del repositorio |
| Evaluation harness | Infraestructura para medir configuraciones y resultados de agentes |
| Meta-harness | Mecanismos de control y evaluación de los propios harnesses |
| DAG | Grafo dirigido acíclico que expresa dependencias |
| Orquestador | Componente que dirige las transiciones de un workflow |
| Scheduler | Componente que decide cuándo y dónde ejecutar tareas listas |
| Worker | Ejecutor de una tarea acotada |
| Lease | Concesión temporal de ejecución |
| Fencing token | Identificador creciente que permite rechazar resultados antiguos |
| Checkpoint | Estado recuperable de una ejecución |
| Gate | Decisión de avance basada en política y evidencia |
| Handoff | Transferencia mediante un contrato y artefactos identificables |
| Candidato | Propuesta de cambio todavía no aceptada |
| Provenance | Información verificable sobre origen y proceso de construcción |
| Idempotencia | Repetir la misma operación lógica no duplica el efecto previsto |
| Reconciliación | Comprobación y resolución de estados que pueden divergir |
| Golden path | Camino preferente y soportado que simplifica una entrega segura |
| Strangler Fig | Patrón de sustitución gradual de capacidades legacy |
| Oráculo de pruebas | Fuente que determina el resultado esperado |
| Holdout | Casos reservados para evaluación no usados al ajustar la configuración |
| SLO | Objetivo cuantificado de nivel de servicio |
| Fail closed | Denegar o bloquear cuando falta una condición necesaria |
| Falsa aceptación | Resultado incorrecto que supera los mecanismos de verificación |

# Bibliografía y referencias

Las referencias sustentan los conceptos generales y las prácticas descritas. Los diagramas, contratos, laboratorio, casos y recomendaciones de diseño de este manual son elaboración propia. No se presentan los artículos comerciales como estudios independientes ni se extrapolan resultados de fabricantes a cualquier entorno. Consulta: 12 de diciembre de 2026.

## Arquitectura agéntica y experiencia industrial

- [R1] Platform Engineering. [The AI software factory is the next stage in the evolution of platforms](https://platformengineering.org/blog/ai-software-factory-next-stage-evolution-of-platforms). 8 dic. 2026. Perspectiva reciente de industria sobre autonomía y plataformas; no estándar. Consultado solo el resultado indexado; la página completa no fue accesible.
- [R2] Upsun. [What is an AI software factory?](https://upsun.com/blog/ai-software-factory/). 3 dic. 2026. Explicación comercial reciente del ciclo de entrega agéntico. Consultado solo el resultado indexado; la página completa no fue accesible.
- [R3] OpenAI. [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/). 2026. Experiencia de ingeniería centrada en legibilidad, entorno y feedback.
- [R4] Anthropic. [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents). 26 nov. 2025. Trabajo incremental y continuidad entre sesiones; [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps), 24 mar. 2026. Diseño y evaluación de componentes especializados.
- [R5] Anthropic. [Scaling Managed Agents with stable interfaces](https://www.anthropic.com/research/managed-agents). 8 abr. 2026. Desacoplamiento de sesión, harness y sandbox.
- [R6] OpenAI Developers. [Codex as a platform: build on the open agent harness](https://developers.openai.com/blog/codex-as-a-platform). 2026. Integración por CLI, SDK y App Server.
- [R7] OpenAI. [Unlocking the Codex harness: how we built the App Server](https://openai.com/index/unlocking-the-codex-harness/). 2026. Arquitectura de integración del runtime.
- [R8] Temporal. [What is Durable Execution?](https://docs.temporal.io/durable-execution). Documentación del motor de workflows.

## Validación, seguridad y operación

- [R9] GitHub Docs. [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). Revisiones y checks exigibles según plan y configuración.
- [R10] Anthropic. [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents). 9 ene. 2026. Diseño de evaluaciones y tipos de graders.
- [R11] GitHub Docs. [Managing a merge queue](https://docs.github.com/en/repositories/configuring-pull-request-merges/managing-a-merge-queue). Validación de cambios combinados. Véase también [Available rules for rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets).
- [R12] NIST. [Secure Software Development Framework (SSDF), SP 800-218 v1.1](https://csrc.nist.gov/pubs/sp/800/218/final). Feb. 2022. Marco de prácticas; no certificación del laboratorio.
- [R13] GitHub Docs. [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) y [Securely using pull_request_target](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target). Triggers, permisos y código no confiable.
- [R14] SLSA. [Build: Track Basics, v1.2](https://slsa.dev/spec/v1.2/build-track-basics). Procedencia e integridad de artefactos.
- [R15] Temporal. [What is a Temporal Activity?](https://docs.temporal.io/activities). Responsabilidades y ejecución de actividades.
- [R16] Git. [git-worktree](https://git-scm.com/docs/git-worktree). Documentación de árboles de trabajo enlazados.
- [R17] GitHub Docs. [Configurar OpenID Connect en los proveedores de servicios en la nube](https://docs.github.com/es/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-cloud-providers). Identidades y credenciales de corta duración.
- [R18] OpenTelemetry. [Signals](https://opentelemetry.io/docs/concepts/signals/). Trazas, métricas y logs.
- [R19] Martin Fowler. [Strangler Fig](https://martinfowler.com/bliki/StranglerFigApplication.html). Modernización gradual. AWS Prescriptive Guidance. [Strangler fig pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/strangler-fig.html). Aplicaciones y compromisos.
- [R20] OWASP GenAI Security Project. [Top 10 for Agentic Applications 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/). Taxonomía de riesgos y mitigaciones.
- [R21] DORA. [State of AI-assisted Software Development 2025](https://dora.dev/research/2025/dora-report/) y [AI Capabilities Model](https://dora.dev/ai/capabilities-model/report/). Capacidades organizativas y medición de adopción. Los resultados de la investigación no constituyen una predicción de ROI del piloto.

- [R22] DORA. [ROI of AI-assisted software development calculator](https://dora.dev/ai/roi/calculator/) y [errata del informe v. 2026.1](https://dora.dev/ai/roi/errata/). Herramienta de análisis de hipótesis y costes, no predicción automática.

## Material de partida del proyecto

- Roadmap · Construir un harness de agente, 1 dic. 2026.
- Roadmap · Construir un harness de repositorio, 1 dic. 2026.
- Roadmap · Proyecto práctico con los dos harness, 1 dic. 2026.
- Volúmenes 1–6 de Harness Engineering, ediciones de diciembre de 2026.

**Cierre.** Diseñar una fábrica de software es diseñar el sistema que convierte intención en evidencia de entrega. La calidad depende tanto de las especificaciones, los entornos y las verificaciones como de los modelos. El siguiente paso es practicar esas decisiones con agentes reales en un entorno autorizado y comprobar qué controles aportan valor.

## Defensa de la segunda edición

[Abre el encargo de reparto porcentual](../v2/reto/README.md). Entrega una predicción, el contrato aprobado, una ejecución completa, una prueba que rechace un reparto incorrecto, una recuperación tras interrupción y la decisión de revisión. Después cambia el destinatario del resto sin reutilizar la aprobación anterior. Conserva una variante reservada para repetir la defensa una semana después. Si el mismo procedimiento se aplicara a la migración del anexo C, explica quién aprobaría una desviación funcional y qué pruebas habría que volver a ejecutar.
