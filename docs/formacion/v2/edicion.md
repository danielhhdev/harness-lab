# Qué cambia en la ruta v2

[Inicio](../README.md) · [Índice de lecturas](indice.md) · [Cómo reproducir las prácticas](practicas/README.md)

La segunda edición integra la teoría de los siete manuales con ocho unidades prácticas y un reto. Se han revisado los 35 capítulos, los ejemplos, los diagramas y las versiones PDF. Los volúmenes 02 a 04 incluyen también un ZIP de los ejemplos ejecutables. La guía del proyecto se ha actualizado en el punto en que describía como pendiente un cálculo ya implementado. El código de la aplicación, la configuración de los agentes y las guardas siguen iguales.

## Ocho problemas prioritarios de la auditoría

Los identificadores corresponden a la [lista de mejoras de la PR 12](../../auditoria-formacion/12-backlog.md). La auditoría y las fichas de repaso conservan sus referencias a la revisión histórica. Para el contenido actualizado usa el [índice de la segunda edición](indice.md).

| Hallazgo | Dónde se trabaja | Cómo comprobarlo |
|---|---|---|
| V01-01 · Residuo ambiguo | [Unidad 01](01.md) y [defensa](reto/verificar.mjs) | Con 1 al 0/50/50 se espera [0, 1, 0]. Con 2 al 34/33/33 se espera [2, 0, 0]. Cambiar el destinatario del resto rompe la prueba aun conservando el total. |
| V02-01 · Pérdida del diagnóstico | [Unidad 03](03.md) y [Stop simulado](practicas/v02.mjs) | El aviso y el fallo se conservan. Se distingue un tiempo agotado de un test fallido. Un segundo rojo detiene la reparación con FAIL. |
| V03-01 · Validación del plan | [Unidad 05](05.md) y [prueba del orquestador](practicas/v03.py) | Ocho entradas inválidas se rechazan antes del primer trabajador. Tres llamadas bloquean la suma y cuatro permiten repararla. |
| V04-01 · Alcance de G-LAYERS | [Unidad 04](04.md) y [comparación](practicas/v04.mjs) | La dependencia de domain hacia shared pasa en el proyecto y se rechaza en el anexo. Se comparan también domain e infra. |
| V04-02 · Estado del proyecto | [Guía de laboratorio](../../guia-del-laboratorio.md) y [prueba del dominio](../../../test/saldos.test.ts) | Se puede localizar el cálculo y distinguirlo de los endpoints disponibles y de las guardas pendientes. |
| V05-01 · Dos poblaciones | [Unidad 06](06.md) y [cálculo](practicas/v05.py) | Tres intentos independientes dan 99,2 % y 51,2 %. En el lote sin reemplazo se obtiene 100 % y 46,67 %. |
| V06-01 · Mensaje incompleto | [Unidad 07](07.md), [mensaje](practicas/v06.json) y [comprobación local](practicas/v06.py) | Se detectan las ausencias de Accept, versión y capacidades, además de divergencias entre cabeceras y cuerpo. |
| V07-01 · Caminos omitidos | [Unidad 08](08.md) y [escenarios](practicas/v07.py) | Se comprueban las repeticiones de DISCOVERED y RUNNING y las salidas de REVIEW hacia BLOCKED y CANDIDATE. |

## Cómo contrastar la teoría con el código

| Manual | Cambio de la segunda edición | Prueba de transferencia |
|---|---|---|
| [01](../01-fundamentos/README.md#caso-1) | Regla por persona, coste con cero aceptaciones y quince soluciones separadas. | Intercambia el pagador sin tocar el orden. |
| [02](../02-agent-harness/README.md#caso-5) | El bucle distingue acción, último turno y cierre. Se contrastan las rutas de configuración y construcción. | Muestra por qué ampliar el límite de llamadas no añade un turno. |
| [03](../03-patrones-de-agentes/README.md#caso-14) | Validación previa del plan, prueba de la unión y dos diagramas para planificación y reparación. | Explica un conflicto que el control de versiones no detecta. |
| [04](../04-repository-harness/README.md#caso-18) | Matriz de alcances y separación entre el proyecto, el motor del anexo y las plantillas. | Distingue evidencia ausente de infracción comprobada. |
| [05](../05-advanced-harness/README.md#caso-24) | Vector de saldos explicado y dos escenarios de promoción con umbrales fijados antes de mirar los resultados. | Recupera dos distribuciones por tarea compatibles con los mismos totales. |
| [06](../06-herramientas-y-frameworks/README.md#caso-29) | Petición MCP completa para el ejercicio, selección por tarea y decisión de adopción. | Justifica cuándo la plataforma y el proveedor elegidos son diferentes. |
| [07](../07-ai-software-factory/README.md#caso-35) | Transiciones, reparto impar, equivalencia funcional y defensa al terminar los siete volúmenes. | Explica una migración incorrecta que conserva el recuento de facturas. |

Se han conservado los enlaces de la auditoría histórica. Cada PDF contiene un índice, marcadores de navegación y enlaces a los casos. Las fechas de consulta de la bibliografía original se mantienen. La revisión de estándares se centra en los apartados actualizados. Una ficha de producto debe contrastarse con la versión instalada antes de adoptar su configuración.

## Validación reproducible

Desde la raíz del proyecto con Node 24, Python y las dependencias instaladas con npm ci.

```sh
npm run check
python docs/formacion/v2/lab.py todos
node docs/formacion/v2/reto/verificar.mjs --referencia
```

El primer comando verifica el proyecto. El segundo comprueba los siete laboratorios, incluidas las 135 pruebas de los manuales 2 a 7 (6, 13, 27, 30, 25 y 34) y los casos adicionales de la v2. El tercero verifica la solución de referencia. Se han contrastado cuatro cambios erróneos en copias temporales de esa solución. El verificador detectó cambiar el destinatario del resto, perder precisión al multiplicar, omitir la comprobación de suma de porcentajes y alterar el orden del reparto igual.

Dos ejercicios requieren escribir código. La consulta opcional de estado en la unidad 03 y la propuesta inicial de la defensa deben fallar antes de implementarlas. Se verifican por separado. El flujo de CI del proyecto solo ejecuta el primer comando de validación tras instalar dependencias.

## Qué queda por medir

Las simulaciones locales permiten reproducir decisiones, comprobar condiciones y provocar fallos. No miden calidad de modelos, latencia real, conectividad con un servidor MCP ni permisos efectivos de una plataforma externa. El ejercicio de porcentajes propone una ampliación ficticia del contrato. No introduce esa funcionalidad en Cuentas claras.

Para comprobar el aprendizaje, conserva la [primera predicción](01.md) y registra tiempo, pistas y pruebas en el [cuaderno](cuaderno.md). Una semana después cambia pagador y orden en dos pasos separados. En la defensa usa un caso reservado que no hayas practicado. Si el mismo error se repite, identifica la condición que faltó y repite el ejercicio con datos nuevos. Los tiempos y umbrales de avance son orientativos hasta probar la ruta con alumnos.
