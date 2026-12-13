# 12 · Orden de mejora y criterios de aceptación

[Resumen](README.md) · [Programa](11-temario.md)

Se registran 21 mejoras de volumen, 8 P1 y 13 P2. P1 afecta a una decisión clave, reproducibilidad o comprensión del contrato. P2 hace más sólido el aprendizaje o facilita la consulta. No se encontró un P0 que impida realizar los seis laboratorios locales en el entorno probado. Las prioridades son editoriales. Cada informe contiene ubicación, impacto y cambio propuesto.

**Primera entrega sugerida.** V06-01 y V07-01 corrigen contradicciones verificables. V02-01 y V03-01 mejoran los ejemplos ejecutables. V04-01 y V04-02 sincronizan la práctica con el repositorio. V01-01 y V05-01 completan los ejemplos de decisión. Repetir las pruebas de cada cambio antes de regenerar los PDF.

| Prioridad | Informe e ID | Cambio | Prueba de cierre |
| --- | --- | --- | --- |
| P1 | [V01-01](01.md) | Falta un ejemplo que discrimine la política de residuo | Una implementación que entrega todo el resto al último miembro falla aunque conserve el total. La prueba de cero refleja una decisión explícita. |
| P1 | [V02-01](02.md) | Un aviso puede ocultar el fallo que debe reparar el agente | Un aviso de npm no oculta el test fallido, se ve la causa de un timeout y dos rojos consecutivos mantienen la entrega pendiente. |
| P1 | [V03-01](03.md) | El contrato de entrada del plan depende de anotaciones | Una fracción, un booleano y un límite negativo se rechazan antes del primer worker. Con 3 y 4 se conservan los resultados previstos. |
| P1 | [V04-01](04.md) | G-LAYERS designa dos políticas de alcance diferente | El lector predice los tres pares de resultados y puede citar qué requisito adicional demanda el roadmap. |
| P1 | [V04-02](04.md) | El estado del laboratorio se ha quedado atrás | Se puede identificar el siguiente trabajo sin reimplementar saldos ni suponer que existe un endpoint de gastos. |
| P1 | [V05-01](05.md) | Los dos experimentos con ocho aciertos parecen intercambiables | El alumno obtiene los cuatro valores y explica por qué un lote sin tres fallos no garantiza éxito futuro. |
| P1 | [V06-01](06.md) | La petición ilustrativa no cumple el contrato de la revisión citada | La comprobación offline acepta el ejemplo corregido y detecta las tres omisiones del original y una versión discordante. Separar esa prueba de una conexión real. |
| P1 | [V07-01](07.md) | El mapa de estados omite dos transiciones entre estados y dos repeticiones | Cada caso indica precondición, estado posterior, presupuesto y evidencia. El diagrama distingue rechazar con intentos de rechazar sin ellos. |
| P2 | [V01-02](01.md) | Quince respuestas agrupadas en tres párrafos | Cada respuesta se abre de forma independiente y vuelve a su apartado. |
| P2 | [V01-03](01.md) | El primer experimento requiere demasiadas ejecuciones para empezar | El alumno obtiene aceptación 1/3, coste por aceptación 6 y coste por aceptación indefinido en la variante sin éxitos. |
| P2 | [V02-02](02.md) | El último turno puede dejar un artefacto correcto sin éxito | Se demuestra que el mismo artefacto tiene distinto estado en función del protocolo de cierre. |
| P2 | [V02-03](02.md) | Separar la ruta de configuración de la de implementación | Dos ejecuciones comparables dejan evidencia del primer check y una lista de diferencias controladas. |
| P2 | [V03-02](03.md) | El conflicto semántico merece un ejemplo autocorregible | Los dos tests aislados pasan, la unión limpia falla por valor esperado y la reparación vuelve a verde. |
| P2 | [V03-03](03.md) | Las etiquetas de las ramas de retorno son demasiado pequeñas | Se identifican condición, responsable y destino de fallo en A4 al 100 % y en pantalla estrecha con una alternativa textual. |
| P2 | [V04-03](04.md) | Plantilla, motor y repositorio necesitan instrucciones diferenciadas | En una copia limpia se llega a los tres códigos de salida sin editar el workflow, las reglas del servidor ni los tests originales. |
| P2 | [V05-02](05.md) | El vector del oráculo carece de una entrada de negocio visible | Se deriva el vector, se cambia el pagador y se comprueba por qué conservar el total no detecta una permutación. |
| P2 | [V05-03](05.md) | Hace falta tomar una decisión con el p95 antes de mirar el resultado | A 100 s se descarta la promoción. A 120 s queda como candidata pendiente de validación. Se piden resultados por tarea en ambas variantes. |
| P2 | [V06-02](06.md) | El criterio del ADR y el selector ejecutable son distintos | El alumno elige B con calidad 90 frente a 85, A con el total agregado y no compensa la falta de una capacidad obligatoria con puntuación. |
| P2 | [V06-03](06.md) | La salida fija puede confundirse con una prueba de dominio | La segunda reserva de 20 se rechaza cuando solo quedan 10 y ninguna llamada adicional llega al proveedor simulado. |
| P2 | [V07-02](07.md) | El oráculo solo cubre dos participantes e importes pares | El caso 1001 da +500 y −500 si Ana soporta 501. Intercambiar el orden cambia quién soporta el céntimo. Un candidato con suma cero y distribución errónea falla. |
| P2 | [V07-03](07.md) | Falta un cierre autónomo dentro de los siete volúmenes disponibles | El alumno entrega un flujo reproducible, demuestra un rechazo, recupera una interrupción y explica cómo cambiaría el caso ante una nueva base. |

## Trabajo común para la segunda entrega

| ID | Prioridad | Trabajo | Cierre verificable |
|---|---|---|---|
| T01 | P1 | Publicar una entrada única con revisión base, prerequisitos y diferencias de plataforma. | Un lector puede empezar en móvil, pasar al equipo y localizar el comando y la fase reales. |
| T02 | P2 | Generar prácticas desde una fuente única y empaquetar V02–V04. | Las suites de cada paquete reproducen los resultados. El código publicado coincide con el ejemplo extraído. |
| T03 | P2 | Generar índices locales y examinar las nueve páginas señaladas y dividir los gráficos cuando proceda. | No hay anclas rotas, se comprueba la legibilidad y hay alternativa textual para rutas complejas. |
| T04 | P2 | Pilotar las 187 fichas y el reto con una segunda persona. | Queda registro de tiempo, errores, ayuda y repetición a siete días. Se ajusta el recorrido con evidencia. |
| T05 | P3 | Mantener versiones de estándares y destinos de bibliografía. | Se conoce la revisión exacta de cada ejemplo dependiente de versión, y las redirecciones tienen destino estable cuando exista. |

Las fichas y la propuesta de ruta permiten ensayar T01 y T04 en esta rama. El backlog describe cambios pendientes en los materiales originales. No se han creado issues ni cambiado política de CI.
