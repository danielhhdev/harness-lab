# Repaso sin pistas · Volumen 02

[Volver al itinerario](10-estudio.md) · [Informe del volumen](02.md)

Estas 20 fichas reorganizan el cuestionario original. La numeración es continua dentro del volumen. Antes de desplegar una respuesta, contesta en voz alta o por escrito y aporta un caso propio. Puntúa 0 si no puedes explicarlo, 1 si necesitas una pista y 2 si puedes justificarlo con evidencia. Repite al día siguiente las fichas de 0 o 1. Para las de 2 cambia el caso la próxima semana.

### 02 · 01

¿Por qué un modelo que soporta function calling no constituye por sí mismo un agente con herramientas reales?

<details>
<summary>Contrastar con el manual</summary>

El modelo propone acciones. El runtime necesita resolver contratos, validar argumentos, autorizar, ejecutar y devolver observaciones. Sin esas piezas, no hay garantía de efectos en el entorno.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1655) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1678)

</details>

### 02 · 02

¿En qué se diferencian model adapter, tool registry y executor?

<details>
<summary>Contrastar con el manual</summary>

El adapter traduce la API del modelo; el registry cataloga capacidades y esquemas; el executor aplica contrato y política y realiza la operación. Separarlos facilita pruebas y portabilidad.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1656) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1679)

</details>

### 02 · 03

¿Qué diferencia hay entre permiso de acción y sandbox?

<details>
<summary>Contrastar con el manual</summary>

El permiso evalúa si una acción está autorizada; el sandbox limita efectos técnicos del proceso. Ambos se complementan y no sustituyen permisos del servicio externo.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1657) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1680)

</details>

### 02 · 04

¿Qué debe ocurrir cuando un modelo emite `final` pero no cumple la aceptación?

<details>
<summary>Contrastar con el manual</summary>

El harness verifica la aceptación, devuelve feedback si queda presupuesto y existe una reparación legítima, o termina con fallo explícito. No marca éxito por el mensaje final.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1658) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1681)

</details>

### 02 · 05

¿Cuándo un timeout de escritura puede ser más peligroso que uno de lectura?

<details>
<summary>Contrastar con el manual</summary>

La escritura puede haber tenido efecto aunque se haya perdido la respuesta. Hay que reconciliar el estado o utilizar idempotencia antes de reintentar.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1659) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1682)

</details>

### 02 · 06

¿Por qué un worktree no es un sandbox?

<details>
<summary>Contrastar con el manual</summary>

Git worktree separa copias y ramas. No restringe por sí mismo el acceso del proceso a archivos del host, red o credenciales.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1660) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1683)

</details>

### 02 · 07

¿Qué clase de regla pondrías en `AGENTS.md` y cuál exigiría un control externo?

<details>
<summary>Contrastar con el manual</summary>

Convenciones y navegación en `AGENTS.md`; prohibiciones críticas, como impedir la integración de cambios de guardas no autorizados, requieren permisos, sandbox y controles del servidor.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1661) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1684)

</details>

### 02 · 08

¿Qué aporta una skill respecto de una herramienta?

<details>
<summary>Contrastar con el manual</summary>

La skill aporta el procedimiento y referencias para resolver una clase de tareas; la herramienta ejecuta una operación concreta. Una skill no concede acceso por existir.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1662) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1685)

</details>

### 02 · 09

¿Qué problema resuelve MCP y qué problema no resuelve?

<details>
<summary>Contrastar con el manual</summary>

MCP normaliza la comunicación con herramientas y recursos externos. No garantiza por sí mismo que una herramienta sea segura, que su servidor tenga permisos mínimos ni que el resultado sea correcto.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1663) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1686)

</details>

### 02 · 10

¿Qué ocurre si un hook posterior detecta una acción prohibida?

<details>
<summary>Contrastar con el manual</summary>

El efecto ya ocurrió. El hook puede registrar, alertar o activar recuperación, pero un control preventivo debería haber autorizado antes de ejecutar.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1664) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1687)

</details>

### 02 · 11

¿Cómo evitarías un bucle de reparación infinito?

<details>
<summary>Contrastar con el manual</summary>

Limita vueltas, coste, tiempo y llamadas; detecta falta de progreso; conserva evidencia; termina con fallo si no se puede reparar. No desactives la validación para lograr verde.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1665) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1688)

</details>

### 02 · 12

¿Qué diferencia hay entre compactación y offloading?

<details>
<summary>Contrastar con el manual</summary>

Compactación reemplaza una parte del historial por una representación más breve; offloading guarda información voluminosa fuera del contexto y recupera lo relevante mediante referencias.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1666) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1689)

</details>

### 02 · 13

¿Cómo mantendrías una regla crítica cuando el catálogo de herramientas usa carga diferida?

<details>
<summary>Contrastar con el manual</summary>

Mantén la política en el punto de autorización y las restricciones esenciales en contexto confiable. No dependas de que el modelo cargue una skill para cumplir una prohibición.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1667) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1690)

</details>

### 02 · 14

¿Cuándo utilizarías búsqueda exacta en vez de semántica?

<details>
<summary>Contrastar con el manual</summary>

Para símbolos, identificadores, cadenas o reglas que requieren exhaustividad; una búsqueda semántica puede complementar consultas conceptuales, pero no garantiza encontrar todos los casos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1668) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1691)

</details>

### 02 · 15

¿Qué distingue el estado de sesión del estado de tarea?

<details>
<summary>Contrastar con el manual</summary>

Session State describe ejecución e interacción técnica; Task State describe objetivo, dependencias, progreso y aceptación. Puede sobrevivir a varias sesiones y proveedores.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1669) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1692)

</details>

### 02 · 16

¿Por qué un checkpoint no garantiza que puedas deshacer un efecto externo?

<details>
<summary>Contrastar con el manual</summary>

Restaurar archivos locales no retira mensajes, commits publicados u otras mutaciones. Reconciliación e idempotencia son necesarias.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1670) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1693)

</details>

### 02 · 17

¿Qué riesgo tiene la consolidación automática de memoria?

<details>
<summary>Contrastar con el manual</summary>

Puede promover una experiencia falsa a conocimiento permanente, retener información innecesaria o elevar datos a instrucciones. Requiere procedencia, ámbito, verificación y retención.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1671) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1694)

</details>

### 02 · 18

¿Cómo probarías que un agente revisor aporta valor?

<details>
<summary>Contrastar con el manual</summary>

Usa un banco de diffs con defectos conocidos y cambios correctos. Mide detecciones, falsos positivos, coste, latencia y efectos en éxito final; compara con una línea base.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1672) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1695)

</details>

### 02 · 19

¿Cuándo conviene reutilizar un runtime y no construir uno propio?

<details>
<summary>Contrastar con el manual</summary>

Cuando sus capacidades cubren los requisitos y las políticas se pueden demostrar. Construir desde cero se justifica si existe una necesidad concreta de control o investigación que el runtime reutilizable no satisface.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1673) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1696)

</details>

### 02 · 20

¿Qué evidencia exigirías antes de permitir que un agente publique una PR?

<details>
<summary>Contrastar con el manual</summary>

Diff sobre base correcta, criterios satisfechos, check independiente, ausencia de cambios fuera de alcance, estado y artefactos válidos, autorización de la publicación y reglas del servidor que impidan el merge no autorizado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1674) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/02-agent-harness/README.md?plain=1#L1697)

</details>
