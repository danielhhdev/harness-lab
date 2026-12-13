# Repaso sin pistas · Volumen 06

[Volver al itinerario](10-estudio.md) · [Informe del volumen](06.md)

Estas 36 fichas reorganizan el cuestionario original. La numeración es continua dentro del volumen. Antes de desplegar una respuesta, contesta en voz alta o por escrito y aporta un caso propio. Puntúa 0 si no puedes explicarlo, 1 si necesitas una pista y 2 si puedes justificarlo con evidencia. Repite al día siguiente las fichas de 0 o 1. Para las de 2 cambia el caso la próxima semana.

### 06 · 01

¿Por qué un servidor MCP no es un agente? ¿Cómo se conecta el modelo con una herramienta MCP?

<details>
<summary>Contrastar con el manual</summary>

MCP publica capacidades a una aplicación; no define el loop de razonamiento del modelo. El modelo propone una llamada, el host valida la acción y su cliente se comunica con el servidor. El servidor aplica además autorización de dominio. Puede haber un agente detrás de una herramienta, pero esa decisión es de implementación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1865) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1876)

</details>

### 06 · 02

¿Qué cambia en MCP 2026-07-28 respecto a las sesiones de transporte? ¿Impide que un servidor conserve estado?

<details>
<summary>Contrastar con el manual</summary>

La revisión de julio adopta un núcleo de petición/respuesta sin sesión de transporte obligatoria, con información autocontenida y descubrimiento opcional. El estado de negocio puede persistirse en una base de datos o referenciarse mediante handles explícitos. Hay que fijar y probar la revisión soportada en ambas partes.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1866) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1877)

</details>

### 06 · 03

Un cliente recibe una petición de confirmación mediante MRTR. ¿Qué datos debe verificar antes de aplicar el efecto?

<details>
<summary>Contrastar con el manual</summary>

Identidad, recurso, parámetros exactos, caducidad, propósito, política vigente e integridad de la continuación. Una confirmación de una acción no puede autorizar una acción distinta. El servicio que produce el efecto debe realizar la comprobación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1867) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1878)

</details>

### 06 · 04

¿Cuándo usarías A2A y cuándo una función interna tipada?

<details>
<summary>Contrastar con el manual</summary>

A2A encaja al cruzar la frontera de un agente remoto con implementación independiente y necesidad de seguimiento de trabajo. Una función tipada suele ser más sencilla para componentes internos con un contrato local y sin despliegue separado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1868) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1879)

</details>

### 06 · 05

¿Por qué una Agent Card no prueba que el servicio esté autorizado a operar sobre tus datos?

<details>
<summary>Contrastar con el manual</summary>

Es una declaración de capacidades y acceso. Hay que autenticar al servicio, comprobar su procedencia y aplicar una política de datos. El texto «seguro» o «revisor» no otorga permisos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1869) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1880)

</details>

### 06 · 06

¿Qué diferencia ACP de AG-UI? ¿Pueden coexistir?

<details>
<summary>Contrastar con el manual</summary>

ACP se centra en clientes de agentes de desarrollo y sus sesiones; AG-UI en la comunicación por eventos con interfaces de usuario. Pueden coexistir en un sistema que integra un IDE y un portal web. Los controles de negocio son independientes de ambas interfaces.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1870) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1881)

</details>

### 06 · 07

¿Qué diferencia AGENTS.md, una skill y un hook? ¿Cuál es por sí mismo una barrera de seguridad?

<details>
<summary>Contrastar con el manual</summary>

AGENTS.md orienta el trabajo en un repositorio; una skill encapsula un procedimiento seleccionable; un hook ejecuta lógica en un evento del runtime. Ninguno proporciona por sí solo una barrera universal: un hook puede aplicar una política en una ruta concreta, pero la autoridad de efectos requiere cobertura y controles externos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1871) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1882)

</details>

### 06 · 08

Un informe cumple su JSON Schema, pero cita un commit antiguo. ¿Debe aceptarse?

<details>
<summary>Contrastar con el manual</summary>

