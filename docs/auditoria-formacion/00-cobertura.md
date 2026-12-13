# 00 · Qué se ha comprobado

[Resumen](README.md) · [Pruebas](pruebas.md) · [Investigación](09-contraste.md)

Revisión del 13 de diciembre de 2026 sobre [esta versión](https://github.com/danielhhdev/harness-lab/tree/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion). Se comparó cada archivo descargado con el identificador de su blob Git. Ningún manual se ha sustituido.

## Censo comprobado

| Vol. | Capítulos | Epígrafes numerados | Encabezados totales | Páginas | Bloques | Mermaid | Preguntas | Archivos ZIP internos |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [V01](01.md) | 1–3 | 31 | 49 | 45 | 24 | 21 | 15 | 0 |
| [V02](02.md) | 4–11 | 105 | 131 | 65 | 54 | 24 | 20 | 0 |
| [V03](03.md) | 12–14 | 55 | 92 | 67 | 50 | 34 | 24 | 0 |
| [V04](04.md) | 15–21 | 93 | 120 | 79 | 58 | 31 | 24 | 0 |
| [V05](05.md) | 22–27 | 95 | 144 | 80 | 37 | 28 | 36 | 4 |
| [V06](06.md) | 28–31 | 42 | 105 | 65 | 43 | 26 | 36 | 4 |
| [V07](07.md) | 32–35 | 49 | 87 | 58 | 45 | 28 | 32 | 3 |

Los 470 epígrafes se identifican por capítulo y número. Los 728 encabezados totales incluyen esos epígrafes, títulos, subdivisiones, anexos, glosarios y referencias. Se excluyeron los falsos títulos dentro de bloques de código. Las 187 preguntas proceden de los repasos R1–R3 y los cuestionarios finales. Los ejercicios abiertos y preguntas retóricas quedan fuera de ese recuento.

## Cómo usar los registros

- [Apartados](apartados.csv) recorre los siete Markdown completos. Cada fila va desde el título hasta el siguiente encabezado de cualquier nivel. Las líneas apuntan al commit estudiado. Los recuentos en bruto incluyen código y marcas de formato. La página es la que concentra más coincidencias de texto y puede corresponder al índice o a una continuación.
- [Páginas](paginas.csv) recoge las 459 páginas. Se revisó la composición de todas en hojas de miniaturas y se ampliaron páginas seleccionadas. La medición toma el texto interior, sin los 40 puntos superiores ni los 38 inferiores. Un valor negativo respecto al borde indica espacio disponible. Se examinó el límite derecho del texto extraíble, que no permite descartar todas las colisiones gráficas.
- [Bloques](bloques.csv) distingue 311 bloques por lenguaje, posición y alcance de validación. 192 diagramas pasaron el analizador de Mermaid 12.4.1. El resultado demuestra que se pueden analizar, sin garantizar legibilidad o fidelidad al programa.
- [Referencias](referencias.csv) recoge las 174 direcciones externas distintas con todas sus apariciones. Se verificó que cada PDF contuviera las mismas direcciones de su Markdown. La apertura se distingue del contraste de una afirmación.
- [Pruebas y reproducciones](pruebas.md) distingue suites, demostraciones y ensayos añadidos. Los ZIP 5 y 6 incluyen README, implementación, pruebas y test-results.txt. El 7 incluye README, implementación y pruebas. Los resultados se obtuvieron volviendo a ejecutar las suites.

## Comparación editorial

Se normalizaron acentos, signos y espacios en los textos extraídos. En el Markdown se excluyeron bloques de código y destinos de enlaces. Se buscaron fragmentos de 20 caracteres alfanuméricos cada ocho posiciones. De 2510 líneas de cuerpo con al menos 65 caracteres normalizados, 2362 tenían todos sus fragmentos muestreados en el PDF y 2454 superaron el 90 %. No es un porcentaje de exactitud técnica. Las coincidencias no garantizan orden, signos, tablas o código idénticos.

Solo dos líneas largas bajaron del 55 %. V04 L31 cambia la redacción del pie de la figura 1 en p. 2. V07 L42 resume unos anexos que el índice del PDF enumera por separado. Ambos son cambios de edición. En los ZIP 5 y 6 coinciden los cuatro módulos Python con el Markdown tras retirar espacios de inicio y final. V07 reproduce extractos del ZIP. Se recomienda una sola fuente de código y generación de fragmentos para conservar la paridad.

Se comprobaron las 71 referencias a anclas del índice de los Markdown con enlaces propios. V04, V06 y V07 tienen cero enlaces internos de ese tipo. Los siete PDF tienen marcadores. Las páginas señaladas por texto interior inferior a 7,1 pt son V02 pp. 2, 10, 12, 33, 51 y 59, V03 pp. 24 y 59 y V07 p. 48. Es un umbral de revisión propuesto. El mínimo de V03 p. 59 aconseja ampliar la figura antes de imprimir. No se hallaron duplicados literales entre las líneas largas de prosa normalizada de 90 caracteres o más. Los solapamientos relevantes son conceptuales.

## Rúbrica que se ha aplicado

| Dimensión | Peso | V01 | V02 | V03 | V04 | V05 | V06 | V07 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rigor | 15 % | 9 | 9 | 8 | 9 | 9 | 8 | 8 |
| Profundidad | 15 % | 8 | 9 | 9 | 9 | 9 | 9 | 9 |
| Actualidad | 10 % | 8 | 8 | 8 | 9 | 9 | 8 | 8 |
| Claridad | 10 % | 9 | 8 | 8 | 9 | 8 | 8 | 9 |
| Método de estudio | 15 % | 8 | 7 | 7 | 8 | 8 | 7 | 8 |
| Práctica | 15 % | 6 | 8 | 8 | 9 | 9 | 7 | 9 |
| Progresión | 5 % | 9 | 7 | 7 | 8 | 7 | 7 | 8 |
| Evaluación | 5 % | 7 | 8 | 8 | 8 | 9 | 8 | 7 |
| Edición | 5 % | 9 | 7 | 7 | 8 | 8 | 8 | 8 |
| Aplicación profesional | 5 % | 8 | 9 | 8 | 9 | 9 | 9 | 9 |
| Ponderación | 100 % | 8,00 | 8,10 | 7,90 | 8,70 | 8,60 | 7,85 | 8,40 |

En cada dimensión, 0 indica ausencia, 3 mención, 5 explicación utilizable con ayuda, 7 desarrollo suficiente con brechas, 9 aplicación sólida y contrastada dentro del alcance y 10 dominio demostrado también en transferencia independiente. Se usan valores intermedios. El total es la suma de nota por peso dividida por cien. Las cifras sirven para ordenar trabajo editorial y son valoraciones de un único revisor. No proceden de resultados con una cohorte. Diferencias pequeñas carecen de significado estadístico.

## Límite de la revisión

Se procesó el contenido completo para el inventario, las comprobaciones estructurales y la concordancia. Hay juicio técnico y didáctico por capítulo, con revisión detallada de los contratos, ejercicios y pasajes citados. El registro no equivale a una segunda lectura humana línea por línea ni a certificar individualmente cada frase, traducción, solución y flecha. Las prácticas con cuentas, servicios externos, políticas reales y credenciales siguen sin verificación en vivo. Los tres roadmaps se contrastaron como planes de aprendizaje y se mantienen fuera del repositorio.
