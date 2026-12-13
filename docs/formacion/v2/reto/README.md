# Defensa final · El reparto porcentual

[Ruta de estudio](../../README.md) · [Unidad anterior](../08.md) · [Cuaderno](../cuaderno.md)

**Encargo de producto.** Una persona paga una factura y quiere repartirla entre varias personas con porcentajes enteros. Quien ya utilizaba el reparto igual debe obtener los mismos resultados. El objetivo es entregar una función revisable y demostrar que sabes controlar el trabajo de un agente para producirla.

Haz el reto en una copia de estudio. Tendrás que escribir tu propia versión de cuotas y conservar tus decisiones. El verificador local comprueba el cálculo. La defensa cubre el resto del trabajo de ingeniería.

## 1 · Antes de aceptar

Enumera las preguntas que debes resolver con producto. Incluye una que solo aparezca con un importe muy pequeño y otra que aparezca al mantener el comportamiento anterior. Después abre el acuerdo del ejercicio.

<details>
<summary>Decisiones de producto para esta práctica</summary>

- La entrada es `cuotas(importeCentimos, participantes, porcentajes)`. El resultado es una lista de cuotas en el mismo orden. Los nombres ya vienen validados como cadenas no vacías. La lista de participantes debe tener al menos un elemento y carecer de duplicados.
- El importe es un entero seguro no negativo. Se admite cero. Los datos de entrada no se modifican.
- Si se omite porcentajes o vale undefined, el reparto es igual. Se distribuye un céntimo a cada uno de los primeros participantes hasta agotar el resto, como en el proyecto.
- Si se indican porcentajes, se exige un array del mismo tamaño con un entero entre 0 y 100 por persona. Deben sumar exactamente 100. Un porcentaje de cero deja la cuota en cero.
- En la variante porcentual, trunca cada cuota y asigna **todo** el resto al primer porcentaje positivo. Esta regla deliberada permite distinguir la política anterior de otras alternativas. El resultado debe ser exacto hasta Number.MAX_SAFE_INTEGER.
- Las entradas que incumplan estas condiciones de importe, número de participantes, duplicados o porcentajes deben producir RangeError. Los argumentos participantes y sus identificadores se reciben ya tipados como lista de nombres.
- La función devuelve cuotas. El pagador se tiene en cuenta al obtener saldos, fuera de la función. No se piden persistencia, endpoint ni cambios en el código de la aplicación.

</details>

## 2 · Preparar una prueba independiente

Antes de programar, completa una tabla de entradas con 0, 1, 2, 1000 y 1001 céntimos. Añade porcentajes inválidos y una cantidad cercana al límite entero seguro. Para cada caso, escribe qué error concreto detectaría. Reserva una variante propia para la defensa. Los ejemplos publicados están a la vista y no constituyen una evaluación ciega.

## 3 · Implementar con límites

Edita [propuesta.mjs](propuesta.mjs) en tu copia. El resto de los archivos se usa como referencia. Si trabajas con un agente, fija qué puede cambiar, qué debe devolver, el máximo de intentos y cuándo pedir aclaración. Si simulas el rol del agente, conserva igualmente una traza y márcala como simulación.

Desde la raíz, ejecuta con Node 24.

```sh
node docs/formacion/v2/reto/verificar.mjs
```

La primera ejecución termina en rojo con «Implementa cuotas para empezar». Es el punto de partida. El [verificador](verificar.mjs) compara ejemplos con valores calculados de forma independiente, rechaza entradas inválidas y contrasta el reparto histórico con la función real por nombre y pagador. Funciona con código local de confianza. No aísla código de terceros.

<details>
<summary>Pista para una diferencia de un céntimo con importes grandes</summary>

Un importe de entrada puede ser seguro y el producto intermedio dejar de serlo. Con 9007199254740991 y un 33 %, multiplicar con Number y después truncar da 2972375754064526. La cuota truncada exacta es 2972375754064527. Elige un cálculo que preserve la precisión de las operaciones intermedias.

</details>

<details>
<summary>Consultar la solución solo después del intento</summary>

[Solución de referencia](referencia.mjs). Esta opción ejecuta los mismos casos sobre otra función, sin sobrescribir tu archivo.

```sh
node docs/formacion/v2/reto/verificar.mjs --referencia
```

Contrasta dónde comprueba los datos, qué regla aplica a cada modalidad y en qué punto convierte el resultado a un entero seguro. El éxito de la referencia no aprueba tu propuesta.

</details>

## 4 · Demostrar recuperación y revisión

Conserva una copia de tu primera propuesta y el resultado del verificador. Simula una interrupción tras guardar el resultado. Reanuda indicando qué versión has recuperado, qué queda por hacer y cuántos intentos has consumido. Después, cambia la política a «asignar el resto al último porcentaje positivo». Identifica qué pruebas siguen vigentes, cuáles cambiarían y por qué la aprobación previa ya no basta. Mantén esta variante fuera de la entrega original.

## 5 · Comparar y defender

Compara dos configuraciones de trabajo sobre los mismos casos, por ejemplo, contrato solo frente a contrato con un contraejemplo. Fija primero los límites. Anota intentos, tiempo, coste cuando lo conozcas, errores y primer resultado válido. Una simulación sirve para demostrar el método y deja sin medir el rendimiento de modelos reales.

| Evidencia | Obtienes dos puntos cuando… |
|---|---|
| Descubrimiento | Distingues una duda de producto de una elección técnica. |
| Contrato | Tienes un caso que diferencia dos políticas con el mismo total. |
| Agente | Explicas alcance, contador, motivo de parada y estado recuperado. |
| Repositorio | El verificador pasa en tu propuesta y detecta un fallo que tú introduces en una copia. |
| Integración | Rechazas una aprobación antigua y explicas cómo evitarías un efecto repetido. |
| Evaluación | Comparas variantes con el mismo criterio e identificas qué datos faltan para generalizar. |

Puntúa cada fila con 0 si falta, 1 si necesitaste ayuda y 2 si es reproducible y autónoma. Objetivo de práctica de 10/12. Repite el reto si aceptaste un resultado falso, una aprobación de otra revisión o un efecto duplicado, cualquiera que sea el total.

**Transferencia una semana después.** En una migración de Java/JSP a una API nueva, sustituye la igualdad de cuotas por una prueba de equivalencia de un listado de facturas. ¿Qué evidencia puede invalidar un cambio de zona horaria aunque no haya cambiado el código?

[Volver al itinerario](../../README.md)
