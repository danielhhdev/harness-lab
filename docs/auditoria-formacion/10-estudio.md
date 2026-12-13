# 10 · Cómo estudiar desde hoy

[Resumen](README.md) · [Programa por competencias](11-temario.md)

**Empieza por una discrepancia real.** La guía, el dominio y el diario no cuentan la misma etapa de Cuentas claras. En una sesión puedes descubrir qué existe, por qué lo sabes y qué evidencia te faltaría para afirmar algo más.

## Primera sesión de 45 minutos

1. **5 min sin mirar.** Ana paga 1000 céntimos entre Ana, Bea y Carlos, en ese orden. Escribe cuotas, saldos y dos implementaciones equivocadas que conserven la suma.
2. **8 min de lectura.** V01 §§1.4, 2.6 y 3.2. Clasifica una petición de herramienta, una orden de comprobación y el resultado de una prueba.
3. **12 min de contraste.** Desde el móvil, abre [dominio](../../src/domain/saldos.ts), [pruebas](../../test/saldos.test.ts) y [guía](../guia-del-laboratorio.md). Desde un equipo con Node 24, usa una copia limpia, npm ci y npm run check. Si solo lees las evidencias deja anotado «inspeccionado».
4. **10 min de predicción.** Cambia únicamente el pagador a Carlos. Recalcula antes de consultar V05 B.3. Explica por qué el orden de inserción de un Map no debe usarse como orden de participantes.
5. **10 min de cierre.** Responde las fichas 01·02, 01·11 y 01·12. Entrega la siguiente frase completada con rutas y datos. «He comprobado ___ mediante ___. Todavía no sé ___ y lo demostraría con ___».

<details>
<summary>Corrección de la práctica de saldos</summary>

Las cuotas son 334, 333 y 333. Con Ana como pagadora los saldos por nombre son Ana +666, Bea −333 y Carlos −333. Con Carlos son Ana −334, Bea −333 y Carlos +667. Un resultado todo cero y otro con signos invertidos conservan el total y fallan el contrato. La propiedad general y el caso de ejemplo responden a preguntas distintas. El dominio está implementado. El servidor HTTP solo expone salud y versión en este corte.

</details>

## Ruta de ocho semanas para una primera vuelta

Se propone un itinerario de unas cinco horas por semana. No equivale a dominar las 459 páginas ni sustituye las fases más largas de los roadmaps. Extiende una semana si falta la prueba de salida.

| Semana | Lectura prioritaria | Práctica y evidencia para pasar |
| --- | --- | --- |
| 1 | V01 1.4, 1.6–1.8, 2.3–2.8, 3.1–3.3 y C1 | Entregar el contrato de reparto con un ejemplo que haga fallar una regla rival. |
| 2 | V02 4–5 y 11.5. V04 15–16 | Ejecutar el modelo simulado y distinguir escritura correcta, cierre del turno y aceptación del cambio. |
| 3 | V04 17–19 y 21, anexo A | Comparar la guarda real y el simulador. Explicar tres salidas y exigir el motivo exacto del fallo. |
| 4 | V02 6–10 y 11.13. V05 22 | Diseñar un hook acotado y una continuación de sesión. Separar comportamiento simulado y comportamiento de CLI. |
| 5 | V03 12.1–12.5, 12.14, 13 y 14. V04 20 | Ejecutar el DAG, reducir presupuesto y reproducir un conflicto semántico. Defender un diseño con el mínimo de roles. |
| 6 | V05 23–27 y anexos A–B | Interrumpir, reconciliar y decidir si se promueve B. Medir coste por éxito incluyendo errores. |
| 7 | V06 28, 29.9, 30.8, 31 según necesidad y anexos A–B | Corregir la petición MCP, seleccionar un backend elegible y defender un ADR ante otro requisito. |
| 8 | V07 32–35 y anexos A–C | Reconstruir las transiciones omitidas. Entregar el reto final sin solución visible y defender una alternativa más sencilla. |

## Banco de recuperación activa

[V01 · 15 preguntas](repaso-01.md) · [V02 · 20 preguntas](repaso-02.md) · [V03 · 24 preguntas](repaso-03.md) · [V04 · 24 preguntas](repaso-04.md) · [V05 · 36 preguntas](repaso-05.md) · [V06 · 36 preguntas](repaso-06.md) · [V07 · 32 preguntas](repaso-07.md)

**En cada sesión** selecciona dos preguntas nuevas y una antigua. Escribe tu respuesta antes de desplegar la original. Marca 0 si no la puedes explicar, 1 si necesitas una pista y 2 si aportas una razón y un ejemplo. Repite al día siguiente las de 0 o 1 y vuelve a probar todas a los 7 y 21 días, cambiando el ejemplo. Si solo recuerdas palabras, pide un contraejemplo.

**En el móvil** puedes dibujar el flujo, predecir trazas, leer diffs y justificar decisiones. **En el ordenador** reproduce los casos, cambia una sola variable, captura salida y vuelve a una base conocida. Para las prácticas de ejecución hace falta observar el resultado.

### Uso de IA como tutor

> Hazme una pregunta sobre la última decisión que tomé. Espera mi respuesta. Pídeme un contraejemplo y la evidencia que me haría cambiar de opinión. Si me bloqueo, da una sola pista. Al final separa lo que he demostrado de lo que deduje sin comprobar.

### Criterio de avance propuesto

Puntúa de 0 a 2 cuatro dimensiones. Comprensión del mecanismo, predicción de un caso nuevo, evidencia reproducible y explicación de límites. En cada dimensión, 0 significa ausente, 1 con apoyo y 2 autónomo. Avanza con 7/8 o más, sin cero en evidencia. Si falla la aplicación, repite el ejercicio con otro dato antes de releer el capítulo. Repite la defensa una semana después.

| Fecha y revisión | Hipótesis antes de mirar | Prueba y resultado | Error que cometí | Cambio que probaré | Revisión posterior |
|---|---|---|---|---|---|
| Ejemplo didáctico | C pasa con presupuesto 3 | C falla una vez y queda bloqueada | Conté tareas en vez de intentos | Probar con 4 | Explicar sin consultar |
