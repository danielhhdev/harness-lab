# 08 · Coherencia entre los dos harnesses, los manuales y el proyecto

[Resumen](README.md) · [Orden sugerido](10-estudio.md)

## Qué existe realmente

La [guía del laboratorio](../guia-del-laboratorio.md) sitúa la fase 0 integrada y la fase 1 en curso. El [diario](../../LAB.md) guarda pruebas anteriores. En el corte analizado la API expone salud y versión. El [dominio de saldos](../../src/domain/saldos.ts) ya calcula gastos, y [sus pruebas](../../test/saldos.test.ts) incluyen importes inválidos, participantes repetidos y 1000 casos generados. El [runner](../../tools/guards/run.mjs) aplica una única guarda, G-LAYERS. El [workflow](../../.github/workflows/check.yml) ejecuta npm ci y npm run check en PR hacia main y push a main.

**La primera práctica real que falta** puede ser G-SIZE o G-MONEY con fixture positivo y negativo, motivo exacto y registro. Recomiendo empezar por tamaño para aprender el circuito y seguir por dinero para comprobar sus límites semánticos. El dominio y la propiedad ya presentes sirven como base. No se debe dar por terminada la fase 1 hasta cubrir el alcance de las guardas y del hook.

## Diferencias que cambian la práctica

| Mismo nombre o idea | Diferencia observada | Cómo resolverla en el curso |
|---|---|---|
| G-SIZE | El roadmap de repositorio propone 400 líneas, el proyecto 300 y el simulador de V04 usa 5. | Mantener 5 en fixtures. Para la práctica de proyecto adoptar 300 solo como propuesta del roadmap y probar 300 y 301. Identificar dónde se decide el umbral. |
| G-BOUND y G-LAYERS | La denominación y amplitud cambian. La implementación actual cubre una parte de la política objetivo. | Usar ID, versión y pares de dependencias permitidas y prohibidas. Exigir una prueba por par. |
| Comando rápido | Los planes citan check:fast. El package.json auditado tiene check y cuatro pasos por separado. | Indicar el comando disponible en cada fase. No pedir al alumno que depure un script aún inexistente. |
| Plataformas | Los planes emplean GitLab, MR y en algunos fragmentos Node 22. Este repositorio utiliza PR, GitHub Actions y Node 24. | Camino principal con GitHub y Node 24. Añadir recuadro GitLab por mecanismo y condiciones, sin asumir equivalencia de permisos o planes. |
| Céntimos | El dominio admite cero. V06 utiliza como hipótesis que se prohíbe. El escenario de V07 acota entradas a dos miembros y cantidades pares positivas. | Colocar una ficha de alcance delante de cada ejemplo. Evitar convertir una hipótesis en un cambio de contrato. |
| Reparto | V01 y V05 plantean porcentajes. El dominio actual asume igualdad entre participantes con resto distribuido en orden. | Separar caso ya implementado, extensión propuesta y ejemplo de política. Los importes de prueba deben distinguirlos. |
| Autonomía | El roadmap de agente prioriza configurar un producto. V02 incluye además construir un runtime. | Ofrecer dos entradas y una tarea común. Medir acciones observadas y conservar límites. |
| Evidencia | Cuatro tests en una entrada histórica de LAB.md frente a trece hoy. | Conservar el histórico. Mostrar fecha, commit y comando junto a cada resultado. |

## Cruce completo de fases

Las filas proponen dónde estudiar y qué evidencia pedir. Un «pendiente» se refiere a lo que falta por demostrar en este repositorio. Las prácticas de los manuales pueden existir en paralelo.

