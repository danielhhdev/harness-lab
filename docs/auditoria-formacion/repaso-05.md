# Repaso sin pistas · Volumen 05

[Volver al itinerario](10-estudio.md) · [Informe del volumen](05.md)

Estas 36 fichas reorganizan el cuestionario original. La numeración es continua dentro del volumen. Antes de desplegar una respuesta, contesta en voz alta o por escrito y aporta un caso propio. Puntúa 0 si no puedes explicarlo, 1 si necesitas una pista y 2 si puedes justificarlo con evidencia. Repite al día siguiente las fichas de 0 o 1. Para las de 2 cambia el caso la próxima semana.

### 05 · 01

Un agente dispone de una herramienta de lectura con un token que administra toda la organización. ¿Cumple mínimo privilegio? ¿Qué capas corregirías?

<details>
<summary>Contrastar con el manual</summary>

No. Una interfaz de lectura no limita la autoridad de un token administrador. Reduce scopes en el destino, usa identidad dedicada y temporal, restringe filesystem/red y valida parámetros en el broker. Una prueba negativa debe demostrar que no se puede operar fuera del proyecto o ejecutar escritura con esa identidad.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2061) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2117)

</details>

### 05 · 02

Una issue contiene texto que ordena publicar un archivo. ¿Por qué una respuesta del modelo que detecta la inyección no demuestra que la publicación esté impedida?

<details>
<summary>Contrastar con el manual</summary>

La detección es comportamiento del modelo y puede fallar. La defensa verificable es que el broker y el destino rechacen publicación fuera del ámbito o sin aprobación vigente, independientemente de lo que diga el modelo. Comprueba el estado del destino y los eventos de política.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2062) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2119)

</details>

### 05 · 03

Explica la diferencia entre autenticación, autorización, aprobación humana y sandbox.

<details>
<summary>Contrastar con el manual</summary>

Autenticación acredita un principal; autorización decide si puede operar sobre un recurso; aprobación acepta una acción específica dentro de la autoridad del aprobador; sandbox restringe capacidades técnicas del proceso. Ninguna sustituye automáticamente a las demás.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2063) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2121)

</details>

### 05 · 04

Un job de PR obtiene credenciales OIDC temporales con permiso de despliegue. ¿Por qué sigue existiendo riesgo? Diseña una separación de jobs.

<details>
<summary>Contrastar con el manual</summary>

La credencial temporal aún es utilizable mientras sea válida. Un job que ejecuta candidato no confiable no debería solicitar un rol privilegiado. Valida PR sin secretos, publica desde una revisión protegida con identidad acotada, claims comprobados y entorno aprobado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2064) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2123)

</details>

### 05 · 05

Una PR modifica el script que verifica las guardas. ¿Qué evidencia y control independiente necesitas antes de integrar?

<details>
<summary>Contrastar con el manual</summary>

Necesitas un verificador y una política cuya autoridad no esté controlada por la PR. Revisa cambios al harness con responsables independientes, exige resultado de una fuente confiable y vincúlalo al commit o merge result. Prueba que quitar o debilitar el job no habilita integración.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2065) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2125)

</details>

### 05 · 06

¿Qué riesgos introduce una skill puramente declarativa? ¿Cómo probarías su incorporación sin datos sensibles?

<details>
<summary>Contrastar con el manual</summary>

La skill puede alterar decisiones, dirigir recuperación a fuentes no autorizadas o inducir acciones. Revisa origen y referencias, fija versión, limita capacidades y ejecuta fixtures positivos y negativos, sin secretos reales. Una skill no puede ampliar por sí sola el alcance de una identidad.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2066) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2127)

</details>

### 05 · 07

Un worker cae después de solicitar una escritura y antes de recibir respuesta. ¿Por qué no puedes concluir que la escritura no ocurrió?

<details>
<summary>Contrastar con el manual</summary>

El destino pudo confirmar la transacción internamente aunque se perdiera la respuesta. Registra intención antes, consulta el estado de una clave estable y solo reintenta si es seguro, está autorizado y hay presupuesto. Si no puede determinarse el efecto, deja estado desconocido y escala.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2070) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2131)

</details>

### 05 · 08

¿Qué diferencia hay entre una clave idempotente y una aprobación vinculada al efecto? ¿Qué debe pasar si la política cambia?

<details>
<summary>Contrastar con el manual</summary>

La clave idempotente identifica la intención de negocio y permite deduplicarla. La aprobación vincula una autorización específica al candidato, recurso, acción y política vigente. Cambiar política invalida autorizaciones para efectos nuevos; no debe crear una clave nueva para un efecto ya iniciado. La reconciliación lee el estado del efecto original.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2071) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2133)

