# Repaso sin pistas · Volumen 07

[Volver al itinerario](10-estudio.md) · [Informe del volumen](07.md)

Estas 32 fichas reorganizan el cuestionario original. La numeración es continua dentro del volumen. Antes de desplegar una respuesta, contesta en voz alta o por escrito y aporta un caso propio. Puntúa 0 si no puedes explicarlo, 1 si necesitas una pista y 2 si puedes justificarlo con evidencia. Repite al día siguiente las fichas de 0 o 1. Para las de 2 cambia el caso la próxima semana.

### 07 · 01

¿Por qué una colección de agentes no constituye necesariamente una fábrica?

<details>
<summary>Contrastar con el manual</summary>

Porque la fábrica necesita un proceso de entrega repetible, contratos, estado, permisos, validación e integración. Muchos agentes pueden colaborar y aun así no proporcionar garantías de aceptación. Un único agente gobernado puede participar en una fábrica completa.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1550) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1551)

</details>

### 07 · 02

¿Puede el control plane ser un script?

<details>
<summary>Contrastar con el manual</summary>

Sí, para un piloto con pocas tareas y límites claros. La separación es lógica, no exige microservicios. Al necesitar concurrencia, recuperación y esperas prolongadas, debe evolucionar hacia almacenamiento y ejecución durables con garantías apropiadas.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1553) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1554)

</details>

### 07 · 03

¿Qué diferencia hay entre un agente coordinador y un orquestador programático?

<details>
<summary>Contrastar con el manual</summary>

El primero puede interpretar el objetivo y proponer reparto; el segundo aplica transiciones, dependencias, políticas y límites. Pueden coexistir. El modelo no debería tener autoridad para saltarse gates obligatorios.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1556) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1557)

</details>

### 07 · 04

¿Por qué un DAG válido puede ser insuficiente?

<details>
<summary>Contrastar con el manual</summary>

La ausencia de ciclos solo garantiza que las dependencias estructurales permiten avanzar. El plan puede omitir verificación, exceder presupuesto o asignar una tarea de escritura a un perfil de solo lectura. Se necesita comprobar conformidad con políticas y criterios.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1559) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1560)

</details>

### 07 · 05

¿Qué ocurre si un worker cuyo lease expiró entrega un resultado después de otro intento?

<details>
<summary>Contrastar con el manual</summary>

Se rechaza por token o vigencia. El resultado no debe actualizar el estado de la tarea. Si hubo efectos externos, el token por sí solo no los deshace; hay que diseñar idempotencia y reconciliación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1562) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1563)

</details>

### 07 · 06

¿Por qué una skill no concede autorización?

<details>
<summary>Contrastar con el manual</summary>

Describe procedimientos y recursos. El permiso efectivo depende de identidad, política y enforcement. Una skill que indique leer un fichero no permite acceder a él si la política lo prohíbe.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1565) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1566)

</details>

### 07 · 07

¿Qué diferencia hay entre worktree y sandbox?

<details>
<summary>Contrastar con el manual</summary>

El primero separa árboles de trabajo Git; no impone aislamiento de sistema, red o credenciales. El segundo establece límites de ejecución. Pueden combinarse, pero no son intercambiables.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1568) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1569)

</details>

### 07 · 08

¿Qué debe incluir una evidencia de aceptación?

<details>
<summary>Contrastar con el manual</summary>

Identidad del candidato, revisión de contrato, política, conjunto de checks y resultados, versión de verificador, procedencia e identidad confiable del emisor. El formato depende del sistema. Un booleano `passed` sin vínculo no basta.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1571) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1572)

</details>

### 07 · 09

¿Qué debería hacer discovery si no puede obtener un contrato de un sistema externo?

<details>
<summary>Contrastar con el manual</summary>

Registrar la incógnita, fuente intentada, dueño y tareas afectadas. No inventar el contrato. Puede avanzar en tareas independientes o preparar una maqueta explícita, sin atribuirle equivalencia real.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1576) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1577)

</details>

### 07 · 10

¿Cómo distinguir especificación de plan?

<details>
<summary>Contrastar con el manual</summary>

La especificación define comportamiento y restricciones; el plan organiza la realización. Una reparación puede cambiar el plan, pero cambiar un criterio aprobado exige una revisión de intención.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1579) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1580)