No. El esquema asegura la forma, no la relación con el estado real. La evidencia debe corresponder al commit y tarea actuales, provenir de una fuente de confianza y cumplir los criterios semánticos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1872) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1883)

</details>

### 06 · 09

¿Qué diferencia hay entre el CLI de Codex, su App Server y una API gestionada de agentes?

<details>
<summary>Contrastar con el manual</summary>

El CLI ofrece ejecución interactiva o automatizada; el App Server expone una interfaz de integración de sesiones y eventos; la vía gestionada delega parte del runtime y aprovisionamiento según el contrato del proveedor. La elección depende del control, ciclo de vida y operación requeridos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1887) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1898)

</details>

### 06 · 10

¿Por qué no puedes copiar una configuración de OpenCode V1 y asumir que funciona en V2?

<details>
<summary>Contrastar con el manual</summary>

La documentación de migración recoge cambios de estructura y nombres de acciones. Hay que revisar el esquema y probar permisos efectivos. Una regla antigua ignorada puede dejar una operación sin el control esperado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1888) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1899)

</details>

### 06 · 11

Un equipo quiere añadir subagentes a Pi. ¿Qué debe comprobar antes de instalar una extensión?

<details>
<summary>Contrastar con el manual</summary>

Procedencia, versión, dependencias, alcance, funciones ejecutadas, credenciales, compatibilidad y mecanismo de retirada. Verificar que sus capacidades funcionan y no amplían el acceso a recursos indebidamente. Una extensión es código ejecutable.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1889) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1900)

</details>

### 06 · 12

¿En qué escenario aprovecharías OpenHands en vez de escribir un coding agent desde cero?

<details>
<summary>Contrastar con el manual</summary>

Si construyes un producto que requiere un agente capaz de trabajar con código, herramientas, conversaciones y workspaces. Reutilizas una parte del runtime, pero conservas el contrato de tarea, permisos de infraestructura y validación del resultado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1890) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1901)

</details>

### 06 · 13

¿Por qué tener un Git worktree por agente no equivale a un sandbox?

<details>
<summary>Contrastar con el manual</summary>

Un worktree separa copias de trabajo. No cambia por sí mismo permisos del sistema operativo ni impide a un proceso leer otros directorios. La protección requiere un entorno y una identidad con alcance limitado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1891) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1902)

</details>

### 06 · 14

Dos coding agents dicen que soportan MCP. ¿Qué pruebas adicionales harías?

<details>
<summary>Contrastar con el manual</summary>

Revisión, transporte, autenticación, métodos, errores, extensiones y permisos. Prueba entradas inválidas, identidades con distintos alcances y capacidades no soportadas. Comprueba también tiempos máximos y comportamiento de caché.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1892) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1903)

</details>

### 06 · 15

¿Qué observaciones medirías al comparar dos estrategias de contexto?

<details>
<summary>Contrastar con el manual</summary>

Tasa de aceptación, archivos relevantes recuperados, referencias falsas, tokens, latencia, coste, retrabajo y capacidad de mantener restricciones en sesiones largas. El modelo y las tareas deben controlarse experimentalmente.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1893) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1904)

</details>

### 06 · 16

¿Por qué un hook de Copilot o Claude Code no sustituye un required status check del servidor Git?

<details>
<summary>Contrastar con el manual</summary>

El hook actúa en una ejecución concreta y puede no cargarse o tener rutas alternativas. El status check exigido por el servidor impide integrar un candidato cuando no hay evidencia válida, siempre que la configuración del servidor esté protegida y el check sea confiable.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1894) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1905)

</details>

### 06 · 17

¿Qué problema resuelve Temporal que no resuelve necesariamente un Agent SDK?

<details>
<summary>Contrastar con el manual</summary>

Temporal coordina trabajo durable con historial, recuperación y esperas. Un SDK agéntico puede gestionar conversación y herramientas sin conservar todas las transiciones de un workflow de negocio. Temporal no reemplaza el agente: coordina actividades que lo invocan.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1909) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1920)

</details>