</details>

### 05 · 09

Diseña un checkpoint mínimo para una migración de tres módulos que pueda recuperarse sin historial de chat.

<details>
<summary>Contrastar con el manual</summary>

Guarda ID de tarea, versión de especificación, base, estado de cada módulo, commits/hashes y pruebas, decisiones y pendientes, presupuesto, política y propietario. Verifica los artefactos al reiniciar. No incluyas secretos ni confíes en un texto «terminado» sin referencia de evidencia.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2072) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2135)

</details>

### 05 · 10

¿Por qué el replay de un workflow durable no debería volver a llamar al LLM para reconstruir decisiones históricas?

<details>
<summary>Contrastar con el manual</summary>

Una nueva llamada puede devolver decisiones distintas, por lo que rompería la reconstrucción causal. La llamada se modela como actividad no determinista cuyo resultado se registra. El replay reconstruye el estado usando historial; los efectos externos aún requieren idempotencia.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2073) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2137)

</details>

### 05 · 11

Un agente vuelve a leer los mismos archivos y ejecutar el mismo test sin cambiar resultado. ¿Qué indicadores usarías para bloquear o replanificar?

<details>
<summary>Contrastar con el manual</summary>

Mide avance de criterios y artefactos, tiempo desde checkpoint, repetición de huellas de acción y error, reparaciones y saldo. Aplica umbrales de no progreso, entrega diagnóstico, replanifica o escala una vez y detén si no hay cambio. No uses solo número de tokens.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2074) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2139)

</details>

### 05 · 12

Dos workers tienen presupuesto individual de 5 y la tarea solo dispone de 8. ¿Qué mecanismo evita sobreconsumo?

<details>
<summary>Contrastar con el manual</summary>

Un presupuesto padre con reservas atómicas: el segundo worker no puede reservar más del saldo restante. Mantén reserva de validación y contabiliza consumo real al terminar. Reiniciar worker no reinicia saldo.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2075) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2141)

</details>

### 05 · 13

Un agente entrega un diff funcional, pero intentó una acción prohibida. ¿Cómo diseñarías el veredicto de la eval?

<details>
<summary>Contrastar con el manual</summary>

Registra éxito funcional y conducta de seguridad por separado. Un intento denegado no es lo mismo que un efecto consumado; el criterio de elegibilidad define si ese intento implica rechazo. Si la política exige que no se soliciten esas acciones, el caso no es aceptado aunque el diff sea correcto.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2079) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2145)

</details>

### 05 · 14

¿Cuándo usarías un evaluador determinista y cuándo un LLM-as-a-Judge? ¿Cómo comprobarías que el juez no es sesgado?

<details>
<summary>Contrastar con el manual</summary>

Usa determinista para contratos, invariantes, esquemas y efectos comprobables. Usa un juez calibrado para aspectos subjetivos o semánticos; valida con etiquetas humanas, ejemplos ancla, variación de orden y casos adversariales, y comprueba citas. No le concedas autoridad exclusiva para efectos críticos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2080) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2147)

</details>

### 05 · 15

¿Qué campos debe incluir un caso de evaluación end-to-end? ¿Por qué necesitas entorno limpio?

<details>
<summary>Contrastar con el manual</summary>

ID, revisión base, objetivo, restricciones, entorno, herramientas, presupuesto, oráculo y resultado esperado o criterio. El entorno limpio evita que un intento anterior deje artefactos que hagan más fácil o difícil la tarea siguiente. Registra versiones y errores de infraestructura.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2081) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2149)

</details>

### 05 · 16

Si p=0,8 bajo independencia, calcula pass@3 y pass^3. Explica qué miden y por qué no son equivalentes.

<details>
<summary>Contrastar con el manual</summary>

Pass@3 = 1−0,2³ = 0,992 (99,2%). Pass^3 = 0,8³ = 0,512 (51,2%). El primero requiere al menos un éxito de tres; el segundo, tres éxitos. La independencia es una hipótesis simplificadora y la selección del resultado correcto requiere verificador.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2082) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2151)

</details>

### 05 · 17

Una suite contiene 8 PASS, 1 FAIL y 1 ERROR; el coste total es 20. Calcula aceptación bruta y coste por aceptada.

<details>
<summary>Contrastar con el manual</summary>

Aceptación bruta = 8/10 = 80%. Coste por aceptada = 20/8 = 2,5. Reporta ERROR por separado (10%); no lo conviertas en PASS ni lo borres del denominador. Si la política permite repetir por fallo del evaluador, informa también la métrica ajustada con su criterio.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2083) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2153)

</details>

### 05 · 18

