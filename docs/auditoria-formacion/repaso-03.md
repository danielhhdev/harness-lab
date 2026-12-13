# Repaso sin pistas · Volumen 03

[Volver al itinerario](10-estudio.md) · [Informe del volumen](03.md)

Estas 24 fichas reorganizan el cuestionario original. La numeración es continua dentro del volumen. Antes de desplegar una respuesta, contesta en voz alta o por escrito y aporta un caso propio. Puntúa 0 si no puedes explicarlo, 1 si necesitas una pista y 2 si puedes justificarlo con evidencia. Repite al día siguiente las fichas de 0 o 1. Para las de 2 cambia el caso la próxima semana.

### 03 · 01

¿Por qué una cadena de tres prompts no implica tres agentes autónomos?

<details>
<summary>Contrastar con el manual</summary>

Una llamada al modelo puede ser una transformación aislada sin loop ni herramientas. El workflow puede dirigir todo el flujo. Cuenta unidades de ejecución y capacidades, no mensajes.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1509) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1536)

</details>

### 03 · 02

¿En qué se diferencian router y coordinador?

<details>
<summary>Contrastar con el manual</summary>

El router elige una ruta conocida y puede abstenerse. El coordinador puede descubrir varias subtareas, delegarlas y consolidar resultados. Si solo selecciona un destino, es un router aunque su archivo se llame coordinator.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1510) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1538)

</details>

### 03 · 03

¿Qué distingue agent-as-a-tool de handoff?

<details>
<summary>Contrastar con el manual</summary>

Agent-as-a-tool retorna al invocador, que sigue siendo responsable del objetivo. Handoff cambia el agente activo. La recuperación, permisos y contexto deben reflejar esa diferencia.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1511) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1540)

</details>

### 03 · 04

¿Cuándo un workflow secuencial es preferible a un equipo multiagente?

<details>
<summary>Contrastar con el manual</summary>

Cuando el orden es conocido y cada paso necesita el anterior. Dividir en agentes puede repetir contexto y añadir comunicaciones sin ganar paralelismo o calidad.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1512) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1542)

</details>

### 03 · 05

¿Por qué un fan-in no debe interpretar un timeout como PASS?

<details>
<summary>Contrastar con el manual</summary>

No hay evidencia de aceptación. Un timeout es ausencia de resultado, no veredicto positivo. Los checks obligatorios requieren PASS explícito; registra bloqueo o reintento autorizado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1513) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1544)

</details>

### 03 · 06

¿Qué diferencia hay entre Reflection y Generator-Critic?

<details>
<summary>Contrastar con el manual</summary>

Reflection es autorrevisión, normalmente local. Generator-Critic separa quien produce de quien examina el candidato; puede no haber bucle. En ambos casos los tests objetivos conservan prioridad.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1514) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1546)

</details>

### 03 · 07

¿Por qué no se puede asumir que tres modelos votantes son independientes?

<details>
<summary>Contrastar con el manual</summary>

Pueden compartir entrenamiento, instrucciones, herramientas y sesgos. El cálculo de mayoría ideal depende de independencia; mide correlación de errores en datos propios.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1515) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1548)

</details>

### 03 · 08

¿Qué diferencia existe entre supervisor y orquestador programático?

<details>
<summary>Contrastar con el manual</summary>

El supervisor puede proponer qué hacer a continuación según progreso. El orquestador aplica transiciones, dependencias, permisos, presupuesto y estado. Pueden coexistir en un proceso, pero la propuesta no sustituye al control.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1516) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1550)

</details>

### 03 · 09

¿Qué mecanismo evita que dos workers reclamen la misma tarea de un blackboard?

<details>
<summary>Contrastar con el manual</summary>

Una operación atómica de reclamación (CAS o transacción) con lease y versión. No basta que los dos lean un fichero y decidan escribir «en progreso».

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1517) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1552)

</details>

### 03 · 10

¿Qué aporta Initializer-Worker a tareas largas?

<details>
<summary>Contrastar con el manual</summary>

Permite retomar trabajo desde artefactos y criterios persistidos. Reduce dependencia del historial conversacional; requiere validar checkpoint, versión y evidencia al reiniciar.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1518) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1554)

</details>

### 03 · 11

¿Cuándo elegir una skill en vez de un subagente?

<details>
<summary>Contrastar con el manual</summary>

Cuando solo necesitas un procedimiento que el agente actual pueda seguir con sus herramientas y contexto. Usa subagente cuando necesites ejecución separada, contexto aislado, permisos específicos o paralelismo con beneficio medido.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1519) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1556)

</details>

### 03 · 12

¿Qué hace un validator que no debe hacer un reviewer?

<details>
<summary>Contrastar con el manual</summary>