### 06 · 18

¿Qué diferencia hay entre un checkpointer de LangGraph y una clave de idempotencia?

<details>
<summary>Contrastar con el manual</summary>

El checkpoint recupera estado del grafo. La clave de idempotencia identifica un efecto de negocio para evitar repetirlo tras una caída. El primero no demuestra si el servicio externo realizó la operación antes de la interrupción.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1910) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1921)

</details>

### 06 · 19

¿Cuándo elegirías Spring AI y cuándo un coding agent externo en un backend Java?

<details>
<summary>Contrastar con el manual</summary>

Spring AI encaja cuando se integran modelos y tools con servicios de una aplicación Spring. Un coding agent externo es preferible cuando el trabajo requiere navegar, editar y probar un repositorio con un workspace aislado. Pueden coexistir mediante un contrato de tarea.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1911) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1922)

</details>

### 06 · 20

¿Por qué un resultado tipado de Pydantic AI no es suficiente para aceptar una tarea?

<details>
<summary>Contrastar con el manual</summary>

Porque la forma correcta no implica referencias válidas ni autorización. Se necesita comprobar el contenido contra evidencia real, el estado del dominio y las políticas aplicables.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1912) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1923)

</details>

### 06 · 21

¿Qué ventaja y qué riesgo tiene organizar muchos roles en CrewAI?

<details>
<summary>Contrastar con el manual</summary>

La especialización facilita descomponer tareas y aislar contextos. También aumenta coordinación, coste y riesgo de errores correlacionados. Debe medirse si cada rol aporta mejoras respecto a un agente más simple.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1913) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1924)

</details>

### 06 · 22

¿Qué debería contener un adaptador de backend para permitir cambiar de framework?

<details>
<summary>Contrastar con el manual</summary>

Identidad de tarea y snapshot, capacidades requeridas, perfil, presupuesto, cancelación, formato de resultado y errores, referencias de artefactos y versión del runtime. Mantén fuera del adaptador las reglas de negocio y el evaluador.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1914) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1925)

</details>

### 06 · 23

Si un motor de workflow reintenta tres veces y un agente reintenta tres veces por intento, ¿cuántas ejecuciones de la operación podrían producirse si los límites representan tres intentos totales por nivel?

<details>
<summary>Contrastar con el manual</summary>

Hasta nueve intentos de la operación: 3 × 3. Si los parámetros fueran tres reintentos además del intento inicial, serían hasta dieciséis. La semántica de los límites debe documentarse; la idempotencia protege efectos, no elimina coste.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1915) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1926)

</details>

### 06 · 24

¿Cómo compararías Google ADK, Microsoft Agent Framework y LangGraph sin quedarte en una lista de funcionalidades?

<details>
<summary>Contrastar con el manual</summary>

Define el caso de uso y requisitos duros, fija versiones y modelos, ejecuta la misma tarea, prueba interrupciones, herramientas, autorizaciones y recuperación. Mide aceptación, mantenimiento, coste y retrabajo. Documenta qué diferencias son necesarias para el proyecto.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1916) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1927)

</details>

### 06 · 25

¿Por qué no elegir tres plataformas de observabilidad a la vez?

<details>
<summary>Contrastar con el manual</summary>

Aumenta coste, duplicación de datos y mantenimiento. Primero define el contrato de telemetría y selecciona un backend mediante pruebas de correlación, privacidad, exportación y operación. Añade otro solo si cubre una necesidad real.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1931) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1946)

</details>

### 06 · 26

¿Qué aporta Inspect AI o Promptfoo frente a tests tradicionales?

<details>
<summary>Contrastar con el manual</summary>

Permiten definir experimentos sobre modelos, prompts, herramientas y agentes, medir resultados probabilísticos y detectar regresiones de comportamiento. No sustituyen tests deterministas del software ni controles de acceso.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1932) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1947)

</details>

### 06 · 27

¿Qué diferencia existe entre la terminación de un análisis de SonarQube y un quality gate aprobado?

<details>
<summary>Contrastar con el manual</summary>