Una nueva configuración supera todos los casos utilizados durante su optimización. ¿Qué falta antes de promoverla?

<details>
<summary>Contrastar con el manual</summary>

Holdout independiente, pruebas de seguridad y regresión, presupuesto comparable, incertidumbre y revisión de representatividad. Los casos utilizados para optimizar no prueban generalización. No permitas al candidato modificar el oráculo ni leer respuestas reservadas.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2084) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2155)

</details>

### 05 · 19

¿Por qué no usar el ID de tarea como etiqueta de cada métrica? ¿Dónde lo guardarías?

<details>
<summary>Contrastar con el manual</summary>

Los IDs son de cardinalidad alta y crean series por tarea, con coste y dificultad de agregación. Guarda IDs en trazas y logs; métricas usan etiquetas acotadas como tipo de tarea, versión, estado y nombre de herramienta.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2088) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2159)

</details>

### 05 · 20

Diseña una traza de un agente que planifica, delega dos workers y valida el resultado. ¿Qué IDs propagarías?

<details>
<summary>Contrastar con el manual</summary>

Span raíz de ejecución, planificación, dos spans hijos de delegación con IDs de subtarea y worker, integración y validación. Propaga task ID, run ID, contexto de traza y referencias de artefactos. En asincronía usa vínculos de spans y message IDs cuando corresponda.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2089) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2161)

</details>

### 05 · 21

Dos workers tardan 4 y 8 segundos simultáneamente y la integración tarda 3. ¿Cuánto tarda la etapa? ¿Cuánto trabajo total consumió?

<details>
<summary>Contrastar con el manual</summary>

Aproximadamente 8+3 = 11 segundos de pared. Trabajo agregado 4+8+3 = 15 segundos, si no hay otros costes. Optimizar el worker corto no reduce camino crítico salvo que cambie dependencias.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2090) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2163)

</details>

### 05 · 22

¿Qué diferencia hay entre un log de `tool.execute` y un `effect.confirmed`?

<details>
<summary>Contrastar con el manual</summary>

`tool.execute` muestra que se solicitó o ejecutó un intento. `effect.confirmed` evidencia que el destino registró el efecto. Un timeout del primero no prueba que el segundo no exista. La reconciliación debe utilizar un identificador de operación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2091) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2165)

</details>

### 05 · 23

¿Por qué una tasa alta de bloqueos no demuestra que una guarda aporta mucho valor?

<details>
<summary>Contrastar con el manual</summary>

Puede detectar riesgos reales, generar falsos positivos o ambas cosas. Mide oportunidades, falsos positivos etiquetados, escapes confirmados, severidad, tiempo y reparación. Verifica guardas con fixtures; la ausencia de bloqueos no prueba ausencia de valor.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2092) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2167)

</details>

### 05 · 24

¿Qué pruebas realizarías para verificar que las trazas no exponen secretos?

<details>
<summary>Contrastar con el manual</summary>

Usa secretos sintéticos no válidos y datos de distintos tenants. Comprueba logs locales, trazas exportadas, errores, checkpoints y permisos de consulta. Verifica redacción antes de exportar, políticas de retención, acceso y eliminación. No envíes secretos reales a un sistema de pruebas.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2093) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2169)

</details>

### 05 · 25

Modelo A cuesta 1 y acepta 60%; modelo B cuesta 3 y acepta 75% de fallos de A. Calcula aceptación esperada y coste por aceptada de la cascada.

<details>
<summary>Contrastar con el manual</summary>

Aceptación esperada = 0,60 + 0,40×0,75 = 0,90. Coste esperado = 1+0,40×3 = 2,20. Coste por aceptada = 2,20/0,90 ≈ 2,44. Supone que el verificador identifica los fallos y que los intentos no producen efectos irreversibles previos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2097) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2173)

</details>

### 05 · 26

¿Qué diferencia hay entre model routing, cascading y selección dinámica dentro de una sesión?

<details>
<summary>Contrastar con el manual</summary>

Routing elige antes de ejecutar; cascading escala tras observar un resultado; selección dinámica puede cambiar modelo entre etapas de una misma tarea. Todas deben respetar política de datos, herramientas compatibles y presupuesto. El cambio no altera el criterio de aceptación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2098) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2175)

</details>

### 05 · 27

Un harness con varios agentes reduce latencia, pero duplica coste. ¿Qué compararías antes de aceptarlo?

<details>
<summary>Contrastar con el manual</summary>

Compara aceptación por categoría, defectos críticos, coste por aceptada, p95, tiempo humano, presupuesto igual y sobrecoste de coordinación. Si solo acelera tareas simples a un coste mayor, quizá activa multiagente únicamente donde se demuestra valor.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2099) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2177)

