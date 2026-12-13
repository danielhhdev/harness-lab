# Harness Engineering · Auditoría de los siete volúmenes

**13 de diciembre de 2026** · [Versión estudiada](https://github.com/danielhhdev/harness-lab/tree/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion) · [Cobertura y límites](00-cobertura.md)

**Recomendación.** Conservar los siete manuales y cambiar el orden de la primera vuelta. Adelantar la comprobación de un cambio real a la coordinación de varios agentes. Usar Cuentas claras como caso común, con un contrato y una prueba de salida en cada etapa. Priorizar ocho correcciones de contenido y práctica de los volúmenes antes de ampliar el catálogo de herramientas.

[Empezar la sesión de 45 minutos](10-estudio.md) · [Ver las prioridades](12-backlog.md) · [Reproducir las pruebas](pruebas.md)

## Resultados que cambian el curso

1. **Los laboratorios son aprovechables.** Se ejecutaron 131 casos didácticos diferentes y, aparte, 13 pruebas del repositorio. V02–V04 contienen prácticas dentro de Markdown que conviene publicar también como archivos. Los tres ZIP no representan toda la parte práctica.
2. **Una prueba verde tiene un alcance concreto.** V02 puede perder un diagnóstico si npm emite un aviso. V03 acepta 3,5 como presupuesto y llega a cuatro intentos. V04 aplica una política de capas más extensa que la del proyecto actual.
3. **Dos ejemplos requieren corrección prioritaria.** El ejemplo MCP de V06 omite tres elementos exigidos por la revisión declarada. La figura 27 de V07 omite dos cambios de estado y dos repeticiones observadas. Se detallan la propuesta corregida y los casos de reproducción.
4. **El aprendizaje mejora si obliga a decidir.** Los siete volúmenes ya contienen preguntas y soluciones. Se han separado en 187 fichas con respuestas desplegables. La siguiente prueba de aprendizaje consiste en resolver el mismo problema con un dato modificado y defender la decisión sin consultar el manual.

## Informes y repaso

| Volumen | Valoración editorial | Prioridad de estudio | Autocorrección |
| --- | --- | --- | --- |
| [01 · Fundamentos](01.md) | 8,00/10 | Fijar reglas del reparto con casos límite | [15 preguntas](repaso-01.md) |
| [02 · Agent Harness](02.md) | 8,10/10 | Separar el resultado del cierre del turno | [20 preguntas](repaso-02.md) |
| [03 · Patrones y arquitecturas de agentes](03.md) | 7,90/10 | Probar presupuesto y dependencias | [24 preguntas](repaso-03.md) |
| [04 · Repository Harness](04.md) | 8,70/10 | Comparar la guarda simulada con la real | [24 preguntas](repaso-04.md) |
| [05 · Advanced Harness Engineering](05.md) | 8,60/10 | Decidir con incertidumbre y efectos persistentes | [36 preguntas](repaso-05.md) |
| [06 · Herramientas, frameworks y protocolos](06.md) | 7,85/10 | Verificar el protocolo antes de elegir tecnología | [36 preguntas](repaso-06.md) |
| [07 · AI Software Factory](07.md) | 8,40/10 | Deducir transiciones desde eventos | [32 preguntas](repaso-07.md) |

## Lectura del informe

| Documento | Para qué sirve |
|---|---|
| [00 · Inventario y rúbrica](00-cobertura.md) | Distinguir cobertura estructural, interpretación y validación efectiva. |
| [08 · Auditoría transversal](08-transversal.md) | Cruzar los tres roadmaps con la fase real de Cuentas claras. |
| [09 · Contraste externo](09-contraste.md) | Consultar fundamento técnico, fuentes oficiales e incidencias de acceso. |
| [10 · Método de estudio](10-estudio.md) | Probar una primera sesión y seguir la ruta de ocho semanas. |
| [11 · Temario propuesto](11-temario.md) | Consultar la secuencia de 35 capítulos y la defensa final. |
| [12 · Backlog](12-backlog.md) | Localizar 21 cambios de volumen y cinco acciones comunes con criterios de cierre. |
| [13 · Decisión editorial](13-decision.md) | Delimitar qué corregir ahora y cómo medir el piloto. |

Se han revisado los 17 archivos principales. Los registros trazan [728 encabezados](apartados.csv), [459 páginas](paginas.csv), [311 bloques](bloques.csv) y [174 direcciones externas](referencias.csv). La medición completa de estructura se complementa con lectura técnica por capítulo, inspección visual general y ampliación selectiva. Quedan fuera una certificación frase por frase, la ejecución de todas las herramientas externas y la prueba con alumnos. Los manuales originales se conservan.