</details>

### 07 · 11

¿Por qué devolver siempre cero puede pasar una propiedad de conservación?

<details>
<summary>Contrastar con el manual</summary>

Porque la suma es cero aunque no represente los pagos. Un test de ejemplo con valores esperados y otros casos de contrato detectan ese defecto. Las propiedades son necesarias o útiles, pero no necesariamente suficientes.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1582) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1583)

</details>

### 07 · 12

¿Cuándo conviene paralelizar dos tareas?

<details>
<summary>Contrastar con el manual</summary>

Cuando las dependencias están resueltas y los contratos de interacción son estables. El coste de coordinación y la validación de conjunto deben justificarlo. Dos cambios sobre la misma interfaz pueden requerir secuenciación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1585) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1586)

</details>

### 07 · 13

¿Qué debe hacer el controlador si el runner de tests está caído?

<details>
<summary>Contrastar con el manual</summary>

Clasificarlo como fallo de infraestructura, reintentar dentro de límites o bloquear. No marcar el candidato correcto ni incorrecto sin evidencia de la comprobación requerida.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1588) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1589)

</details>

### 07 · 14

¿Puede un agente modificar un test de aceptación para que su implementación pase?

<details>
<summary>Contrastar con el manual</summary>

No como reparación ordinaria de una implementación. Si existe un error en la especificación o el test, se abre una revisión del contrato con el propietario correspondiente. La evidencia posterior debe referirse al contrato aprobado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1591) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1592)

</details>

### 07 · 15

¿Qué pasa con una aprobación si se añade un commit al PR?

<details>
<summary>Contrastar con el manual</summary>

Debe comprobarse su vinculación a la revisión. Normalmente se invalida y se solicita nueva revisión conforme a política. Una aprobación de otro candidato no es prueba de aceptación del actual.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1594) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1595)

</details>

### 07 · 16

¿Por qué abrir una PR no equivale a entregar software?

<details>
<summary>Contrastar con el manual</summary>

La PR es una propuesta de integración. Aún pueden faltar checks, aprobaciones, merge y despliegue. El hito de entrega debe definirse y registrarse a partir del estado real del sistema.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1597) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1598)

</details>

### 07 · 17

¿Qué papel cumple el evaluation harness frente al repository harness?

<details>
<summary>Contrastar con el manual</summary>

El primero mide rendimiento y calidad de configuraciones sobre escenarios; el segundo comprueba propiedades del candidato. Una configuración con alta tasa de éxito no exonera a un cambio concreto de sus checks.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1602) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1603)

</details>

### 07 · 18

¿Qué harías si el servidor aplica un merge pero se pierde la respuesta?

<details>
<summary>Contrastar con el manual</summary>

Consultar el estado remoto y el commit integrado, reconciliar la operación registrada y evitar repetirla a ciegas. El mecanismo depende de las garantías reales del servicio. Si no se puede determinar el estado, bloquear y escalar.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1605) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1606)

</details>

### 07 · 19

¿Por qué se deben separar jobs que ejecutan código no confiable de jobs con credenciales de publicación?

<details>
<summary>Contrastar con el manual</summary>

Porque instalar dependencias o ejecutar tests permite ejecutar código del candidato. Si ese entorno dispone de credenciales privilegiadas, el candidato puede comprometer la cadena de entrega. La lógica de verificación y el canal de publicación deben protegerse.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1608) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1609)

</details>

### 07 · 20

¿Es suficiente comprobar el digest de un informe?

<details>
<summary>Contrastar con el manual</summary>

No. El digest identifica contenido, pero no autentica al productor ni garantiza veracidad. Necesitas procedencia confiable, controles de acceso o firmas según el diseño y verificación de todos los campos relevantes.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1611) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1612)

</details>

### 07 · 21

¿Qué diferencia hay entre un checkpoint y un gate?

<details>
<summary>Contrastar con el manual</summary>

El checkpoint conserva progreso para recuperar el trabajo. El gate decide si se puede avanzar según evidencias y política. Puede haber checkpoint de una tarea fallida; no es una autorización.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1614) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1615)

</details>

### 07 · 22

¿Qué debe suceder si se cambia la política durante la espera de revisión?