El análisis puede finalizar técnicamente aunque los resultados infrinjan condiciones de calidad o el gate siga pendiente. CI debe comprobar el estado final del gate asociado al candidato.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1933) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1948)

</details>

### 06 · 28

¿Qué prueba ArchUnit y qué no prueba en una migración Java?

<details>
<summary>Contrastar con el manual</summary>

Comprueba relaciones y restricciones estructurales sobre clases analizadas. No verifica equivalencia funcional ni que todas las reglas de negocio se hayan conservado. Añade tests de contrato, integración y comportamiento.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1934) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1949)

</details>

### 06 · 29

Un escáner encuentra un secreto en una rama. ¿Por qué borrar la línea no es suficiente?

<details>
<summary>Contrastar con el manual</summary>

La credencial pudo ser expuesta en el historial o a otros servicios. Hay que revocarla o rotarla e investigar el alcance, además de gestionar el código y el historial mediante el procedimiento de seguridad.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1935) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1950)

</details>

### 06 · 30

¿Qué diferencia hay entre un PDP y un PEP? ¿Cuál cumple OPA habitualmente?

<details>
<summary>Contrastar con el manual</summary>

El PDP calcula una decisión; el PEP hace cumplir esa decisión en la frontera de efectos. OPA suele actuar como PDP. El gateway o servicio debe rechazar las acciones no autorizadas, incluso si el agente intenta otra ruta.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1936) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1951)

</details>

### 06 · 31

¿Por qué un mutante superviviente no implica necesariamente que el producto tenga un defecto?

<details>
<summary>Contrastar con el manual</summary>

Puede ser equivalente, no cubierto o revelar que la suite no distingue el cambio. Es una señal que requiere análisis; la métrica no prueba automáticamente un defecto real ni una corrección completa.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1937) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1952)

</details>

### 06 · 32

¿Qué problemas introduce un gateway de modelos si el fallback no respeta la clasificación de datos?

<details>
<summary>Contrastar con el manual</summary>

Puede enviar datos a un proveedor o región no autorizados y romper compromisos de privacidad o seguridad. El gateway debe filtrar restricciones duras antes de seleccionar o reintentar.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1938) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1953)

</details>

### 06 · 33

¿Por qué un test con Testcontainers necesita consideraciones de aislamiento adicionales?

<details>
<summary>Contrastar con el manual</summary>

El runtime de contenedores puede ofrecer privilegios amplios, especialmente si se expone el socket de un host. Los tests y el código candidato deben ejecutarse en una infraestructura aislada y con permisos adecuados.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1939) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1954)

</details>

### 06 · 34

En el laboratorio, dos backends pasan el filtro de capacidades, pero uno devuelve un informe incorrecto. ¿Cómo se detecta?

<details>
<summary>Contrastar con el manual</summary>

La aceptación exige que el verificador independiente devuelva PASS y una evidencia vinculada a la tarea, commit y digest del artefacto. El backend no decide su propio éxito.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1940) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1955)

</details>

### 06 · 35

¿Por qué el selector de laboratorio no es un sistema real de autorización?

<details>
<summary>Contrastar con el manual</summary>

Porque los metadatos de capacidad son sintéticos, no hay sandbox ni políticas distribuidas, ni credenciales reales, ni reserva concurrente. Demuestra la lógica de selección; las garantías del entorno deben implementarse y probarse por separado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1941) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1956)

</details>

### 06 · 36

Diseña una pila mínima para migrar un endpoint con un agente. ¿Qué herramientas añadirías únicamente cuando exista una necesidad demostrada?

<details>
<summary>Contrastar con el manual</summary>

Un controlador, un coding harness aislado, un repositorio con checks y un verificador de contrato. Añadir MCP si se necesita conocimiento externo; plataforma de trazas cuando la operación lo justifique; motor durable si las fases requieren recuperación; A2A si participan servicios agénticos independientes. La publicación y el merge mantienen autorización separada.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1942) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/06-herramientas-y-frameworks/README.md?plain=1#L1957)

</details>