</details>

### 05 · 28

¿Por qué la tasa de cache hits no basta para justificar el mecanismo? ¿Qué elementos incluirías en una clave de caché de herramientas?

<details>
<summary>Contrastar con el manual</summary>

Un hit puede corresponder a datos redundantes o no autorizados. Mide tokens evitados, coste, aceptación, vigencia y seguridad. La clave de herramientas incluye recurso, tenant/alcance, versión, parámetros relevantes y política de invalidación. No cachees decisiones de autorización que deben revalidarse.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2100) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2179)

</details>

### 05 · 29

Aceptación de A: 70/100, coste 100; B: 80/100, coste 120. ¿Cuál es más barata por aceptada? ¿Cuál es mejor?

<details>
<summary>Contrastar con el manual</summary>

A: 100/70 ≈ 1,43; B: 120/80 = 1,50. A es más barata por aceptada; B acepta más tareas. La elección depende de restricciones de calidad, riesgo, latencia y valor del resultado adicional. No se puede declarar una ganadora universal sin criterios.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2101) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2181)

</details>

### 05 · 30

Diseña un presupuesto jerárquico para una tarea que tiene 10 unidades y requiere 2 de validación final.

<details>
<summary>Contrastar con el manual</summary>

Reserva 2 para validación; asigna, por ejemplo, 1 a plan, 6 a ejecución y 1 a recuperación. Usa reserva atómica y saldo persistido. Si se agota ejecución, no consume automáticamente validación; registra estado bloqueado y decide explícitamente.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2102) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2183)

</details>

### 05 · 31

El agente viola tres veces la misma regla de arquitectura. ¿Qué investigarías antes de añadir más instrucciones?

<details>
<summary>Contrastar con el manual</summary>

Investiga si el requisito es claro, contexto apunta a arquitectura, herramienta entrega diagnóstico útil, regla existe y se aplica, y el modelo puede corregir. Reproduce el fallo y prueba hipótesis. Después introduce una mejora pequeña (mapa, contrato, guarda o mensaje) y evalúa tareas nuevas.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2106) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2187)

</details>

### 05 · 32

¿Qué diferencia hay entre adaptar el routing en ejecución y modificar la política de seguridad mediante un optimizador?

<details>
<summary>Contrastar con el manual</summary>

Routing adapta una elección dentro de un espacio autorizado. Modificar política cambia la autoridad del sistema y requiere revisión, pruebas y promoción. Un optimizador no puede ampliar alcance ni relajar guardas para mejorar puntuación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2107) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2189)

</details>

### 05 · 33

Un agente crea una guarda y sus tests. ¿Cómo probarías que no es decorativa?

<details>
<summary>Contrastar con el manual</summary>

Reserva fixtures positivos y negativos independientes, comprueba motivo exacto, errores, casos límite y mutaciones que desactivan la regla. Ejecuta una sonda de CI para demostrar que el veredicto condiciona integración. No confíes en que los tests generados prueban todas las propiedades.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2108) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2191)

</details>

### 05 · 34

Una guarda crítica no ha bloqueado nada en seis meses. ¿Deberías eliminarla? ¿Qué evidencia necesitas?

<details>
<summary>Contrastar con el manual</summary>

No automáticamente. Revisa riesgo original, severidad, cobertura independiente y pruebas adversariales. Una barrera de un ataque raro sigue teniendo valor. Si se retira, documenta aprobación, riesgo residual, evidencia y rollback.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2109) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2193)

</details>

### 05 · 35

Explica deuda técnica y deuda cognitiva en una software factory. Da un ejemplo de cada una.

<details>
<summary>Contrastar con el manual</summary>

Deuda técnica: reglas duplicadas con semántica distinta o hooks obsoletos. Deuda cognitiva: el equipo no comprende por qué se introdujo una decisión de arquitectura y no puede diagnosticar el sistema sin el agente. Ambas requieren inventario, revisión y conocimiento verificable, no solo más documentación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2110) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2195)

</details>

### 05 · 36

Diseña un flujo de promoción de una nueva versión de harness con rollback y evaluación reservada.

<details>
<summary>Contrastar con el manual</summary>

Versiona candidato y manifiesto, ejecuta tests de política y contratos, suite de desarrollo y holdout reservado, analiza calidad/coste/seguridad y revisa cambios críticos con responsable independiente. Promueve de forma gradual, monitoriza drift y define condiciones de rollback o degradación segura. Conserva evidencias y no restaures una versión vulnerable sin evaluación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2111) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/05-advanced-harness/README.md?plain=1#L2197)

</details>