<details>
<summary>Contrastar con el manual</summary>

La plataforma evalúa la vigencia de evidencias y aprobaciones. Si la nueva política modifica condiciones obligatorias o invalida la autorización, exige revalidación. No debe aplicar cambios silenciosamente a una decisión ya registrada.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1617) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1618)

</details>

### 07 · 23

¿Por qué no utilizar siempre el modelo más caro?

<details>
<summary>Contrastar con el manual</summary>

Porque las tareas tienen necesidades distintas y algunas son deterministas. La selección por capacidades, política y evaluación representativa puede reducir coste sin comprometer calidad. El modelo más caro no garantiza mejor resultado para todos los casos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1620) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1621)

</details>

### 07 · 24

¿Puede el meta-harness modificar las políticas que evalúan su propio resultado?

<details>
<summary>Contrastar con el manual</summary>

Puede proponer modificaciones, pero su promoción debe estar gobernada y validada de manera independiente. Permitir que cambie controles efectivos sin revisión genera un problema de confianza circular.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1623) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1624)

</details>

### 07 · 25

¿Qué significa equivalencia en una migración?

<details>
<summary>Contrastar con el manual</summary>

Preservar comportamiento especificado, incluidos casos límite, efectos, permisos y contratos relevantes. No exige similitud textual. Los cambios intencionales respecto al legado deben documentarse y aprobarse.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1628) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1629)

</details>

### 07 · 26

¿Qué debe hacer una fábrica si legacy y documentación discrepan?

<details>
<summary>Contrastar con el manual</summary>

Exponer la discrepancia con evidencia y solicitar decisión del responsable funcional. No elegir por probabilidad del modelo o por facilidad de implementación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1631) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1632)

</details>

### 07 · 27

¿Por qué una wiki generada necesita distinguir hechos e inferencias?

<details>
<summary>Contrastar con el manual</summary>

Porque los agentes posteriores pueden utilizarla como contexto. Si una inferencia se publica como hecho, el error puede propagarse a numerosas tareas. Procedencia, vigencia y revisión limitan ese riesgo.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1634) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1635)

</details>

### 07 · 28

¿Qué problemas introduce modernizar por fases?

<details>
<summary>Contrastar con el manual</summary>

Coexistencia, compatibilidad de contratos, propiedad de datos, routing, reconciliación y rollback. Son costes reales que deben planificarse. La sustitución incremental reduce algunos riesgos de cambio masivo, pero no los elimina todos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1637) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1638)

</details>

### 07 · 29

¿Qué métrica permite comparar dos fábricas con tasas de fallo diferentes?

<details>
<summary>Contrastar con el manual</summary>

Coste total por entrega aceptada, contabilizando también fallos y reparaciones; acompañado de tasa de aceptación, calidad y tiempo. Comparar solo coste medio por ejecución podría premiar un sistema que falla mucho.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1640) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1641)

</details>

### 07 · 30

¿Por qué un 50% menos de tiempo de codificación no significa 50% menos de lead time?

<details>
<summary>Contrastar con el manual</summary>

Porque hay discovery, revisión, espera, integración, pruebas y despliegue. Si el cuello de botella está en revisión, acelerar la generación puede aumentar la cola. Hay que medir de extremo a extremo.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1643) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1644)

</details>

### 07 · 31

Diseña un piloto con tres personas y una API pequeña. ¿Qué piezas necesitas primero?

<details>
<summary>Contrastar con el manual</summary>

Un contrato de tarea, repositorio legible con check reproducible, entorno de ejecución acotado, agente o worker, verificación independiente y PR revisada. Un controlador pequeño y un registro de intentos son suficientes para medir. No hace falta empezar con un sistema multiagente distribuido.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1646) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1647)

</details>

### 07 · 32

¿Qué condición permitiría ampliar el piloto a varios repositorios?

<details>
<summary>Contrastar con el manual</summary>

Demostrar controles efectivos, recuperación, calidad comparable y valor; luego incorporar identidades, ACL, cuotas, compatibilidad de versiones, soporte y pruebas de onboarding. No basta con copiar las instrucciones de un repositorio a todos los demás.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1649) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/07-ai-software-factory/README.md?plain=1#L1650)

</details>
