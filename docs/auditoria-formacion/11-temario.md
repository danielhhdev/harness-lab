# 11 · Propuesta de temario v2

[Resumen](README.md) · [Itinerario](10-estudio.md)

Mantener los identificadores de los siete volúmenes como referencia. Adelantar la parte básica del repositorio a la coordinación multiagente. Dejar los catálogos disponibles bajo demanda. Esta propuesta introduce un orden de estudio distinto sin romper la numeración ni los enlaces.

## Secuencia de las 35 unidades

La columna «Cap.» conserva el número original. Cada entrega se construye a partir de la anterior cuando comparten escenario. La lectura completa por volumen permanece disponible.

| Orden | Cap. | Unidad | Trabajo observable | Criterio de salida |
| --- | --- | --- | --- | --- |
| 1 | [V01 · 1](01.md) | Fundamentos del Harness Engineering | Convertir «reparto justo» en dos criterios observables y una decisión que corresponde a producto. | El caso de un solo céntimo distingue dos reglas que conservan el total. |
| 2 | [V01 · 2](01.md) | Fundamentos de los agentes de IA | Reconstruir una traza en la que se propone finalizar, falta evidencia y se consume el último turno. | Identifica quién bloquea, qué se conserva y qué decisión necesita otro turno. |
| 3 | [V01 · 3](01.md) | Tipos y niveles de harness | Colocar hook, test, configuración de rama y banco de tareas en dos columnas de ejecución y aceptación. Añadir una tercera para medición. | Puede explicar una entrega rechazada con el agente satisfecho y otra aceptada sin usar agente. |
| 4 | [V02 · 4](02.md) | Arquitectura de un harness de agente | Seguir una petición de escritura desde inferencia hasta verificación. Anotar qué componentes faltan en el ejemplo Python. | Cada salto identifica el dato que viaja y quién puede rechazarlo. |
| 5 | [V02 · 5](02.md) | Agent Loop: el motor del agente | Cambiar únicamente el máximo de turnos entre uno y dos en la misma tarea. | Predice el estado final aun cuando el fichero ya contenga OK. |
| 6 | [V04 · 15](04.md) | Fundamentos del harness de repositorio | Comparar un texto en AGENTS.md con el rechazo de G-LAYERS y el resultado de CI. | Distingue orientación local, detección y bloqueo de merge con evidencias distintas. |
| 7 | [V04 · 16](04.md) | Arquitectura de un harness de repositorio | Reconstruir el orden de npm run check y qué pruebas faltan si se interrumpe al inicio. | Ante fallo de lint, no atribuye éxito ni fallo a tests no ejecutados. |
| 8 | [V02 · 6](02.md) | Instrucciones y configuración del agente | Contrastar AGENTS.md y CLAUDE.md con package.json y los comandos del ejemplo. | Clasifica comandos disponibles, sugeridos y ausentes. No inventa check:fast. |
| 9 | [V02 · 7](02.md) | Herramientas, capacidades y extensibilidad | Añadir get_status según 11.6, con cero argumentos y sin escritura. | Rechaza un campo sobrante y conserva el diccionario de archivos. |
| 10 | [V02 · 8](02.md) | Hooks y eventos del agente | Reproducir Stop con check verde, rojo inicial y rojo repetido. | El turno puede terminar en rojo sin autorizar una entrega. |
| 11 | [V02 · 9](02.md) | Context Engineering aplicado al harness | Comparar el mapa y la recuperación con el contexto completo, alternando el orden A/B y B/A. | Conserva las fuentes necesarias, registra errores y separa consumo de éxito. |
| 12 | [V02 · 10](02.md) | Memoria y persistencia | Interrumpir después de escribir y restaurar el progreso en otra instancia. | No repite la escritura ni reinicia contadores. Detecta una revisión distinta. |
| 13 | [V02 · 11](02.md) | Construcción de un harness de agente | Relacionar cada acción con una prueba reproducible o un experimento externo. | Entrega bitácora con evidencia por prueba y marca lo que solo simuló. |
| 14 | [V04 · 17](04.md) | Contexto y conocimiento del repositorio | Cruzar el apartado Próximas piezas con el dominio y los tests presentes. | Identifica la frase desactualizada y conserva las pendientes reales. |
| 15 | [V04 · 18](04.md) | Guardas y restricciones arquitectónicas | Ensayar domain hacia domain, infra y shared en dos implementaciones. | Explica por qué el último resultado cambia de una política a otra. |
| 16 | [V04 · 19](04.md) | Testing del propio harness | Predecir precisión, sensibilidad y falsos positivos antes de desvelar la fila del 19.11. | Calcula 8/12, 8/10 y 4/40. Señala en qué población cambia cada denominador. |
| 17 | [V04 · 21](04.md) | Construcción de un harness de repositorio | Adaptar una regla de snapshot a los fixtures reales, sin modificar la política base. | Distingue PASS, VIOLATION y ERROR, y aporta los tres resultados. |
| 18 | [V04 · 20](04.md) | CI/CD y protección del repositorio | Contrastar la plantilla GitHub con el workflow real y reservar GitLab como variante. | Identifica que merge_group depende de usar cola y que un check verde no demuestra obligatoriedad. |
| 19 | [V03 · 12](03.md) | Patrones de workflows y orquestación | Resolver primero clasificación conocida, búsqueda independiente y aprobación de una entrega. Elegir entre router, paralelo y revisión humana. | Para cada caso descarta otra opción con una razón técnica y explica si haría falta IA. |
| 20 | [V03 · 13](03.md) | Roles y especialización de agentes | Repartir planning, autoría, verificación y aprobación entre una persona, un runtime y un proceso determinista. | Ningún rol recibe permisos solo por llamarse revisor. Un validador automático puede resolver una comprobación exacta. |
| 21 | [V03 · 14](03.md) | Diseño de sistemas multiagente | Contrastar A, B y C sobre el mismo criterio. Integrar ramas que por separado pasan. | El alumno vuelve a validar el resultado combinado y calcula coste por éxito. |
| 22 | [V05 · 22](05.md) | Seguridad de agentes y harnesses | Vincular una acción simulada a recurso, versión, candidato y caducidad. | Al cambiar una dimensión justifica si aún autorizaría un efecto nuevo. |
| 23 | [V05 · 23](05.md) | Autonomía y agentes de larga duración | Interrumpir antes y después del efecto y reabrir el estado. | Explica cuántos intentos se han cobrado y cuántos efectos existen. |
| 24 | [V05 · 24](05.md) | Evaluación de agentes y harnesses (Evals) | Resolver el mismo ejemplo como modelo probabilístico y como selección de un lote fijo. | Explica por qué 99,2 % y 100 % pueden ser respuestas correctas a preguntas distintas. |
| 25 | [V05 · 25](05.md) | Observabilidad y trazabilidad | Cruzar eventos de intento, acción y comprobación con el efecto local. | Localiza una causa sin registrar el contenido de los saldos ni inferir razonamiento privado. |
| 26 | [V05 · 26](05.md) | Optimización de rendimiento y costes | Con A de coste 1 y éxito 60 %, y B de coste 3 con 75 % sobre fallos, calcular el resultado. | Obtiene 90 % de éxito, 2,20 por petición y 2,44 por éxito. |
| 27 | [V05 · 27](05.md) | Evolución y mejora continua del harness | Documentar la promoción o reversión de una única mejora, con casos reservados. | Declara la condición de retirada y quién puede aprobar el cambio antes de ver resultados. |
| 28 | [V06 · 28](06.md) | Protocolos y estándares | Comparar el mismo tools/call con metadatos completos y con la versión del cuerpo ausente. | Identifica la revisión y qué contradicción debe rechazar un validador. |
| 29 | [V06 · 29](06.md) | Coding Agent Harnesses | Probar una tarea de lectura con una versión identificada o con dos adaptadores simulados. | El informe separa función documentada, observada, no disponible y no probada. |
| 30 | [V06 · 30](06.md) | SDK y frameworks de construcción de agentes | Decidir si una aplicación Java que solo resume incidencias necesita además un orquestador persistente. | Puede defender el diseño mínimo y la condición concreta que obliga a cambiarlo. |
| 31 | [V06 · 31](06.md) | Ecosistema de herramientas complementarias | Comparar una prueba de cantidad cero con dos contratos distintos de negocio. | En el actual se acepta cero. En el supuesto de 31.13 se rechaza. Explica por qué el mutante depende del requisito. |
| 32 | [V07 · 32](07.md) | Arquitectura de una AI Software Factory | Dibujar una fábrica mínima y eliminar todo servicio que el primer escenario no requiera. | Cada transición tiene dueño, entrada, condición de salida y evidencia. Permanece un solo controlador del estado. |
| 33 | [V07 · 33](07.md) | Ciclo de vida y workflows de desarrollo | Añadir una pregunta pendiente de negocio y reintentar después de resolverla. | El propietario no aprueba con una incógnita bloqueante y se puede repetir el discovery. |
| 34 | [V07 · 34](07.md) | Integración de harnesses y operación a escala | Introducir un cambio de política en REVIEW y un nuevo lease tras caducidad. | Revalida con la nueva política y rechaza el intento antiguo sin duplicar la integración. |
| 35 | [V07 · 35](07.md) | Aplicaciones empresariales, adopción y retorno | Recalcular el caso económico separando capacidad liberada y ahorro realizable. Aplicarlo a un flujo pequeño de migración. | Justifica bajo qué supuestos 4,88 periodos tiene sentido y cuándo no hay recuperación de caja. |

