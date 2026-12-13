# Autocorrección de las ocho entregas

[Cuaderno](cuaderno.md) · [Ruta](../README.md) · [Criterios del reto final](reto/README.md)

Guarda tu respuesta original. Abre solo la unidad que vas a corregir. En las decisiones abiertas se admite otra solución si explica el criterio, demuestra el resultado y reconoce qué queda sin comprobar. Al repetir un ejercicio cambia una sola condición.

## Unidad 01

<details>
<summary>¿He distinguido el orden del pagador?</summary>

Si Ana paga 1001 y el orden es Ana, Bea, las cuotas son 501 y 500. Los saldos por nombre son Ana +500 y Bea −500. Si el orden pasa a Bea, Ana, los saldos son Ana +501 y Bea −501. Cambiar el pagador deja las cuotas intactas. Cambiar el orden puede mover el céntimo.

**Repite si** tu prueba también aceptaría [0, 0]. Escribe una única expectativa que lo impida y otra que compruebe el total. Después coloca al pagador fuera de la lista de participantes. ¿Cuántas personas pueden tener saldo?

[Volver al reparto](01.md)

</details>

## Unidad 02

<details>
<summary>¿Sé distinguir tres estados a la vez?</summary>

La sesión agotó su presupuesto. El verificador externo aceptó el resultado de esa revisión. La autorización para integrar sigue sin acreditarse. El controlador de la sesión, el proceso de comprobación y la política del repositorio responden a preguntas diferentes. Aumentar el número máximo de llamadas no añade un turno para proponer el cierre.

**Repite si** no puedes reconstruir el resultado sin usar la palabra «terminado». Escribe una línea por evento con los turnos y llamadas acumulados.

[Volver al bucle](02.md)

</details>

## Unidad 03

<details>
<summary>¿Puede la sesión reanudar sin regalarse intentos?</summary>

Una bandera distingue si hubo reparación. Las cantidades 1, 2 y 3 se confunden con ella. Un controlador podría persistir el identificador de tarea y revisión, contador, límite, operación pendiente y último veredicto. Antes de dar paso a otra reparación debe reservar un intento, comprobar el límite global y dejar evidencia de esa decisión. Si solo quedan dos turnos, el límite de tres reparaciones no los amplía. Tras tres correcciones fallidas se detiene el ciclo con FAIL y se deriva la decisión. Un error del verificador requiere diagnóstico aparte.

**Repite si** cerrar la sesión vuelve a poner el contador a cero. Prueba a cerrar después de la segunda reserva y antes de ver su respuesta. Debes reconciliar esa operación antes de volver a lanzarla.

[Volver al diagnóstico](03.md)

</details>

## Unidad 04

<details>
<summary>¿Detectaría que la guarda ha dejado de ejecutarse?</summary>

Para un umbral de 300 líneas físicas en src, define el archivo vacío como cero y la última línea sin salto como una línea. Un salto al final de una línea con contenido la cierra. Un segundo salto añade una línea vacía. Comprueba 299, 300 y 301, con y sin salto final. Solo 301 infringe el límite. Comprueba el identificador, la ruta, el recuento y el umbral. Si el escaneo no se hizo, la falta de hallazgos no basta para aceptar.

**Repite si** una función que devuelva siempre PASS supera tus pruebas. Para retomar G-LAYERS, utiliza domain → shared → infra. Una comprobación limitada a la primera arista no demuestra independencia transitiva.

[Volver a las guardas](04.md)

</details>

## Unidad 05

<details>
<summary>¿He justificado cada llamada?</summary>

El plan exige A y B antes de C. El primer intento de C consume la tercera llamada y la verificación rechaza el candidato. El segundo necesita la cuarta. La entrada 3,5 debe rechazarse antes de ejecutar A. Una traza útil indica el coste tanto del candidato rechazado como del aceptado.

**Repite si** cuentas solo los intentos exitosos. Para justificar el diseño, compara la propuesta con una suma determinista sobre dos campos ya validados. Si la lectura es ambigua, identifica qué parte requiere una decisión y qué parte sigue siendo aritmética.

[Volver al plan](05.md)

</details>

## Unidad 06

<details>
<summary>¿He aplicado el límite antes de conocer al ganador?</summary>

La operación ya confirmada se registra una sola vez. Si el destino confirma que está ausente y la autorización caducó, se pide otra. Si no responde, queda pendiente de reconciliación. Para promover B, un coste por éxito inferior no compensa superar el límite pactado de 100 s. Un criterio de reversión posible sería exceder ese p95 en dos ventanas consecutivas con tamaño mínimo y población previamente fijados. Hay que definir cómo medirlo antes de promover.

**Repite si** bajaste el requisito tras mirar los resultados. Cambia ahora solo la disponibilidad del destino. Explica por qué ese dato cambia la reanudación, aunque se mantenga la decisión sobre B.

[Volver a recuperación y evaluación](06.md)

</details>

## Unidad 07

<details>
<summary>¿Qué evidencia pediría antes de conectar un proveedor?</summary>

Una respuesta defendible descarta al proveedor que carece de una capacidad obligatoria, identifica el coste máximo de cada intento y reserva la cuota antes del envío. Una petición bien formada puede recibir una respuesta incorrecta. Para el piloto de incidencias, comprobaría que el resumen corresponde al identificador y a la versión autorizada, y que la categoría pertenece al catálogo. Una muestra etiquetada permitiría medir errores de clasificación.

**Repite si** pasas de la prueba de cinco campos a afirmar que el servicio real es compatible. Distingue la validez del mensaje, la interoperabilidad y la calidad de la respuesta. Aporta evidencia separada para cada una.

[Volver a la elección](07.md)

</details>

## Unidad 08

<details>
<summary>¿Podría detectar una regresión aunque compile todo?</summary>

Prepara dos facturas ficticias a ambos lados de la medianoche en la zona de negocio. Por ejemplo, el 14 de enero a las 23:30 UTC ya es día 15 en una zona con desfase +01:00. Conserva la entrada exacta, la zona configurada, la versión y los identificadores incluidos en cada fecha por el sistema de referencia. Contrasta los mismos identificadores en la API nueva. El responsable funcional decide si se conserva el comportamiento anterior o se modifica expresamente.

**Repite si** solo comparas el número de filas. Si cambia la regla de fechas, conserva la evidencia anterior para el historial, actualiza los resultados esperados con aprobación y repite la verificación y la revisión antes de integrar.

[Volver a la fábrica](08.md) · [Empezar la defensa](reto/README.md)

</details>
