# Repaso sin pistas · Volumen 01

[Volver al itinerario](10-estudio.md) · [Informe del volumen](01.md)

Estas 15 fichas reorganizan el cuestionario original. La numeración es continua dentro del volumen. Antes de desplegar una respuesta, contesta en voz alta o por escrito y aporta un caso propio. Puntúa 0 si no puedes explicarlo, 1 si necesitas una pista y 2 si puedes justificarlo con evidencia. Repite al día siguiente las fichas de 0 o 1. Para las de 2 cambia el caso la próxima semana.

### 01 · 01

Un agente implementa una API inventando una dependencia que no existe. ¿Qué mecanismo incorporarías antes de cambiar de modelo?

<details>
<summary>Contrastar con el manual</summary>

Recuperar la lista real de dependencias y ejecutar la compilación. Si el problema es una API inexistente, el feedback del compilador resulta más directo que añadir un prompt genérico.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L347) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L359)

</details>

### 01 · 02

AGENTS.md prohíbe modificar migraciones antiguas, pero un agente lo hace. ¿Por qué una instrucción no basta? ¿Dónde pondrías una comprobación vinculante?

<details>
<summary>Contrastar con el manual</summary>

La instrucción orienta, pero la herramienta podría seguir ejecutando una edición. Implementar una guarda sobre el diff y hacerla obligatoria mediante CI y protección externa de la rama; proteger la guarda.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L349) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L359)

</details>

### 01 · 03

Una herramienta de IA consigue más aciertos que otra, pero cuesta tres veces más. ¿Qué datos faltan para elegir una configuración?

<details>
<summary>Contrastar con el manual</summary>

Mismo conjunto de tareas, presupuesto, modelo, versiones, repeticiones, riesgo y coste por éxito; también retrabajo y latencia.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L351) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L359)

</details>

### 01 · 04

Diferencia intención y especificación usando la API de gastos compartidos. Escribe una propiedad que pueda verificarse.

<details>
<summary>Contrastar con el manual</summary>

Intención: reparto justo y explicable. Spec: importes enteros, suma conservada y residuo determinista. Propiedad: suma de todos los saldos =

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L353) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L359)

</details>

### 01 · 05

Explica por qué un sistema agent-first no exige que el agente pueda fusionar una PR sin intervención humana.

<details>
<summary>Contrastar con el manual</summary>

5. Agent-first prepara el entorno para la implementación, no elimina la responsabilidad ni los controles del servidor.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L355) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L359)

</details>

### 01 · 06

¿Una aplicación que llama a un LLM, valida un JSON y lo guarda siguiendo siempre la misma ruta es necesariamente un agente autónomo?

<details>
<summary>Contrastar con el manual</summary>

No: la topología está fijada por el programa; es un workflow con una etapa probabilística.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L681) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L693)

</details>

### 01 · 07

El modelo devuelve `run_check` con parámetros válidos. ¿Qué falta antes de ejecutar la herramienta?

<details>
<summary>Contrastar con el manual</summary>

Validar significado, permisos, presupuesto y recurso; después ejecutar con aislamiento y asociar la respuesta al identificador.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L683) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L693)

</details>

### 01 · 08

Un agente ha agotado los intentos y la última ejecución no confirma si el cambio remoto se aplicó. ¿Qué estado devolverías? ¿Qué evitarías hacer?

<details>
<summary>Contrastar con el manual</summary>

`blocked` o `unknown`, con evidencia y reconciliación; no repetir una operación con efecto externo sin comprobar su estado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L685) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L693)

</details>

### 01 · 09

Diseña una arquitectura para buscar tres fuentes independientes y reunir sus resultados. ¿Cuándo justificarías varios agentes?

<details>
<summary>Contrastar con el manual</summary>

Si las búsquedas son independientes y el contexto de cada una es grande, distribuirlas puede ser útil; un único agente o un fan-out programático también pueden ser suficientes.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L687) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L693)

</details>

### 01 · 10

Distingue memoria, contexto y sesión usando un trabajo que se interrumpe al final de una jornada.

<details>
<summary>Contrastar con el manual</summary>

La sesión registra eventos, la memoria conserva conocimiento útil y el contexto es el subconjunto seleccionado para una inferencia. Guardar progreso fuera de la ventana permite reconstruir una sesión útil sin copiar todo el historial.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L689) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L693)

</details>

### 01 · 11

Clasifica: un hook de finalización, un fixture negativo, un worktree, una aprobación de PR y un banco de tareas repetibles.

<details>
<summary>Contrastar con el manual</summary>

Hook: harness de agente si pertenece a su runtime; fixture: repo; worktree: separación de workspace, no aislamiento de seguridad; aprobación: gobernanza y repo; banco: evaluación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L1007) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L1019)

</details>

### 01 · 12

¿Por qué una prueba en verde no debe confundirse con una tasa de éxito de un agente?

<details>
<summary>Contrastar con el manual</summary>

La primera mide condiciones de un artefacto; la segunda mide ejecuciones de un sistema bajo un protocolo experimental.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L1009) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L1019)

</details>

### 01 · 13

Una organización quiere usar dos coding agents desde una misma plataforma. ¿Qué aportaría un meta-harness y qué no puede garantizar automáticamente?

<details>
<summary>Contrastar con el manual</summary>

Un contrato común y adaptadores de ejecución; no uniformiza las garantías reales ni sustituye los checks externos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L1011) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L1019)

</details>

### 01 · 14

¿Un contenedor y un repositorio protegido garantizan que no haya fugas de información? Razona la respuesta.

<details>
<summary>Contrastar con el manual</summary>

No. El contenedor puede tener montajes o red excesivos y las reglas de merge no impiden lectura o exfiltración. Se necesitan permisos, aislamiento y pruebas de seguridad.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L1013) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L1019)

</details>

### 01 · 15

Diseña un sistema mínimo para convertir una issue en una PR sin permiso de merge. ¿Qué piezas son imprescindibles y cuáles pueden esperar?

<details>
<summary>Contrastar con el manual</summary>

Runtime existente, tarea con criterios claros, workspace aislado, identidad limitada, comandos de validación, CI requerido y autoridad externa de integración. El meta-harness y un equipo de subagentes pueden esperar.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L1015) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/01-fundamentos/README.md?plain=1#L1019)

</details>
