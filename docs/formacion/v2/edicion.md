# Qué cambia en la ruta v2

[Inicio](../README.md) · [Índice de lecturas](indice.md) · [Cómo reproducir las prácticas](practicas/README.md)

La v2 es una ruta práctica para los siete manuales 1.0. Conserva sus Markdown, PDF y ZIP. Los complementos de esta carpeta permiten estudiar las correcciones junto al texto original. La guía del proyecto se ha actualizado en el punto en que describía como pendiente un cálculo ya implementado. El código de la aplicación, la configuración de los agentes y las guardas siguen iguales.

## Ocho problemas prioritarios de la auditoría

Los identificadores corresponden a la [lista de mejoras de la PR 12](../../auditoria-formacion/12-backlog.md). Las pruebas se refieren a esta ruta. Si se publican de nuevo los manuales, hay que trasladar los cambios a los ejemplos originales y verificar cada formato.

| Hallazgo | Dónde se trabaja | Cómo comprobarlo |
|---|---|---|
| V01-01 · Residuo ambiguo | [Unidad 01](01.md) y [defensa](reto/verificar.mjs) | Con 1 al 0/50/50 se espera [0, 1, 0]. Con 2 al 34/33/33 se espera [2, 0, 0]. Cambiar el destinatario del resto rompe la prueba aun conservando el total. |
| V02-01 · Pérdida del diagnóstico | [Unidad 03](03.md) y [Stop simulado](practicas/v02.mjs) | El aviso y el fallo se conservan. Se distingue un tiempo agotado de un test fallido. Un segundo rojo detiene la reparación con FAIL. |
| V03-01 · Validación del plan | [Unidad 05](05.md) y [adaptador](practicas/v03.py) | Ocho entradas inválidas se rechazan antes del primer trabajador. Tres llamadas bloquean la suma y cuatro permiten repararla. |
| V04-01 · Alcance de G-LAYERS | [Unidad 04](04.md) y [comparación](practicas/v04.mjs) | La dependencia de domain hacia shared pasa en el proyecto y se rechaza en el anexo. Se comparan también domain e infra. |
| V04-02 · Estado del proyecto | [Guía de laboratorio](../../guia-del-laboratorio.md) y [prueba del dominio](../../../test/saldos.test.ts) | Se puede localizar el cálculo y distinguirlo de los endpoints disponibles y de las guardas pendientes. |
| V05-01 · Dos poblaciones | [Unidad 06](06.md) y [cálculo](practicas/v05.py) | Tres intentos independientes dan 99,2 % y 51,2 %. En el lote sin reemplazo se obtiene 100 % y 46,67 %. |
| V06-01 · Mensaje incompleto | [Unidad 07](07.md), [mensaje](practicas/v06.json) y [comprobación local](practicas/v06.py) | Se detectan las ausencias de Accept, versión y capacidades, además de divergencias entre cabeceras y cuerpo. |
| V07-01 · Caminos omitidos | [Unidad 08](08.md) y [escenarios](practicas/v07.py) | Se comprueban las repeticiones de DISCOVERED y RUNNING y las salidas de REVIEW hacia BLOCKED y CANDIDATE. |

## Validación reproducible

Desde la raíz del proyecto con Node 24, Python y las dependencias instaladas con npm ci.

```sh
npm run check
python docs/formacion/v2/lab.py todos
node docs/formacion/v2/reto/verificar.mjs --referencia
```

El primer comando verifica el proyecto. El segundo comprueba los siete laboratorios, incluidas las 131 pruebas de los ejemplos originales de los volúmenes 2 a 7 (5, 10, 27, 30, 25 y 34) y los casos adicionales de la v2. El tercero verifica la solución de referencia. Se han contrastado cuatro cambios erróneos en copias temporales de esa solución. El verificador detectó cambiar el destinatario del resto, perder precisión al multiplicar, omitir la comprobación de suma de porcentajes y alterar el orden del reparto igual.

Dos ejercicios requieren escribir código. La consulta opcional de estado en la unidad 03 y la propuesta inicial de la defensa deben fallar antes de implementarlas. Se verifican por separado. El flujo de CI del proyecto solo ejecuta el primer comando de validación tras instalar dependencias.

## Qué queda por medir

Las simulaciones locales permiten reproducir decisiones, comprobar condiciones y provocar fallos. No miden calidad de modelos, latencia real, conectividad con un servidor MCP ni permisos efectivos de una plataforma externa. El ejercicio de porcentajes propone una ampliación ficticia del contrato. No introduce esa funcionalidad en Cuentas claras.

Para comprobar el aprendizaje, conserva la [primera predicción](01.md) y registra tiempo, pistas y pruebas en el [cuaderno](cuaderno.md). Una semana después cambia pagador y orden en dos pasos separados. En la defensa usa un caso reservado que no hayas practicado. Si el mismo error se repite, identifica la condición que faltó y repite el ejercicio con datos nuevos. Los tiempos y umbrales de avance son orientativos hasta probar la ruta con alumnos.