| Agente | Lectura | Situación y evidencia de cierre |
| --- | --- | --- |
| 1 · Instrucciones | V02 6 y 11.13 | AGENTS.md y CLAUDE.md presentes. Repetir tarea en sesión limpia y comprobar ruta y comando. |
| 2 · Herramientas | V02 7, V06 28 | Sin paquete de herramienta propio en el árbol. Comparar activación adecuada y caso no relacionado. |
| 3 · Permisos | V02 4.8 y 11.13, V05 22 | Configuración parcial presente. Faltan pruebas del aislamiento real y del efecto observado. |
| 4 · Hooks | V02 8 y 11.13 | Falta el hook del proyecto. Probar verde, rojo y segundo rojo con límite. |
| 5 · Subagentes | V03 13 | Revisor de lectura pendiente. Ensayar un diff correcto y uno defectuoso con criterio previo. |
| 6 · Contexto | V02 9–10, V03 14.11 | LAB.md es un diario. Recuperar una sesión por estado y revisión sigue pendiente. |
| 7 · Sin interfaz | V05 23.3 y V07 34.2 | La CI actual solo valida. Probar invocación aislada con salida estructurada y tiempo límite. |
| 8 · Medición | V01 C3 y V05 24–26 | Hay una tarea de banco histórica. Falta comparar variantes con tareas emparejadas. |

| Repositorio | Lectura | Situación y evidencia de cierre |
| --- | --- | --- |
| 0 · Modelo mental | V01 3 y V04 15 | Dibujar una decisión local, una de CI y una del servidor con sus responsables. |
| 1 · Comando | V04 16 y 21.6 | Check funcional. Documentar la diferencia entre completo y rápido si se crea este último. |
| 2 · Guardas | V04 18 | G-LAYERS parcial. Tamaño, dinero y tests omitidos son objetivos posteriores o pendientes. |
| 3 · Registro | V04 19 y 21.8 | Dos fixtures reales para una regla. Falta exigir cobertura por registro y caducidad de excepciones. |
| 4 · Pipeline | V04 20.5 | Actions presente. Reproducir mismo veredicto sin trasladar literalmente el YAML de GitLab. |
| 5 · Servidor | V04 20.6 | Exigir evidencia del bloqueo de integración. No se infiere la política remota del archivo YAML. |
| 6 · Autoprotección | V04 15.12, V05 22 | Definir propietario de los controles y contrastar el origen confiable de la evidencia. |
| 7 · Preparado para agentes | V04 17 y 21 | Instrucciones presentes. Comprobar enlaces, scripts aplicables y comportamiento del hook. |
| 8 · Revisor | V03 13, V04 19.9 | Preparar canarios y ejemplos limpios. Medir aciertos y falsas alarmas. |
| 9 · Observabilidad | V05 25–27 | Ampliar el diario a coste, latencia, causa y tendencia por regla y versión. |

| Proyecto | Puente práctico | Criterio para avanzar |
| --- | --- | --- |
| 0 · Arranque | V01, V02 6 y V04 16 | Reproducir un test HTTP que pasa y describir el fallo histórico documentado. |
| 1 · Dominio | V04 18–19, V02 8 | Cerrar guardas y registro con testigos, conservar saldos y validar el hook. |
| 2 · Persistencia | V03 14, V04 20–21 | Añadir una migración nueva, proteger las ya integradas y demostrar el requisito de CI. |
| 3 · Protección | V05 22–23 | Justificar autoridad y caducidad con datos ficticios. Separar caminos denegados de fallos técnicos. |
| 4 · Autonomía | V02 11, V03 13, V07 33–34 | Llegar a una propuesta revisable sin conceder al agente autoridad de integración. |
| 5 · Evaluación | V05 24–27, V07 35 | Comparar configuraciones con misma base y verificador. Registrar también los fallos. |

## Repeticiones que conservaría

La repetición de validación es útil cuando cambia la pregunta. En V01 se distingue intención de resultado. En V02 se controla una acción. En V03 se decide si avanza una dependencia. En V04 se acepta un cambio concreto. En V05 se comparan muchas ejecuciones. En V06 se verifica un adaptador. En V07 se decide una transición con autoridad. Convertir esa secuencia en una tabla común evita volver a definir cada componente.

Centralizaría en V06 las opciones cambiantes de productos y las fechas de contraste. Mantendría en V02 el ejemplo mínimo y su prueba. En V03 conservaría la selección de topologías. En V07 remitiría a esa selección y pediría justificar la topología elegida. Para checkpoints, V02 conserva la recuperación de sesión, V05 demuestra continuidad de efectos y V07 coordina varios estados y responsables.