El validator produce un veredicto conforme a checks y criterios operativos; el reviewer aporta hallazgos semánticos. Un reviewer IA no es una autoridad de merge ni puede certificar un test que no ejecutó.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1520) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1558)

</details>

### 03 · 13

¿Qué información mínima incluye una tarea delegada?

<details>
<summary>Contrastar con el manual</summary>

Objetivo, identidad de run/tarea/intento, spec y base, ámbito, criterios, dependencias, presupuesto y formato de salida. Los permisos se calculan fuera del mensaje.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1521) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1560)

</details>

### 03 · 14

¿Cómo detectas un ciclo en un DAG de tareas?

<details>
<summary>Contrastar con el manual</summary>

Una ordenación topológica procesa nodos sin predecesores restantes; si quedan nodos sin procesar hay un ciclo. Rechaza el plan antes de ejecutar. Un bucle de reparación se modela como FSM con límite.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1522) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1562)

</details>

### 03 · 15

¿Por qué dos worktrees no constituyen una frontera de seguridad?

<details>
<summary>Contrastar con el manual</summary>

Separan directorios e índices de trabajo, pero comparten repositorio y no restringen lo que un proceso puede leer o escribir. Hace falta sandbox, identidad y permisos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1523) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1564)

</details>

### 03 · 16

¿Qué ocurre si un worker crea una PR pero se pierde la respuesta de la API?

<details>
<summary>Contrastar con el manual</summary>

Reconciliar buscando la PR o efecto por clave estable, antes de reintentar. No asumir que timeout significa que no hubo efecto.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1524) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1566)

</details>

### 03 · 17

¿Qué debe suceder si cambia un artefacto después de su aprobación?

<details>
<summary>Contrastar con el manual</summary>

Invalidar o revalidar la aprobación y evidencias según política. La autorización se liga a artefacto, versión y alcance, no a una conversación genérica.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1525) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1568)

</details>

### 03 · 18

¿Cómo calcularías el coste por tarea aceptada?

<details>
<summary>Contrastar con el manual</summary>

Sumar costes de todas las ejecuciones, herramientas, infraestructura, reintentos y retrabajo según el alcance elegido; dividir por entregas aceptadas. Informar también tasa de éxito y severidad de fallos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1526) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1570)

</details>

### 03 · 19

¿Cómo distinguir un error de transporte de un fallo de artefacto?

<details>
<summary>Contrastar con el manual</summary>

El transporte indica si pudo completarse una comunicación, no necesariamente la operación. Un fallo de artefacto viene de un verificador. Los primeros admiten retry técnico si es seguro; los segundos necesitan reparación o cambio de plan.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1527) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1572)

</details>

### 03 · 20

¿Qué experimento harías antes de añadir un revisor IA a todas las tareas?

<details>
<summary>Contrastar con el manual</summary>

Banco de diffs con defectos conocidos y sin defectos, ejecuciones A/B con el mismo criterio de aceptación, medición de hallazgos confirmados, falsos positivos y coste incremental. Añadirlo solo donde aporte valor.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1528) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1574)

</details>

### 03 · 21

¿Qué diferencias hay entre un estado compartido y el contexto del modelo?

<details>
<summary>Contrastar con el manual</summary>

El ledger es estado de control autorizado; el contexto es la información que recibe el modelo para razonar. El conocimiento común puede ser un tercer almacén versionado. Un resumen de chat no puede sustituir una transición transaccional.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1529) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1576)

</details>

### 03 · 22

¿Qué significa que una arquitectura sea híbrida?

<details>
<summary>Contrastar con el manual</summary>

Combina decisiones probabilísticas con control programático u otros patrones. Por ejemplo, IA propone DAG, código valida y ejecuta, checks deterministas bloquean y crítico IA aporta señales.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1530) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1578)

</details>

### 03 · 23

¿Por qué una cola no garantiza por sí sola que un efecto externo ocurra una sola vez?

<details>
<summary>Contrastar con el manual</summary>

Un mensaje puede redeliverarse, o el efecto puede producirse antes de que se pierda el ack. Deduplica, usa idempotencia y reconcilia efectos inciertos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1531) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1580)

</details>

### 03 · 24

Diseña un flujo para corregir un bug simple y otro para migrar diez módulos independientes. Justifica por qué no usarías el mismo número de agentes en ambos.

<details>
<summary>Contrastar con el manual</summary>

Bug simple: un agente con check independiente y revisión normal. Migración: discovery y contrato común, DAG de módulos, workers aislados por recurso, integración y checks, aprobaciones. Evalúa paralelismo real y coste antes de aumentar workers.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1532) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/03-patrones-de-agentes/README.md?plain=1#L1582)

</details>