## Reto final independiente

**Encargo.** Incorporar a Cuentas claras un reparto porcentual con importes enteros. Trabajar en una copia de práctica. Mantener el reparto igual actual cuando no se especifican porcentajes. No se piden persistencia, proveedor de IA, publicación ni despliegue. Esta restricción mantiene el ejercicio resoluble con la base actual.

1. **Discovery.** Detecta al menos dos decisiones pendientes. Aclara si se acepta el cero, el orden, la distribución de varios céntimos residuales y los límites numéricos. Separa cuotas y saldos.
2. **Contrato.** Fija ejemplos de importes 0, 1, 2, 1000 y 1001, una distribución inválida y un pagador distinto. Declara cómo manejar multiplicaciones que pudieran perder precisión aunque el valor de entrada sea seguro.
3. **Agente.** Escribe instrucciones mínimas, rutas y presupuesto. El motor puede ser el modelo simulado de V02. Conserva el evento de intento, la respuesta y la razón de parada.
4. **Repositorio.** Diseña una prueba testigo que descarte el candidato de ceros, otra que detecte asignación incorrecta del resto y una que confirme que la forma previa sigue funcionando. La política y las pruebas de aceptación quedan separadas del autor.
5. **Fábrica.** Dibuja el paso entre encargo, contrato, implementación, validación, revisión y decisión. Introduce una interrupción tras guardar un resultado. Recupera sin duplicar efectos y obliga a revalidar cuando cambia la base.
6. **Evaluación.** Compara dos configuraciones sobre los mismos casos y presupuesto. Registra errores, intentos, tiempo, coste y aceptación. Conserva un caso nuevo hasta la defensa. Si todo es simulado, etiqueta los resultados como tales.

**Defensa sin consultar.** El evaluador cambia la regla del residuo tras la revisión. Explica qué evidencia queda obsoleta, qué se puede reutilizar y dónde impedirías la integración de una versión anterior. Justifica qué eliminarías si el equipo mantuviera un único agente.

**Aprobación propuesta.** Dos puntos por cada una de las seis entregas anteriores si es autónoma y reproducible, uno si es parcial y cero si falta. Exigir al menos 10/12. Bloquean el cierre un resultado funcionalmente falso aceptado, una aprobación de otra revisión o un efecto duplicado. Repetir la defensa una semana después sobre el ejemplo de migración Java/JSP del anexo C. La prueba de transferencia se supera si se reemplaza el oráculo aritmético por caracterización funcional y se identifica qué evidencia es comparable entre origen y destino.
