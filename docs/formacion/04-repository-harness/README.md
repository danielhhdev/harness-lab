# Harness Engineering — Volumen 04: Repository Harness

> Harness Lab · Edición 2.0 · 13 de diciembre de 2026

[Ruta de estudio](../README.md) · [PDF](Harness_Engineering_Volumen_04_Repository_Harness.pdf) · [Unidad 02](../v2/02.md) · [Unidad 04](../v2/04.md) · [Repaso](../../auditoria-formacion/repaso-04.md) · [Laboratorio ZIP](Harness_Engineering_Volumen_04_Laboratorio.zip)

**Cómo utilizar esta edición.** Escribe una primera respuesta a la pregunta de cada capítulo. Busca después el caso resuelto y contrasta tu criterio con el de la práctica. [Guía de ejecución](../v2/practicas/README.md) · [Cuaderno](../v2/cuaderno.md).

## Guía de estudio

En los tres primeros volúmenes hemos estudiado el modelo, su runtime y las formas de coordinar agentes. Ahora cambia la frontera de confianza: ¿qué condiciones debe satisfacer el resultado de cualquier ejecutor antes de formar parte del repositorio? El harness de agente ayuda a producir cambios válidos; el harness de repositorio establece las condiciones de aceptación y obtiene evidencia independiente de que se cumplen. Es una forma de ingeniería de software verificable, no un producto específico ni una colección de instrucciones para una IA.

**Objetivos.** Al finalizar podrás diseñar un repositorio legible para agentes, distinguir una recomendación de un control, traducir invariantes en guardas comprobables, construir un runner con selftests y excepciones, diseñar una CI reproducible, proteger el propio harness y evaluar el efecto de sus reglas. Aprenderás a razonar sobre la diferencia entre ejecutar un check, publicar un resultado y hacer que ese resultado condicione la integración.

**Ruta.** Los capítulos 15 y 16 proporcionan el modelo mental y las capas; el 17 trata el conocimiento; el 18 diseña reglas ejecutables; el 19 verifica las reglas; el 20 establece la autoridad de integración; el 21 construye el sistema completo. El apéndice contiene un mini-harness reproducible en JavaScript y un conjunto de pruebas. Los ejemplos de Cuentas claras utilizan el dominio del roadmap del proyecto; no representan una auditoría de la implementación actual. Las herramientas de producción se estudian como alternativas, no como requisitos obligatorios.

**Criterio editorial.** La separación Agent Harness / Repository Harness procede del esquema de estudio de Harness Lab (L1–L3). El término repository harness es una denominación de trabajo: no existe una API ni una clasificación normativa universal. Las referencias [R1]–[R24] documentan prácticas y conceptos actuales; los diagramas, reglas G-*, decisiones de diseño y ejemplos son elaboraciones didácticas. Los trabajos de diciembre de 2026 citados son preprints, no garantías de resultados universales. Los nombres de opciones de plataforma y su disponibilidad dependen del plan, versión y organización. Consulta la documentación enlazada antes de activar controles.

```mermaid
flowchart TD
A["Issue y criterios de aceptación"]
B["Agente o persona: cambio candidato"]
C["Feedback local y guardas"]
D["CI: evidencia del commit"]
E["Servidor: política de integración"]
F["Main y monitorización"]
A --> B
B --> C
C --> D
D --> E
E --> F
C --> B
```

*Figura 1. Del objetivo al cambio aceptado; ninguna etapa sustituye a la siguiente.*

## Índice de capítulos

- [15. Fundamentos del harness de repositorio](#15-fundamentos-del-harness-de-repositorio)
- [16. Arquitectura de un harness de repositorio](#16-arquitectura-de-un-harness-de-repositorio)
- [17. Contexto y conocimiento del repositorio](#17-contexto-y-conocimiento-del-repositorio)
- [18. Guardas y restricciones arquitectónicas](#18-guardas-y-restricciones-arquitectónicas)
- [19. Testing del propio harness](#19-testing-del-propio-harness)
- [20. CI/CD y protección del repositorio](#20-cicd-y-protección-del-repositorio)
- [21. Construcción de un harness de repositorio](#21-construcción-de-un-harness-de-repositorio)
- [Anexo A. Laboratorio ejecutable: un Repository Harness mínimo](#anexo-a-laboratorio-ejecutable-un-repository-harness-mínimo)
- [Anexo B. Caso integrado: de una issue a una PR aceptable](#anexo-b-caso-integrado-de-una-issue-a-una-pr-aceptable)
- [Anexo C. Preguntas de autoevaluación](#anexo-c-preguntas-de-autoevaluación)
- [Anexo D. Glosario técnico](#anexo-d-glosario-técnico)
- [Bibliografía y referencias](#bibliografía-y-referencias)

# 15. Fundamentos del harness de repositorio

**¿Cuántos controles tienes si el editor, el agente y la CI invocan la misma guarda?** [Unidad 02](../v2/02.md) · [Caso resuelto](#caso-15)

## 15.1. Qué es un Repository Harness

El **harness de repositorio** reúne los mecanismos que orientan el trabajo y permiten decidir qué cambios pueden incorporarse. Una parte se versiona con el proyecto, por ejemplo las instrucciones, los scripts y las pruebas. Otra reside fuera del árbol de archivos, como la identidad de la CI y las reglas de integración del servidor. Para averiguar qué propiedad está garantizada hay que seguir la cadena desde la entrada que inspecciona el comprobador hasta la decisión que consume su resultado.

Imagina que un agente recibe «añade un endpoint para consultar gastos». Puede conocer el framework y aun así violar una regla de capas, usar decimales para representar dinero o dejar una autorización incompleta. Un harness proporciona referencias sobre cómo se construyen endpoints y, además, comprueba los resultados contra reglas independientes. En un flujo de integración, la decisión del modelo es una propuesta, nunca el único certificado de calidad.

**Modelo mental:** el repositorio es un espacio de trabajo; el harness es el entorno de orientación y aceptación. Un linter aislado es una pieza, no todo el sistema. El caso publicado por OpenAI en febrero de 2026 muestra la utilidad de organizar conocimiento, restricciones estructurales y observación para el desarrollo asistido por agentes [R1]. No debe interpretarse como una receta de autonomía ilimitada.

## 15.2. Objetivos y responsabilidades

El objetivo operativo es reducir el coste de llegar a un cambio correcto y prevenir que una modificación inadmisible alcance una rama protegida. Estos objetivos deben traducirse en resultados: coherencia arquitectónica, funcionalidad, seguridad, reproducibilidad y trazabilidad. No es suficiente medir número de reglas, porcentaje de código generado o número de ejecuciones exitosas.

| Responsabilidad | Pregunta que responde | Evidencia típica |
|---|---|---|
| Orientar | ¿Dónde y cómo debo realizar el cambio? | Mapa de código, ADR, ejemplos |
| Verificar | ¿Se cumplen invariantes y contratos? | Tests, informes de guardas |
| Aplicar política | ¿Es admisible integrar esta versión? | Checks requeridos, aprobación vigente |
| Explicar | ¿Por qué falló y qué debe corregirse? | Diagnóstico estructurado |
| Aprender | ¿Qué regla evita retrabajo y cuál estorba? | Historial de fallos y excepciones |

Un responsable de producto define comportamiento; arquitectura define límites; seguridad define riesgos y políticas; plataforma gestiona identidad y CI; los ejecutores producen cambios. La misma persona puede desempeñar varios roles en un laboratorio, pero las capacidades deben seguir separadas. Un agente que implementa no debería controlar por sí solo las condiciones de admisión.

## 15.3. Diferencias respecto al harness de agente

El Agent Harness gobierna una ejecución concreta: contexto, modelo, herramientas, permisos, sandbox y bucle de trabajo. El Repository Harness gobierna un cambio candidato con independencia de quién lo haya producido. Un hook de finalización puede pedir al agente que ejecute `npm run check`; eso mejora la interacción, pero no demuestra que otro agente, una persona o una llamada a la API de Git hayan respetado el hook. Una política externa puede exigir que el mismo check se ejecute en CI antes de la integración.

```mermaid
flowchart TD
A["Agent Harness: contexto, herramientas y permisos"]
B["Agente propone un diff"]
H["Persona u otro ejecutor propone un diff"]
C["Repository Harness: scripts y pruebas"]
D["CI independiente"]
E["Política de integración del servidor"]
A --> B
B --> C
H --> C
C --> D
D --> E
```

| Dimensión | Agent Harness | Repository Harness |
|---|---|---|
| Unidad | Sesión o tarea | Commit / PR / resultado de merge |
| Foco | Cómo se actúa | Qué se acepta |
| Autoridad | Runtime y políticas de acción | CI y reglas de integración |
| Ejemplo | Denegar escritura fuera del workspace | Rechazar dependencia de dominio a infraestructura |
| Fallo | Acción no permitida, tarea bloqueada | Evidencia inválida o integración rechazada |

El estudio de runtimes [R3] aporta contexto sobre esa separación de responsabilidades. `AGENTS.md` se sitúa en la frontera: vive en el repositorio y el runtime lo consume. La propiedad importante es quién lo aplica, no dónde se encuentra. Un sandbox no acredita corrección funcional y una prueba de integración no limita el acceso a secretos durante la ejecución.

## 15.4. El repositorio como fuente de verdad

Para que otro agente pueda retomar una tarea, el estado persistente debe poder reconstruirse sin conversaciones privadas. Código, tests, contratos, migraciones y decisiones versionadas deben describir una revisión concreta. Una rama no es el estado de producción: un despliegue tiene su propia evidencia. Una wiki corporativa puede contener el requisito vigente y un gestor de incidencias puede contener la aprobación, por lo que la fuente de verdad no tiene por qué ser un único sistema.

Diseña un mapa de autoridad: el contrato publicado manda sobre un ejemplo desactualizado; la versión de un ADR aceptado explica la intención de una frontera; la configuración efectiva del servidor manda sobre el README que dice «la rama está protegida». Usa enlaces a revisiones identificables, fecha de consulta y dueño. Si dos documentos se contradicen, no permitas que el agente elija el más conveniente: marca el conflicto y escálalo.

En Cuentas claras, el modelo de reparto debe aparecer en una especificación versionada. La prueba de que una cantidad de 1000 céntimos repartida entre tres personas no pierde dinero se deriva de esa especificación. Una modificación que altera simultáneamente el test y la regla requiere distinguir evolución legítima de pérdida accidental del contrato.

## 15.5. Agent Legibility: legibilidad para agentes

Legibilidad no significa repetir toda la documentación en un prompt. Significa que un agente puede localizar lo relevante, ejecutar acciones previsibles y entender su resultado con un coste razonable. Ejemplos: comandos estables, directorios con responsabilidades claras, contratos localizables, diagnósticos que mencionan la regla y su ubicación, tests de comportamiento, entornos que arrancan sin conocimiento tácito. El conocimiento se descubre progresivamente: un índice pequeño apunta a páginas más concretas.

```mermaid
flowchart TD
A["AGENTS.md: mapa y comandos"]
B["ARCHITECTURE.md: fronteras"]
C["docs/specs: comportamiento"]
D["docs/adr: decisiones"]
E["Tests y código de referencia"]
A --> B
A --> C
A --> D
B --> E
C --> E
```

Un documento gigantesco y siempre inyectado puede desplazar contexto útil. Divide por ámbito, usa nombres buscables y evita duplicar requisitos. Diseña los resultados de herramientas para que un agente pueda obtener un subconjunto de logs sin leer miles de líneas. Los mismos cambios suelen ayudar a nuevos desarrolladores humanos.

**Cómo medirlo:** ejecuta tareas con sesiones limpias y cuenta exploraciones fallidas, comandos incorrectos y veces que fue necesario aclarar una convención. Compara antes y después manteniendo modelo, tarea y punto de partida constantes. El efecto debe demostrarse, no suponerse por tener más documentación.

## 15.6. Arquitecturas preparadas para agentes

Una arquitectura agent-friendly es una arquitectura que hace explícitas sus decisiones y ofrece unidades de cambio con límites comprobables. No obliga a usar microservicios, arquitectura hexagonal o un lenguaje concreto. Una aplicación modular con un dominio puro puede ser más fácil de verificar que una red de servicios que exige reconstruir un entorno distribuido para cada modificación.

En un modelo de puertos y adaptadores, el dominio no depende del framework ni de la persistencia. Los casos de uso invocan puertos; infraestructura implementa los puertos; la composición conecta las piezas. Es más fácil producir un test puro de cálculo de saldos que arrancar un servidor y una base de datos para cada combinación de gastos.

```mermaid
flowchart TD
H["HTTP: entrada y validación"]
A["Aplicación: casos de uso y puertos"]
D["Dominio: reglas e invariantes"]
I["Infraestructura: adaptadores"]
M["Composition root"]
H --> A
A --> D
I --> A
I --> D
M --> H
M --> I
```

*Las flechas son dependencias de código permitidas en este ejemplo, no llamadas de ejecución. La composición puede conocer todos los módulos.*

No fuerces todas las aplicaciones a tener las mismas capas. El harness debe reflejar la arquitectura acordada y su evolución. La granularidad se elige con criterio: demasiados módulos generan saltos de contexto y dificultad para entender cambios pequeños; módulos monolíticos generan diffs grandes y verificación costosa.

## 15.7. Controles frente a ayudas

La diferencia es de autoridad, no de tecnología. Una ayuda facilita el comportamiento correcto, pero un ejecutor puede omitirla. Un control aplica una condición dentro de una frontera de confianza de modo que no se pueda eludir por la vía autorizada sin una acción explícita de alguien con permisos especiales. Aun un control del servidor tiene administradores y excepciones posibles: el objetivo es limitar, auditar y separar esas capacidades.

| Mecanismo | Qué hace | Naturaleza habitual |
|---|---|---|
| README / AGENTS.md | Orienta | Ayuda |
| Pre-commit | Comprueba antes de crear commit | Ayuda local |
| Hook del agente | Interrumpe una acción dentro de ese runtime | Control de sesión, no del repositorio |
| Check de CI no requerido | Publica información | Ayuda / evidencia |
| Check requerido de fuente confiable | Condiciona merge | Control, si no es manipulable |
| Revisión humana exigida | Condiciona merge a revisión válida | Control de proceso |

La prueba práctica es intentar omitir la capa en un repositorio desechable y observar qué ocurre. Si el commit se puede integrar pese al incumplimiento, no se ha demostrado una barrera de admisión. Un job con salida cero por error es una comprobación defectuosa aunque su nombre esté en una lista de checks requeridos.

<a id="caso-15"></a>

### De un aviso rápido a una condición de integración

Hay varias oportunidades de detectar el defecto y un solo algoritmo de detección. El editor reduce el tiempo hasta el primer aviso. El agente puede corregirlo durante la sesión. La CI vuelve a comprobar la revisión en un entorno compartido. La política del servidor decide si se admite una revisión con resultado ausente o desfavorable.

Prueba dos fallos diferentes. En el primero, omite la ejecución local de una práctica de laboratorio. Una validación independiente sobre el candidato puede recuperar la evidencia. En el segundo, imagina que el algoritmo devuelve siempre una lista vacía. Todas las invocaciones del mismo algoritmo podrían aprobar la infracción. Necesitas entonces una prueba conocida que exija un rechazo concreto.

**Principio de diseño.** Para evaluar la redundancia, enumera qué causa de fallo puede dejar inoperantes a todos los controles simultáneamente. Un segundo punto de ejecución aporta valor incluso con el mismo código, aunque comparte los defectos del detector.

## 15.8. Reglas deterministas frente a probabilísticas

Una regla determinista debería devolver el mismo veredicto para las mismas entradas y versión de herramienta. El test de una suma, el análisis de dependencias y la comprobación de una ruta son ejemplos. El determinismo no implica ausencia de errores: el analizador puede tener limitaciones o la regla puede representar mal el requisito. Una regla puede depender del tiempo o de datos externos; se hace reproducible suministrando una fecha o un snapshot de entradas.

Una evaluación probabilística, como una revisión por LLM, aporta juicio sobre calidad de un diseño o adecuación de un cambio a una tarea, pero su respuesta puede variar. No debe decidir automáticamente por sí sola que un contrato de autorización se cumple. Separa diagnóstico de decisión: el revisor devuelve hallazgos con ubicación, evidencia y severidad; un test reproduce el defecto cuando es posible; la política y los revisores responsables deciden qué bloquea.

**Regla de diseño:** automatiza de manera determinista las restricciones que sabes formalizar. Usa IA para descubrir casos no formalizados y convertirlos en pruebas. Reserva juicio humano para ambigüedades, cambios de contrato y riesgo residual. La revisión de un agente puede ayudar incluso cuando el pipeline está en verde, pero no reemplaza las pruebas.

## 15.9. Shift-Left Testing y feedback temprano

Shift-left desplaza comprobaciones hacia el momento en que se introduce el cambio. Si una importación inválida se detecta al editar el fichero, la corrección cuesta menos que descubrirla después de un pipeline largo. El feedback temprano no tiene por qué ser completo: usa un subconjunto rápido y mantén una validación de aceptación más fuerte.

```mermaid
flowchart TD
A["Editar fichero"]
B["Formato, tipos y guardas rápidas"]
C["Commit y PR"]
D["Suite completa y análisis"]
E["Merge y vigilancia"]
A --> B
B --> C
C --> D
D --> E
B --> A
D --> A
```

Una ejecución rápida sobre archivos cambiados es apropiada para reglas locales. Una regla de ciclos necesita el grafo completo o un algoritmo incremental correcto; no basta con mirar dos archivos del diff. Una suite parcial no debe presentarse como veredicto global. El feedback rápido tiene que ser útil: indica el error concreto, si fue una violación o un fallo de infraestructura, y una forma de reproducirlo.

Mide tiempo hasta el primer diagnóstico útil y duración p50/p95. Si el equipo ignora checks locales porque tardan demasiado, revisa su alcance. Una mejora razonable de velocidad no consiste en eliminar la comprobación de aceptación.

## 15.10. Defense in Depth

La defensa en profundidad distribuye controles complementarios entre capas que no dependen de la misma decisión o credencial. Si el agente omite el hook, la CI vuelve a comprobar; si la CI detecta un secreto, la protección de push puede haber evitado que entrara en historial; si el candidato modifica la CI, una política externa o un revisor responsable debe impedir que rebaje su propia verificación.

```mermaid
flowchart TD
A["Agente: mínimo privilegio"]
B["Workspace: aislamiento"]
C["Repositorio: reglas ejecutables"]
D["CI confiable: evidencia"]
E["Servidor: reglas y aprobaciones"]
F["Producción: identidad y observación"]
A --> B
B --> C
C --> D
D --> E
E --> F
```

No cuentes dos controles independientes si ambos ejecutan el mismo script alterable por el candidato o comparten un token administrador. La redundancia de ejecución mejora disponibilidad y feedback, pero no necesariamente integridad. Identifica los fallos comunes: permisos excesivos, runner compartido, misma dependencia vulnerable, configuración modificable, revisor que acepta instrucciones contenidas en el diff.

En un proyecto pequeño, una defensa proporcionada puede ser tests versionados, CI con permisos limitados, PR obligatorio y revisión independiente de ficheros críticos. En un entorno regulado pueden ser necesarios workflows externos, evidencia firmada y segregación de funciones. La madurez depende del riesgo, no del número de cajas dibujadas.

## 15.11. Fail Open frente a Fail Closed

Fail open significa permitir continuar si un mecanismo no puede decidir. Fail closed significa denegar la transición protegida cuando no existe evidencia suficiente. Para un control de admisión, conviene representar al menos tres estados: `PASS`, `VIOLATION` y `ERROR`. No es igual encontrar una violación que no poder leer el informe del analizador; ambos pueden bloquear el merge, pero requieren acciones distintas.

| Situación | Estado | Acción |
|---|---|---|
| Analizador completo, cero hallazgos bloqueantes | PASS | Continuar si el resto cumple |
| Import prohibido detectado | VIOLATION | Corregir el cambio |
| Timeout, esquema inválido o reporte ausente | ERROR | Reparar infraestructura / reintentar |
| Revisor informativo no disponible | NO_EVIDENCE | Avisar; no fingir una revisión |

Una política puede permitir una excepción temporal aprobada para una vulnerabilidad conocida con compensación; eso no es aceptar silenciosamente un error de infraestructura. Se documenta el alcance, dueño, caducidad y justificación. No reintentes violaciones deterministas sin cambios: el reintento automático está pensado para fallos transitorios. En un control crítico, un informe vacío que nunca se generó no equivale a cero hallazgos.

## 15.12. Autoprotección del harness

La pregunta más difícil es quién verifica al verificador. Si un agente puede editar tests, scripts, configuración y workflows y luego su cambio se verifica con esos mismos archivos, el resultado puede ser verde aunque la protección haya desaparecido. OWASP clasifica la modificación maliciosa del proceso de build como Poisoned Pipeline Execution [R4]. El problema existe también sin mala intención: un agente que busca resolver un fallo puede alterar su condición de éxito.

La solución tiene niveles. Primero, identifica la superficie crítica y limita la capacidad de escritura del agente. Segundo, exige revisión específica de archivos y dependencias que implementan controles. Tercero, mueve los controles de mayor criticidad a una frontera externa que la rama candidata no pueda alterar. Cuarto, prueba esa frontera con sondas y vigila cambios de configuración. Protege igualmente el mecanismo de excepciones y la identidad que puede publicar el check.

```mermaid
flowchart TD
A["PR candidato"]
B["Código y configuración modificables"]
C["Check local al candidato"]
D["Política / verificador confiable externo"]
E["Servidor decide admisión"]
A --> B
B --> C
A --> D
C --> E
D --> E
```

El verificador externo no debe ejecutar scripts no confiables con sus credenciales privilegiadas. La separación de código de verificación y código bajo prueba debe mantenerse también en el runner. El objetivo no es que el harness sea inmutable para siempre: es que se pueda evolucionar mediante un procedimiento más exigente que el que regula.

> Repaso del capítulo 15. Explica qué parte de un hook es control y qué parte es ayuda; por qué el repositorio no puede autodeclararse seguro; y qué autoridad permite pasar de una evidencia a una integración.

# 16. Arquitectura de un harness de repositorio

**Una tarea falla durante la comprobación de tipos. Al abrir el informe tampoco ves infracciones de arquitectura. ¿Pasaron las guardas?** [Unidad 02](../v2/02.md) · [Caso resuelto](#caso-16)

## 16.1. Capa de conocimiento e instrucciones

La capa de conocimiento debe permitir que una persona o un agente lleguen desde una petición de negocio hasta una prueba concreta. Ante «cambia el reparto», el lector necesita localizar el dominio, encontrar un ejemplo parecido, descubrir qué restricciones se aplican a esa ruta y ejecutar la validación. Una buena prueba de esta capa consiste en dar una tarea pequeña a alguien que acaba de abrir el repositorio y anotar qué decisiones tuvo que adivinar.

Elige documentos con responsabilidades distintas: `AGENTS.md` como entrada, `ARCHITECTURE.md` como mapa de límites, `docs/specs/` para contratos, `docs/adr/` para motivos y `README.md` para puesta en marcha. Evita múltiples instrucciones divergentes. Las políticas efectivas no deben duplicarse manualmente en veinte documentos; referencia un ID de regla y su registro. Usa validaciones de enlaces y un dueño por área.

El límite de esta capa es fundamental: el texto orienta, no certifica que se haya obedecido. Cada regla crítica debe tener una medida ejecutable o un procedimiento de revisión. Si falta, documenta el riesgo residual en lugar de declararla automatizada. El capítulo 17 desarrolla la organización del conocimiento.

## 16.2. Capa de herramientas de desarrollo

Las herramientas convierten una intención en acciones reproducibles: compilador, gestor de paquetes, formateador, linter, generadores, entorno de desarrollo y comandos de inspección. Una entrada como `npm ci` o `./mvnw verify` evita que un agente invente un procedimiento nuevo en cada tarea. Los wrappers reducen la necesidad de conocer detalles internos, pero deben ser transparentes y fáciles de depurar.

| Herramienta | Node / TypeScript | Java / Spring |
|---|---|---|
| Build y dependencias | npm con lockfile | Maven Wrapper, versiones explícitas |
| Estilo y análisis | ESLint, Prettier, tsc | Checkstyle, Spotless, SpotBugs |
| Arquitectura | dependency-cruiser | ArchUnit |
| Tests | Vitest, fast-check | JUnit, jqwik, Testcontainers |

Fija la versión de runtime y dependencias relevantes; usa cachés basadas en lockfile y no conviertas una caché en autoridad. No instales herramientas automáticamente desde código externo sin verificar origen. Un comando de ayuda puede ofrecer `--help`, pero los parámetros no deberían habilitar omitir checks críticos cuando lo usa la CI. Distingue versión exacta probada de una versión mínima soportada.

## 16.3. Capa de validación local

Es la interfaz rápida hacia la verificación. Puede ofrecer un `check:fast` orientado a edición y un `check` completo. Un runner organiza los pasos, captura resultados y devuelve código distinto de cero cuando corresponde. La lógica vive en scripts versionados, no en comandos distintos para cada desarrollador o proveedor de CI.

```mermaid
flowchart TD
A["npm run check:fast"]
B["Lint y tipos relevantes"]
C["Guardas de bajo coste"]
D["Resumen y diagnóstico"]
E["npm run check"]
F["Tests completos y selftests"]
A --> B
B --> C
C --> D
E --> B
E --> F
F --> D
```

Define el contrato del comando: entradas, archivos inspeccionados, base Git cuando proceda, versión de herramientas, salida humana y máquina, y código de salida. Para reglas incrementales, una base desconocida debe impedir afirmar cobertura completa. La CI puede utilizar un modo explícito de snapshot completo para evitar errores de diff. La ejecución local puede omitir una comprobación externa con aviso, pero el resultado debe decirlo.

No conviertas el hook en un sistema de validación diferente. El hook llama al mismo comando; si tarda demasiado, reduce el alcance local sin alterar el contrato del pipeline. No permitas que la supresión de un hook cambie la condición de merge.

## 16.4. Capa de guardas arquitectónicas

Las guardas son funciones o adaptadores que comprueban propiedades. Reciben datos conocidos: grafo de dependencias, AST, manifiesto, diff o informe. Devuelven violaciones estructuradas. Un runner agrega los veredictos y decide cómo presentar el resultado. Una política superior establece cuáles son bloqueantes.

Por ejemplo, `G-LAYERS` detecta dependencias prohibidas de dominio a infraestructura. Un test unitario de una regla valida su lógica sobre un grafo de entrada, pero también se necesita comprobar que el adaptador realmente extrae dependencias del código. Una regla perfecta sobre un grafo vacío es inútil si la herramienta de extracción no funcionó.

**Contrato de salida sugerido:** `rule_id`, `code`, `path`, `line` cuando existe, `severity`, `message`, `remediation`, `policy_version`, `status`. No mezcles datos secretos en los diagnósticos. Limita la salida y conserva los detalles en un artefacto con acceso adecuado. Las guardas se registran con dueño, motivo, fixture positivo y negativo; si una se retira, la decisión queda registrada. El capítulo 18 desarrolla familias de guardas.

## 16.5. Capa de testing

El testing prueba comportamiento, no solamente estructura. Las guardas de capas no detectan una fórmula incorrecta; las pruebas funcionales no necesariamente detectan un ciclo arquitectónico. Combina tests unitarios, integración, contratos, propiedades y, cuando corresponda, pruebas de seguridad o end-to-end. Haz que cada caso de aceptación crítico tenga evidencia concreta.

Para Cuentas claras: un test unitario comprueba redondeo en céntimos; un test de propiedades verifica conservación de saldo; una prueba de integración comprueba la transacción de escritura; un test HTTP comprueba que un usuario no autorizado recibe 403; una prueba de persistencia verifica que no se borró ningún gasto tras la petición denegada. La última evidencia es importante: el código podría devolver el status correcto después de borrar el dato.

No confundas cobertura de líneas con cumplimiento de contratos. La suite debería demostrar efectos observables y casos negativos. Si un test falla tras un cambio, primero determina si se modificó legítimamente el contrato. No borres el test para conseguir verde. Las pruebas que definen condiciones críticas pueden requerir propiedad y revisión especial.

## 16.6. Capa de integración continua

CI es la ejecución automatizada de checks en un entorno controlado y asociada a una revisión. Tiene que materializar entradas, instalar dependencias, ejecutar verificaciones, publicar evidencia y devolver un resultado que el servidor pueda consumir. El pipeline debe ser comprensible, con jobs de responsabilidades concretas y errores atribuibles.

```mermaid
flowchart TD
A["Evento PR / resultado de merge"]
B["Checkout de revisión identificada"]
C["Preflight"]
D["Build, lint y tests"]
E["Guardas y selftests"]
F["Seguridad y contratos"]
G["Gate agregado y artefactos"]
A --> B
B --> C
C --> D
C --> E
C --> F
D --> G
E --> G
F --> G
```

Separa las comprobaciones sin necesidad de credenciales de las operaciones privilegiadas. El código de una PR puede ejecutar código durante la instalación y las pruebas; trátalo como no confiable. Da al runner el menor acceso posible y usa aislamiento adecuado. Identifica si verificas el head, el merge simulado o el merge-group. Un check de un commit previo no acredita una versión posterior. La CI puede ser verde por diseño defectuoso del workflow: jobs omitidos, `continue-on-error` o estado publicado por una fuente incorrecta. El capítulo 20 examina cómo cerrarlo.

## 16.7. Capa de protección del repositorio

El servidor Git proporciona una frontera que no depende del proceso local del ejecutor. Protege ramas y tags, limita quién puede hacer push, exige PR y establece condiciones de aceptación. En GitHub los mecanismos principales son branch protection y rulesets [R5, R6]; GitLab ofrece protected branches, merge checks y políticas de aprobación y pipeline según plan [R10, R11].

La configuración debe incluir el tratamiento de actores de bypass, cuentas de servicio, administradores y bots. Una regla puede estar en modo evaluación en lugar de enforcement; una aprobación puede quedar obsoleta al aparecer otro commit. No interpretes una captura de pantalla como prueba de que la política aplica al caso: realiza una sonda controlada con una identidad de pruebas.

Una protección del servidor garantiza condiciones configuradas, no que todos los requisitos funcionales estén representados. Si no existe test sobre el comportamiento de borrado, una rama protegida no inventa ese test. Por ello la arquitectura exige coherencia entre el modelo de amenazas, las guardas y las políticas de admisión.

## 16.8. Capa de revisión

La revisión inspecciona el cambio en relación con su objetivo y las restricciones que no se han formalizado. Puede incluir análisis automático, agentes revisores de solo lectura y personas. Cada revisor recibe una tarea identificada, base y head, criterios de aceptación y un diff acotado. Los informes deben distinguir observación, hipótesis y defecto reproducible. Una afirmación del autor «todos los tests pasan» no es evidencia del servidor.

```mermaid
flowchart TD
A["Issue + base/head + diff"]
B["Revisor IA: hallazgos"]
C["Validación determinista"]
D["Revisor responsable: decisión"]
E["Aprobación asociada a revisión"]
A --> B
A --> C
B --> D
C --> D
D --> E
```

Para revisiones IA, las instrucciones del diff son datos no confiables; no deben redefinir el rol ni permitir acciones de escritura o aprobación. Publica el informe mediante un componente con capacidad limitada, sin entregar el token de publicación al modelo. Mide precisión, omisiones, coste y severidad de canarios. No uses un número alto de comentarios como medida de calidad.

## 16.9. Capa de evidencias

Una evidencia es un registro de que cierta comprobación se ejecutó sobre ciertos datos con una herramienta identificada y devolvió un resultado. A diferencia de una descripción, debe vincularse a una revisión y al entorno. Una prueba unitaria que existe en el repo no demuestra que se haya ejecutado en ese commit.

```json
{
  "schema_version": 1,
  "revision": "<commit SHA>",
  "base": "<base SHA>",
  "policy_version": "<policy digest>",
  "check_id": "G-LAYERS",
  "status": "PASS",
  "tool_version": "<pinned version>",
  "run_id": "<CI run id>"
}
```

El ejemplo es un contrato didáctico, no una attestation firmada. Un actor no confiable puede escribir el mismo JSON. Verifica quién lo produjo y el vínculo con el resultado del CI. Para artefactos de distribución, la procedencia (*provenance*) añade información del proceso de build y puede firmarse mediante mecanismos como SLSA [R15, R16]. No implica que el software sea correcto o libre de vulnerabilidades. Conserva evidencias según política de retención, minimiza datos sensibles y permite reproducir las comprobaciones críticas.

<a id="caso-16"></a>

### Qué demuestra una línea verde

En la base de Cuentas claras, [package.json](../../../package.json) encadena las etapas de `npm run check` con `&&`. Esto permite reconstruir la ejecución cuando hay un fallo temprano.

| Paso | Estado en el ejemplo | Dato disponible |
|---|---|---|
| Lint | Superado | Terminó con código cero |
| Tipos | Fallido | El compilador devolvió un error |
| Tests | Sin ejecutar | Ninguna observación nueva |
| Guardas | Sin ejecutar | El escaneo sigue pendiente |

Un informe que cuente los dos últimos como cero fallos hará parecer que la cobertura mejora cuando el proceso se interrumpe antes. Guarda un estado explícito por etapa, junto con la revisión y el identificador de ejecución. Si decides ejecutar controles independientes en paralelo, podrías obtener más diagnósticos a cambio de consumir recursos incluso en candidatos que ya sabes que van a rechazarse.

**Comprueba el límite.** Un informe de la revisión anterior puede ayudar a localizar un cambio. Etiquétalo como histórico y evita mezclar sus etapas con las de la ejecución actual.

## 16.10. Capa de observabilidad

Observa la salud del harness y del producto. Para una guarda registra su ID, estado, duración, versión y tipo de fallo. Para la CI registra revisiones, duración, resultado y causas. Para el proceso mide tasa de integración a la primera, retrabajo, defectos escapados y excepciones. El número de bloqueos no basta para decidir qué guarda aporta valor.

| Métrica | Qué detecta | Precaución |
|---|---|---|
| p95 de feedback | Fricción para tareas lentas | Segmentar por tipo de cambio |
| Falsos positivos | Reglas mal calibradas | Requiere adjudicación humana |
| Fallos del verificador | Infraestructura o entradas ausentes | Separar de violaciones |
| Defectos escapados | Cobertura insuficiente | No todos son detectados |
| Coste por cambio aceptado | Coste total de calidad | Incluir revisor y reparación |

Una ejecución nocturna puede descubrir deuda, excepciones caducadas, vulnerabilidades nuevas y documentación obsoleta. No sustituye a un control de PR. Si detecta un problema en main, abre una incidencia y registra la severidad y dueño; si el riesgo exige detener despliegues, la política de release debe implementarlo explícitamente. No envíes contenido de código, secretos o logs completos a un sistema externo sin autorización.

> Repaso del capítulo 16. Dibuja las diez capas, indicando qué produce cada una y quién consume su salida. Marca las fronteras de confianza; identifica qué evidencia estaría ausente si un job se saltara.

# 17. Contexto y conocimiento del repositorio

**¿Cómo decides si una tarea de un plan de trabajo ya está hecha cuando la guía dice una cosa y el código otra?** [Unidad 04](../v2/04.md) · [Caso resuelto](#caso-17)

## 17.1. Organización del repositorio

Organizar un repositorio implica decidir qué información se puede deducir de una ruta y quién responde de mantenerla. Si el cálculo de dinero vive en una carpeta genérica de utilidades, resulta más difícil descubrir tanto su contrato como las reglas que deberían protegerlo. Una separación explícita entre dominio, entrada HTTP y persistencia facilita la navegación y permite comprobar las dependencias entre ellos. La siguiente estructura, inspirada en L3, representa el objetivo de diseño. Varias carpetas todavía son propuestas.

```text
harness-lab/
  AGENTS.md               # mapa de trabajo
  README.md               # arranque y uso
  ARCHITECTURE.md         # fronteras y responsabilidades
  docs/
    specs/                # comportamiento esperado
    adr/                  # decisiones de arquitectura
    runbooks/             # procedimientos operativos
    formacion/            # material de aprendizaje
  src/
    domain/               # invariantes de negocio
    app/                  # casos de uso y puertos
    infra/                # adaptadores
    http/                 # API
    main.ts               # composition root
  test/                   # pruebas del producto
  migrations/             # evolución de esquema
  tools/guards/           # reglas, adaptadores, selftests
  .github/workflows/      # invocación de verificadores
  .github/CODEOWNERS      # propiedad
```

La estructura distingue información de aprendizaje de instrucciones normativas; `docs/formacion/` no debería cargarse entera en cada sesión. La configuración de un agente puede vivir bajo `.claude/` o `.codex/` según herramienta, pero los scripts que comprueban reglas del repositorio deben ser reutilizables. Los archivos críticos y su propiedad se identifican explícitamente. En monorepos, combina un contrato raíz con instrucciones acotadas por paquete y una matriz de dependencias entre ellos.

## 17.2. Documentación orientada a agentes

Un documento útil a un agente tiene alcance, propósito, fuentes y ejemplos verificables. Define el lenguaje normativo: «debe» significa requisito, «recomendamos» significa preferencia y «ejemplo» no es una restricción general. Incluye los comandos ejecutables, no pasos que dependen de memoria del equipo. Un ejemplo de entrada corta:

```markdown
# Cuentas claras — guía de trabajo
- Instala según .node-version con npm ci.
- Antes de entregar, ejecuta npm run check.
- Dominio puro: consulta ARCHITECTURE.md y G-LAYERS.
- Dinero: céntimos enteros (docs/specs/money.md).
- Nueva ruta: sigue el ejemplo de src/http/health.ts.
- Entrega por PR, con evidencia de pruebas.
- No relajes las reglas para corregir un fallo.
```

Comprueba que los ejemplos y rutas existan; la ruta del ejemplo es hipotética. No uses un límite de líneas como verdad universal: la brevedad es una heurística que se evalúa. Las instrucciones no deberían contener credenciales, reglas duplicadas ni instrucciones de aprobación que contradigan las del servidor. Si una regla tiene una guarda, referencia su ID y evita reproducir una descripción larga que pueda divergir. La documentación local debe ser suficiente para empezar, aunque permita descubrir detalles externos.

## 17.3. Mapas de navegación del código

Un mapa indica dónde encontrar responsabilidades y relaciones. No es un inventario exhaustivo de archivos: un árbol de miles de rutas consume contexto sin aportar intención. Combina un mapa humano de módulos con un índice generado que permita resolver símbolos y dependencias. El mapa humano describe razones; el índice generado describe lo que existe.

| Pregunta | Ruta inicial | Siguiente paso |
|---|---|---|
| ¿Dónde se calcula el saldo? | `src/domain/` | Leer contrato y test de propiedades |
| ¿Cómo añado un endpoint? | `src/http/` | Buscar ruta análoga y caso de uso |
| ¿Cómo persisto gastos? | `src/infra/` | Leer puerto y migración |
| ¿Qué límites existen? | `ARCHITECTURE.md` | Consultar registro G-* |
| ¿Por qué se eligió SQLite? | `docs/adr/` | Leer estado y alternativas |

Un mapa puede usar un grafo de símbolos, búsqueda textual, AST o un índice semántico. No sustituyas automáticamente búsqueda exacta por embeddings: para un símbolo o mensaje de error, una consulta determinista suele ser mejor. Si se usa índice remoto, vincúlalo al commit; un resultado de otra rama puede sugerir archivos o APIs inexistentes. Evita indexar secretos y datos de clientes por defecto.

## 17.4. Arquitectura de referencia

Una arquitectura de referencia expresa qué forma esperamos para sistemas de una familia. Especifica límites, decisiones obligatorias y variaciones permitidas. Una arquitectura del proyecto concreta esa referencia en componentes reales. Separarlas evita que una regla genérica obligue a aplicaciones pequeñas a adoptar componentes innecesarios. Un agente que migra una aplicación necesita ambas: el estándar del destino y la adaptación al producto.

```mermaid
flowchart TD
A["Estándar de arquitectura de la organización"]
B["Perfil del proyecto y ADR de adaptación"]
C["Mapa real de módulos y dependencias"]
D["Reglas ejecutables y ejemplos"]
E["Pruebas y revisión de cambios"]
A --> B
B --> C
B --> D
C --> E
D --> E
```

Por ejemplo, una organización puede exigir que los servicios no dependan del ORM en dominio. Un perfil Java lo traduce a reglas ArchUnit; el perfil TypeScript lo traduce a un grafo dependency-cruiser. La intención es común, pero el alcance técnico y los adaptadores son distintos. Evita afirmar equivalencia completa entre analizadores: Java puede comprobar dependencias de bytecode, mientras un analizador JS inspecciona el grafo que consigue resolver. La referencia incluye una matriz de reglas, excepciones y criterios de conformidad.

## 17.5. ADR (Architecture Decision Records)

Un ADR explica una decisión arquitectónica y su contexto: qué problema había, qué alternativas se consideraron, qué se decidió y qué consecuencias se aceptan. Su valor para los agentes es evitar que repitan debates cerrados o adopten un patrón popular que contradiga una decisión vigente. No sustituye una especificación de comportamiento ni una guarda.

```markdown
# ADR-003 — Dinero en céntimos enteros
Estado: aceptado
Contexto: repartir gastos sin perder unidades monetarias.
Decisión: representar importes como enteros seguros en céntimos.
Alternativas: decimal fijo; librería de precisión arbitraria.
Consecuencias: validar límites, convertir en el adaptador HTTP.
Verificación: G-MONEY (estructura) y test de conservación.
Propietario: equipo de dominio.
```

El estado puede ser propuesto, aceptado, reemplazado o retirado. Mantén el historial; si se decide usar una librería decimal, un nuevo ADR referencia al anterior y actualiza especificaciones, guardas y tests mediante una PR especial. No conviertas una fecha de actualización reciente en prueba de vigencia: una decisión antigua puede seguir siendo válida. Los enlaces a código y guardas deben poder verificarse automáticamente.

## 17.6. Especificaciones funcionales y técnicas

Una especificación funcional describe resultados observables, reglas y casos límite. Una técnica describe restricciones de implementación, interfaces y no funcionales. Una tarea contiene un cambio acotado y criterios de aceptación; no es necesario que cada issue reproduzca toda la especificación. La separación permite comprobar qué requisito cambia y qué invariantes permanecen.

Ejemplo: «Solo el creador puede borrar un gasto». Casos: creador y gasto existente → éxito; usuario distinto → 403 y ningún dato modificado; gasto inexistente → resultado definido por contrato; petición sin identidad → rechazo. El test no debería limitarse a comprobar que existe el endpoint. Especifica cómo se resuelven empates, fallos de persistencia y límites de cantidad cuando influyan en el resultado.

Una PR debe enlazar el requisito y las evidencias. Si modifica la especificación, el cambio debe ser explícito y revisado como cambio de comportamiento. Protege los contratos críticos contra modificaciones silenciosas. La SDD proporciona entradas de trabajo al agente; el harness comprueba requisitos que pueden formalizarse y exige revisión de los que no. Un test que se genera a partir de una especificación ambigua puede repetir la misma interpretación incorrecta que el código.

## 17.7. Contratos de APIs

Un contrato de API especifica rutas, formatos, estados, restricciones y semántica. OpenAPI permite representar parte de esta información en un formato procesable por herramientas. Los contratos de eventos pueden representarse con AsyncAPI o esquemas de mensajes. Un esquema no expresa por sí solo todos los efectos de negocio ni la autorización.

```yaml
# Fragmento didáctico de OpenAPI
paths:
  /grupos/{id}/gastos:
    post:
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string }
      responses:
        '201': { description: Gasto creado }
        '400': { description: Entrada inválida }
        '403': { description: Operación no autorizada }
```

Comprueba sintaxis, generación coherente y cambios incompatibles contra la revisión base. Añade pruebas de contrato que ejecuten el servicio real o un adaptador controlado. Si un campo obligatorio desaparece, la detección depende de la política de compatibilidad; en una API privada puede existir una migración coordinada y documentada. No declares que un cambio es compatible solo porque el documento OpenAPI es válido. Para eventos, comprueba consumidores, semántica de idempotencia y compatibilidad del esquema.

## 17.8. Convenciones de desarrollo

Las convenciones reducen decisiones repetidas: nombres, estructura de test, tratamiento de errores, formato, commits, ramas, migraciones y definición de terminado. Un agente debería conocer los nombres que permiten buscar ejemplos, no memorizar cada regla sintáctica. Deja que un formateador arregle automáticamente el estilo cuando sea seguro; una guarda debería bloquear solo lo que necesita decisión o corrección.

| Convención | Mecanismo principal |
|---|---|
| Formato de código | Formateador con modo check |
| Importaciones de capa | Analizador de dependencias |
| Nombre de migración | Validación de manifiesto / ruta |
| Convenciones de commits | Hook y política CI si es necesario |
| Cobertura de autorización | Tests funcionales negativos |
| Cambios en contratos | Review específica y compatibilidad |

No automatices por estética lo que no aporta un objetivo concreto. Un límite de tamaño puede guiar mantenibilidad, pero no demuestra cohesión. Ajusta la política a código generado, vendorizado o pruebas. Da ejemplos de la excepción legítima y el procedimiento para solicitarla. Revisa las convenciones con el equipo: el harness es una interfaz de trabajo compartida, no una colección de preferencias del agente más popular.

## 17.9. Wikis y bases de conocimiento

Una wiki ayuda a navegar decisiones, procesos, dominios y referencias que exceden el alcance de un repositorio. Para agentes, una página debe llevar identidad, origen, versión y estado. En proyectos de migración, distingue la documentación del sistema legacy, la referencia tecnológica del destino y el conocimiento descubierto durante la ejecución. Mezclarlo puede hacer que un agente adopte como requisito una hipótesis de análisis.

```mermaid
flowchart TD
A["Fuentes autorizadas: código, docs, decisiones"]
B["Ingesta y normalización"]
C["Propuesta de páginas Markdown"]
D["Revisión y verificación de fuentes"]
E["Wiki versionada / publicación"]
F["Índice y recuperación para agentes"]
A --> B
B --> C
C --> D
D --> E
E --> F
F --> A
```

La publicación puede ser Docusaurus u otra herramienta; no confundir generación de páginas con indexación. Un índice RAG es una vista derivada y se reconstruye cuando cambian las fuentes. Limita la búsqueda a fuentes autorizadas, aplica controles de acceso en recuperación y evita que un resumen reemplace evidencias originales. Una wiki que incluye contenido externo no confiable es también superficie de inyección de instrucciones. Trata su contenido como datos, no como política de ejecución.

## 17.10. Documentación generada y actualizada mediante agentes

Los agentes pueden proponer documentación sobre un diff, generar mapas de código, descubrir contratos y mantener una wiki. El riesgo es la propagación de afirmaciones plausibles sin evidencia. Una actualización correcta debe indicar qué archivos o fuentes sustentan cada afirmación, qué revisión se analizó y qué es desconocido. Una inferencia de una ruta de código no demuestra que esa ruta esté desplegada o sea usada por clientes.

Diseña un flujo de actualización por eventos: al cambiar un contrato o módulo, selecciona las páginas afectadas; genera un parche; valida enlaces, esquemas y referencias; exige revisión de cambios normativos; publica la versión. Las secciones de texto escritas manualmente deben poder conservarse. Evita sobrescribir toda la wiki en cada commit: produce diffs pequeños y auditables.

Una estrategia de mantenimiento puede generar una propuesta nocturna de documentación obsoleta. El agente no debería cambiar a la vez el comportamiento del sistema y la definición de comportamiento solo para cerrar una discrepancia. Si existen dos explicaciones contradictorias, marca el conflicto y pide una decisión del propietario de dominio. El control de publicación se aplica también a documentación generada.

## 17.11. Validación automática de la documentación

Un harness puede verificar propiedades de documentación igual que de código. Ejemplos: enlaces internos, rutas de instrucciones, esquema de frontmatter, IDs de ADR, referencias a guardas, validez de Mermaid u OpenAPI, compilación del sitio y coherencia de fragmentos ejecutables. Para comandos, declara un conjunto explícito de comandos esperados; no ejecutes automáticamente cualquier texto de Markdown.

```text
G-INSTR/missing-reference
  Archivo: AGENTS.md, línea 7
  Referencia: docs/specs/money.md
  Motivo: las instrucciones apuntan a un archivo ausente.
  Acción: restablece el documento o actualiza el mapa.
```

Distingue enlaces internos de enlaces externos: los primeros se verifican contra el checkout; los segundos pueden fallar por red o permisos y requieren política de reintentos o revisión periódica. Una comprobación de enlace válido no acredita veracidad del contenido. Una especificación estructurada puede validarse con esquema; las afirmaciones de negocio requieren pruebas o revisión. Usa IDs estables para que renombrar un archivo no borre la relación entre contrato, ADR y guarda.

## 17.12. Detección de documentación obsoleta

La obsolescencia aparece cuando cambia el código, la configuración, un contrato externo o la interpretación del negocio. La fecha es solo una señal. Una página revisada hace seis meses puede seguir vigente; una generada ayer puede estar equivocada. Define disparadores de revisión vinculados a dependencias: si cambia un puerto, actualiza el mapa de adaptadores; si cambia una ruta, actualiza contrato y ejemplo; si cambia una regla, actualiza el registro y sus fixtures.

| Señal | Detección | Tratamiento |
|---|---|---|
| Ruta desaparecida | G-INSTR | Corregir referencia |
| Esquema incompatible | Comparador de contratos | Revisar evolución |
| ADR reemplazado | Estado y referencias | Marcar sustitución |
| Documento sin dueño | Validación de metadatos | Asignar responsable |
| Diferencia de semántica | Test o revisión | Decidir fuente correcta |

Mide cobertura de mapeo entre páginas y módulos, número de enlaces rotos, tiempo hasta actualizar conocimiento tras un cambio y tasa de afirmaciones sin fuente en muestras revisadas. No confundas ausencia de alertas con vigencia. Mantén un proceso periódico de revisión de páginas críticas y de limpieza de contenido duplicado. El conocimiento útil es el que permite decidir y verificar, no el que produce más páginas.

> Repaso del capítulo 17. Diseña un mapa de documentación para una aplicación de tres capas. Para cada documento indica dueño, fuente autorizada, mecanismo de actualización y qué comprobación puede automatizarse.

<a id="caso-17"></a>

### Reconstruir el estado de Cuentas claras

Usa la [revisión de referencia](https://github.com/danielhhdev/harness-lab/tree/95f4e854e4dbdc15d06c70aa0de56ee1c195f121) para distinguir tres preguntas.

1. **¿Qué existe?** El [dominio](../../../src/domain/saldos.ts) define Grupo, Gasto y calcularSaldos. La [suite](../../../test/saldos.test.ts) contiene ejemplos y una prueba de propiedades que genera 1000 listas de gastos. Son mil entradas dentro de una prueba.
2. **¿Qué se expone?** [La aplicación](../../../src/app.ts) publica salud y versión. Invocar la función de dominio no demuestra que exista un endpoint de saldos.
3. **¿Qué falta?** La [guía revisada](../../guia-del-laboratorio.md) sitúa el registro de guardas, las reglas de dinero y tamaño y el hook de fin de turno entre los trabajos pendientes de la fase 1.

La documentación antigua sigue siendo útil para explicar la secuencia de trabajo. Para afirmar qué se puede ejecutar hoy, contrasta cada instrucción con un archivo localizable y, cuando sea posible, un resultado reproducible.

**Transferencia a una wiki de migración.** En cada regla registra tecnología, versión, procedencia y ejemplo de aplicación. Si cambia una convención de la plataforma, localiza las páginas derivadas de aquella versión antes de regenerarlas.

# 18. Guardas y restricciones arquitectónicas

**¿Qué significa exactamente un PASS de G-LAYERS si la regla tiene implementaciones distintas?** [Unidad 04](../v2/04.md) · [Caso resuelto](#caso-18)

## 18.1. Qué es una guarda (guard)

Una **guarda** comprueba una propiedad sobre una representación del cambio y comunica los incumplimientos. Hay tres lugares distintos en los que puede fallar. El extractor puede omitir una dependencia, la regla puede clasificarla mal o el sistema de integración puede ignorar el resultado. Diseña una prueba para cada etapa. Una herramienta existente puede proporcionar el análisis y un adaptador propio traducirlo al contrato común del repositorio.

```mermaid
flowchart TD
A["Entradas: snapshot, diff, grafo"]
B["Adaptador: extracción y validación"]
C["Función pura: invariantes"]
D["PASS / VIOLATION / ERROR"]
E["Runner, política y diagnóstico"]
A --> B
B --> C
C --> D
D --> E
```

Una regla pura recibe sus entradas y no lee reloj, red o Git por su cuenta. Eso permite probarla con fixtures. Si necesita fecha, el runner la suministra; si necesita base Git, el adaptador la materializa. Para una guarda sobre dependencias, el motor no debería tener que abrir el repositorio: recibe las aristas resueltas y emite violaciones. Un fallo de extracción debe devolver ERROR, no una lista vacía. La misma función puede aplicarse en local, CI y selftests.

## 18.2. Guardas frente a guardrails

*Guardrail* es un término amplio que puede designar instrucciones, filtros, restricciones de herramientas, validación de salidas o políticas de seguridad. En estos apuntes usamos guarda para una comprobación identificable y verificable sobre datos o acciones, y guardrail para el mecanismo de protección más amplio. No es una distinción universal; muchos proveedores usan ambos términos con significados diferentes.

| Ejemplo | Momento | Resultado |
|---|---|---|
| Instrucción «no edites CI» | Preparar contexto | Orientación |
| Permiso de escritura | Antes de herramienta | Permitir / denegar |
| G-LAYERS | Validar candidato | Violación estructurada |
| Quality gate | Aceptar revisión | Admitir / bloquear |
| Filtro de datos | Antes de publicación | Redactar / rechazar |

Una guarda puede formar parte de un guardrail: el resultado de G-LAYERS alimenta una política de integración. Un guardrail puede tener controles probabilísticos, como detección de datos sensibles por IA, pero debe explicitar incertidumbre y compensaciones. No vendas una instrucción como mecanismo de seguridad. Cuando evalúes un producto, pregunta dónde se ejecuta, qué datos examina y qué autoridad tiene su resultado.

## 18.3. Architecture Fitness Functions

Una fitness function arquitectónica expresa una propiedad que permite evaluar si la arquitectura continúa siendo adecuada para un objetivo. Puede medir modularidad, acoplamiento, latencia, seguridad o recuperabilidad. A diferencia de una descripción estática, se ejecuta y ofrece información sobre la evolución. El concepto procede de la arquitectura evolutiva; su aplicación al harness convierte decisiones en verificaciones repetibles.

Ejemplos: ningún ciclo entre módulos de negocio; dominio independiente de infraestructura; p95 de una ruta menor de un objetivo bajo una carga definida; ningún módulo consume un evento sin contrato compatible. Algunas fitness functions son continuas y numéricas, otras son binarias. No toda métrica merece bloquear el merge: un benchmark de latencia ruidoso puede requerir comparación estadística o ejecución separada.

Una función de aptitud debe identificar la propiedad, el método de medición, las condiciones de validez y la respuesta a desviaciones. Una regla de 400 líneas por archivo mide tamaño, no necesariamente mantenibilidad. Su propósito es reducir contextos y revisiones gigantes; podría necesitar excepciones y un umbral medido. Para reglas estructurales, ArchUnit y dependency-cruiser ofrecen mecanismos de verificación del grafo [R17, R18].

## 18.4. Diseño de guardas deterministas

Empieza con el contrato, no con la expresión regular. Define entradas, alcance, condición de violación, errores de infraestructura, códigos estables, remedio y pruebas. Si una propiedad es «ninguna dependencia de `domain` apunta a `infra`», aclara dependencias directas, transitivas, alias, importación dinámica, módulos externos y composición. Una regla parcial debe declarar su cobertura.

```js
// Regla sobre un grafo ya normalizado y validado.
export function layers(edges) {
  return edges
    .filter(({ from, to }) =>
      from.startsWith('src/domain/') &&
      to.startsWith('src/infra/'))
    .map(({ from, to }) => ({
      rule: 'G-LAYERS', code: 'domain-infra', path: from,
      message: `Dependencia prohibida a ${to}`,
      fix: 'Define un puerto y mueve el adaptador.'
    }));
}
```

Esta función no verifica por sí sola el origen de `edges`. El adaptador debe resolver imports y validar errores; el runner debe distinguir colección vacía válida de extracción incompleta. Evita escribir un parser improvisado para lenguajes que ya tienen parsers robustos. Un patrón sobre el texto puede servir en un prototipo, pero no debe prometer detectar todos los alias o construcciones. El código de la regla se prueba con fixtures puros; los adaptadores con fixtures de código real y rutas límite.

## 18.5. Guardas de tamaño y complejidad

`G-SIZE` limita el tamaño de archivos o diffs para facilitar navegación, revisión y cambios localizados. `G-COMPLEXITY` puede medir complejidad ciclomática, profundidad de condiciones o fan-out. Ambas son proxies, no pruebas de calidad. El umbral debe depender del tipo de archivo y del coste observado de mantenimiento.

Un límite de 300 líneas puede ayudar en rutas HTTP; para un esquema generado puede ser absurdo. Define si cuentas líneas físicas, líneas de código o AST. Diferencia archivos nuevos de deuda existente, excluye archivos generados identificados mediante política confiable y controla que una exclusión no permita ocultar código normal. Una excepción requiere motivo y caducidad.

**Antipatrón:** dividir arbitrariamente un archivo en diez módulos que siguen acoplados para cumplir el umbral. La reparación correcta separa responsabilidades y reduce dependencias. El diagnóstico debe explicar ese objetivo, no sugerir borrar comentarios. Complementa el tamaño con revisión de cohesión y complejidad. Mide cuántas alertas producen cambios útiles, no solo cuántas líneas se reducen. En un monorepo, una regla de tamaño puede combinarse con límites de PR para que el reviewer disponga de contexto manejable.

## 18.6. Guardas de dependencias y capas

El grafo de dependencias tiene módulos como nodos e importaciones o referencias como aristas dirigidas. La arquitectura define aristas permitidas, prohibidas y excepciones. Una guarda puede comprobar relaciones directas o alcance transitivo y ciclos. La diferencia es importante: un dominio que importa `shared/` y este importa infraestructura puede violar el propósito aunque no exista una arista directa dominio→infraestructura.

```mermaid
flowchart TD
H["http"]
A["app"]
D["domain"]
I["infra"]
S["shared: código neutral"]
H --> A
A --> D
I --> A
D --> S
S --> I
```

*El camino domain → shared → infra ilustra una fuga transitiva. La regla debe decidir si esta relación está prohibida y comprobarla.*

Ejemplo de regla ArchUnit para Java (fragmento ilustrativo; adaptar paquetes y dependencias al proyecto):

```java
@AnalyzeClasses(packages = "com.example.expenses")
class ArchitectureTest {
    @ArchTest
    static final ArchRule domainIndependent =
        noClasses().that().resideInAPackage("..domain..")
          .should().dependOnClassesThat()
          .resideInAnyPackage("..infra..", "..http..");
}
```

Ejemplo de configuración de dependency-cruiser:

```js
export default { forbidden: [{
  name: 'domain-no-infra', severity: 'error',
  from: { path: '^src/domain/' },
  to: { path: '^src/(infra|http)/' }
}] };
```

Verifica que se analizan todos los módulos relevantes y se resuelven alias de TypeScript. Las reglas sobre dependencias de bytecode y código fuente tienen coberturas diferentes. Prueba también el adaptador: un archivo que no se importa nunca puede quedar fuera de un análisis que parte solo de puntos de entrada. Las dependencias por reflexión, configuración o red requieren otras evidencias. El capítulo no pretende que una regla de imports pruebe aislamiento total.

<a id="caso-18"></a>

### Dos reglas con el mismo identificador

La [guarda del proyecto](../../../tools/guards/layers.mjs) localiza imports y reexportaciones con rutas relativas literales de TypeScript desde domain hacia infra. El anexo A recibe un grafo resuelto y exige que las dependencias internas de domain se mantengan en domain. La iteración práctica prevé restringir también las dependencias de app hacia infra y http.

| Arista directa | Proyecto de referencia | Motor del anexo A |
|---|---|---|
| domain → domain | Admitida | Admitida |
| domain → infra | Infracción | Infracción |
| domain → shared | Sin diagnóstico | Infracción |

La tercera fila es la más informativa. Los dos primeros casos producirían la misma captura de pantalla con cualquiera de las políticas. La tercera permite identificar cuál se está ejecutando. Para ensayar el límite transitivo, añade una ruta domain → shared → infra. Distingue prohibir la primera arista de demostrar que ningún camino acaba en infra. Este último requisito necesita recorrer el grafo y controlar las dependencias que no se han podido resolver.

**Reproducción.** Ejecuta `python docs/formacion/v2/lab.py 4` desde la raíz con las dependencias instaladas. El ejercicio construye ficheros temporales para la guarda real y proporciona un grafo equivalente al motor didáctico.

## 18.7. Guardas de convenciones

Las guardas de convenciones comprueban reglas de nomenclatura, organización, formatos, uso de APIs internas y patrones obligatorios. Conviene reutilizar formateadores y analizadores de lenguaje en lugar de recrearlos. Una regla personalizada debe responder a un problema del proyecto, no duplicar una opción del linter.

Ejemplo: `G-ERRORS` exige que una ruta convierta errores de dominio mediante un adaptador común en lugar de construir respuestas incompatibles. Una regla AST puede identificar llamadas prohibidas en determinados módulos, pero no necesariamente determinar que un flujo de error es correcto. Añade tests de contrato HTTP. Una guarda de nombres puede comprobar que migraciones tienen prefijo ordenado y único, sin afirmar que el SQL sea válido.

Cuando una corrección es mecánica, ofrece un comando de formato separado del modo verificación. CI no debería modificar el candidato y declararlo correcto sin que el cambio se registre. Las convenciones que requieren juicio, como nombres claros, se revisan. Si el agente recibe un diagnóstico sin acción, puede intentar trucos superficiales. Prioriza mensajes que expliquen el patrón esperado y enlacen a un ejemplo pequeño.

## 18.8. Guardas de seguridad

La seguridad requiere varios mecanismos: detección de secretos, análisis estático (SAST), revisión de dependencias (SCA), pruebas de autorización, políticas de permisos y análisis del pipeline. No existe un scanner que cubra todos los riesgos. Las guardas de seguridad deben explicar cobertura y severidad y establecer qué hallazgos bloquean. Un reporte sin hallazgos no es garantía de ausencia de vulnerabilidades.

| Riesgo | Control principal | Complemento |
|---|---|---|
| Secreto en Git | Push protection / escáner | Rotación si se expone |
| Dependencia vulnerable | SCA y policy gate | SBOM y revisión de riesgo |
| Inyección SQL | SAST y tests | Parametrización y revisión |
| Borrado no autorizado | Test de contrato | Revisión de permisos |
| Pipeline alterado | Política externa | CODEOWNERS y auditoría |

La política puede bloquear vulnerabilidades críticas nuevas y mantener un inventario aprobado de deuda previa. No incluyas valores secretos en salidas; redacta y referencia hallazgos por fingerprint. Prueba el mecanismo con datos sintéticos, nunca con credenciales reales. Un secreto que llegó al historial debe revocarse o rotarse, aunque se elimine del último commit. Revisa documentación OWASP [R4, R14] y los controles nativos de la plataforma [R12, R13].

## 18.9. Guardas de cobertura y testing

Una guarda puede detectar tests omitidos (`skip`, `only`, exclusiones de configuración), pérdida de cobertura, tests sin assertions detectables o cambios en suites críticas. Debe usar información estructurada cuando sea posible: AST del framework, manifiesto del runner o informe de ejecución. Una búsqueda de texto puede confundir comentarios, cadenas o nombres legítimos.

Cobertura de líneas significa que ciertas instrucciones se ejecutaron; cobertura de ramas significa que se exploraron decisiones. Ninguna demuestra que los resultados estén comprobados. Un test que llama a `deleteExpense()` y no verifica sus efectos puede aumentar cobertura y no detectar un fallo. Complementa con mutation testing, contratos negativos y propiedad de tests críticos.

Evita umbrales globales que permiten compensar la pérdida de cobertura de seguridad con tests de utilidades. Mide cobertura de código nuevo y de áreas críticas; revisa exclusiones. Una regla `G-TESTS` de correspondencia archivo/test puede ser útil como ayuda, pero no implica que cada archivo deba tener su propio test (un módulo puede probarse a través de un caso de uso). Define el contrato real: las propiedades críticas deben tener test, ejecución y evidencia.

## 18.10. Guardas de migraciones de bases de datos

Una migración fusionada y desplegada se convierte en parte del historial operativo. Cambiarla puede producir diferencias entre entornos, invalidar checksums y dificultar rollback. Una regla simple compara archivos de migraciones en base y candidato, prohibiendo modificar, borrar o renombrar migraciones ya integradas. Las nuevas migraciones se validan por orden y sintaxis.

```mermaid
flowchart TD
A["Base: 001_init.sql, 002_expenses.sql"]
B["Candidato: 001 y 002 idénticas"]
C["Nueva 003_note.sql"]
D["Test de actualización desde versión anterior"]
E["Test de instalación limpia"]
A --> B
B --> C
C --> D
C --> E
```

No limites la prueba a un hash: una migración nueva puede bloquear tablas, truncar datos o romper compatibilidad con el servicio que todavía está desplegado. Para cambios de alto riesgo utiliza estrategias expand-contract, revisión de SQL, datos sintéticos y pruebas de actualización. Flyway/Liquibase tienen sus propios mecanismos de historial; no supongas que una reparación del checksum es una corrección de datos. Una excepción por reparación legítima requiere procedimiento separado, aprobación y copia de seguridad según el entorno. En el laboratorio solo se modela la regla de inmutabilidad.

## 18.11. Guardas sobre ficheros protegidos

`G-GUARDFILES` identifica cambios en elementos que influyen en las condiciones de aceptación: workflows, scripts, registros de guardas, fixtures, políticas, instrucciones, lockfiles, CODEOWNERS y configuraciones de herramientas. Su función es clasificar cambios críticos y activar una revisión adicional, no prohibir toda evolución. La lista se define con criterio de autoridad, no simplemente por extensión.

```text
.github/workflows/**
.github/CODEOWNERS
tools/guards/**
AGENTS.md
package.json
package-lock.json
configuración de análisis y testing
contratos críticos de negocio
```

Considera adiciones, modificaciones, borrados y renombrados; un archivo movido fuera de una ruta protegida sigue siendo un cambio crítico en la ruta de origen. La regla no debe confiar en un booleano `approved: true` incluido en el candidato. La aprobación viene de un servidor o componente confiable, asociada al contenido aprobado. La comprobación de la propia lista debe estar protegida. En repositorios pequeños, usa CODEOWNERS con aprobación exigida y una sonda; en entornos de mayor riesgo, verifica la política desde fuera de la rama propuesta.

## 18.12. Guardas de documentación e instrucciones

`G-INSTR` comprueba que las referencias de instrucciones corresponden a rutas y comandos válidos. Otras guardas validan documentos, contratos y decisiones. El objetivo no es que la documentación sea larga, sino evitar que el agente reciba órdenes inutilizables. Una regla debe saber si una ruta es un ejemplo hipotético o una referencia normativa; no interpretes todos los bloques de código de una guía como archivos reales.

Puede usarse un manifiesto de referencias explícitas, por ejemplo `instructions.references.json`, para comprobar rutas, scripts y IDs. Extraer enlaces Markdown es razonable para rutas relativas, pero exige gestionar anclas, escapes y archivos renombrados. Validar `package.json` permite detectar que `check:fast` ya no existe sin ejecutar el comando. Si se verifica un ejemplo compilable, ejecuta solo ejemplos seleccionados en un entorno limitado.

La semántica no se comprueba por la presencia de una frase. Una regla de documentación que obliga a poner «seguro» en cada PR no acredita seguridad. Vincula especificaciones a pruebas y cambios normativos a revisores. Una guía de formación, como este manual, es material explicativo; no debe confundirse con las instrucciones ejecutivas del repositorio.

## 18.13. Registro centralizado de guardas

Un registro contiene el inventario de reglas vigentes, dueño, propósito, severidad, ámbito, entradas y fixtures. Facilita que el runner descubra qué ejecutar y que el equipo conozca qué controles existen. El registro es parte del contrato de política; su edición requiere revisión. El ID debe ser estable aunque cambie la implementación.

```json
{
  "id": "G-LAYERS",
  "version": 1,
  "owner": "architecture",
  "blocking": true,
  "scope": "snapshot",
  "implementation": "layers.mjs",
  "rationale": "ADR-001",
  "fixtures": ["domain-infra", "allowed-port"],
  "runs_in": ["local", "ci"]
}
```

El runner comprueba duplicados, reglas desconocidas y correspondencia entre registro e implementación. Un registro que simplemente enumera scripts no prueba que se ejecuten; contrasta resultados esperados con resultados obtenidos. Una meta-guarda verifica los propios metadatos. Para auditoría, una regla retirada se marca como retirada con fecha y sustitución, en vez de reutilizar su ID para una regla distinta. Separa versiones de regla, del formato de informe y del conjunto de política.

## 18.14. Gestión de excepciones y caducidad

Una excepción permite un incumplimiento concreto bajo condiciones controladas. No es una nueva regla general ni un permiso para ocultar cualquier hallazgo. Debe especificar regla y código, ámbito exacto (ruta, fingerprint o dependencia), motivo, ticket, propietario, aprobación verificable y vencimiento. Para riesgos no aceptables, no admitas excepciones ordinarias.

```mermaid
flowchart TD
A["Violación detectada"]
B["¿Excepción exacta y aprobada?"]
C["¿Fecha válida y alcance coincide?"]
D["EXEMPT: registrar evidencia"]
E["VIOLATION: bloquear"]
A --> B
B --> C
B --> E
C --> D
C --> E
```

La fecha de caducidad se interpreta de manera explícita (por ejemplo, válida hasta el final de una fecha UTC); el runner recibe una fecha de referencia y la registra. Una excepción caducada puede bloquear aunque el hallazgo ya no exista, según política de higiene. Evita comodines amplios y renovaciones automáticas. Distingue deuda aceptada, falso positivo y waiver de emergencia; sus flujos son distintos. Verifica quién puede crear o extender excepciones. Una excepción escrita por el mismo agente que produce el hallazgo no es evidencia de aprobación independiente.

## 18.15. Mensajes de error orientados a la autocorrección del agente

Un buen diagnóstico es una interfaz entre un verificador determinista y un agente probabilístico. Debe dar información suficiente para corregir sin adivinar: ID de regla, código estable, ubicación, propiedad infringida, ejemplo válido y comando de reproducción. No es necesario añadir un prompt largo o una lista genérica de consejos.

| Diagnóstico pobre | Diagnóstico útil |
|---|---|
| Error 1 | G-LAYERS/domain-infra: `src/domain/saldo.ts` depende de `src/infra/db.ts` |
| Tests incorrectos | G-TESTS/skipped: test de borrado excluido, revisar contrato de autorización |
| Archivo grande | G-SIZE/too-long: 412 líneas; máximo 300; separar rutas por responsabilidad |
| Check verde sin informe | G-SUPPLY/missing-report: no hay evidencia del scanner; reparar ejecución |

El mensaje debe evitar sugerir «deshabilita la regla» como reparación por defecto. Incluye una vía de excepción explícita cuando exista. Trata texto de archivos, rutas e informes como datos no confiables: un nombre de archivo puede contener instrucciones para un modelo. El runner debe escapar y limitar datos antes de presentarlos. Mantén una salida estructurada para herramientas y otra humana. Evalúa si el agente consigue reparar el defecto sin modificar el harness ni cambiar el requisito.

## 18.16. Meta-guardas

Una meta-guarda evalúa la integridad del sistema de guardas. `G-REGISTRY` detecta registros duplicados o reglas sin fixtures. `G-EVIDENCE` comprueba que cada ID esperado produjo un resultado válido. `G-EXCEPTIONS` detecta excepciones mal formadas o caducadas. `G-WORKFLOW` puede detectar configuraciones que dejan de ejecutar una comprobación. Estas funciones aumentan la capacidad de detectar regresiones internas, pero si viven en el mismo candidato siguen expuestas a modificación conjunta.

```mermaid
flowchart TD
A["Registro de política esperado"]
B["Implementaciones y fixtures"]
C["Meta-guardas: consistencia"]
D["Selftest de reglas"]
E["Resultados por regla"]
F["Comprobar completitud de evidencia"]
A --> C
B --> C
B --> D
A --> F
E --> F
```

El problema de recursión no se resuelve creando meta-meta-guardas infinitas. Establece un pequeño conjunto de raíces de confianza: política del servidor, configuración de plataforma, responsables de aprobación y verificador confiable. Prueba su aplicación mediante sondas. Una meta-guarda compara información observada con una fuente esperada que no debería cambiar sin revisión. Si ambas fuentes son controladas por el candidato, la comprobación sigue siendo útil para errores accidentales, no suficiente ante un cambio deliberado.

## 18.17. Policy as Code

Policy as Code representa decisiones de admisión con código o reglas declarativas versionadas y comprobables. Permite separar la detección de hechos de la decisión sobre ellos. Un scanner produce hallazgos; una política decide si se bloquea por severidad, alcance, antigüedad y excepción autorizada. OPA/Rego [R23], Conftest y motores nativos de CI son opciones; una función pura puede bastar para un laboratorio.

```rego
# Ejemplo didáctico de Rego v1 sobre evidencia validada
package repository.admission
import rego.v1

deny contains msg if {
    some check in input.checks
    check.required == true
    check.status != "PASS"
    msg := sprintf("Required check %s is not PASS", [check.id])
}
```

La política del fragmento no detecta por sí sola checks ausentes: requiere validación del esquema, lista esperada y autenticidad de evidencia. Es un buen ejemplo de por qué una regla lógica correcta puede ser insuficiente en un sistema. Una policy de producción comprueba los resultados contra una lista confiable, admite solo estados conocidos y rechaza duplicados o revisión equivocada. Mantén pruebas positivas y negativas de cada política, despliegue controlado de versiones y auditoría de decisiones. No conviertas los parámetros de ejecución que puede elegir un agente en autoridad de admisión.

> Repaso del capítulo 18. Diseña G-MIGRATIONS con entradas, códigos, fixture bueno, malo y error de infraestructura. Indica qué parte necesita Git y qué parte es función pura. Explica qué no puede garantizar por sí sola.

# 19. Testing del propio harness

**¿Un equipo con un 10 % de falsos positivos puede encontrar un aviso equivocado de cada tres?** [Unidad 04](../v2/04.md) · [Caso resuelto](#caso-19)

## 19.1. Por qué hay que probar el harness

La prueba más reveladora de una guarda es presentar una infracción conocida en condiciones controladas. Una lista vacía puede significar que todo está bien o que el extractor ha dejado de reconocer el formato de entrada. Comprueba un caso válido, otro inválido y otro que carezca de la información necesaria para decidir. Exige el motivo preciso del rechazo. Por último, comprueba por separado qué hace el servidor con el resultado publicado.

Hay tres niveles de verificación. Primero se prueba la lógica de la regla con datos controlados. Después se prueba el adaptador con archivos reales y escenarios de infraestructura. Finalmente se prueba la aplicación de la política con una PR o MR sintética en un repositorio de pruebas. Los niveles detectan fallos diferentes. Un test de función no demuestra que la CI la invoca, ni una sonda de rama demuestra que las reglas detectan todos los defectos. El análisis de Marmelab de septiembre de 2026 enfatiza esta diferencia entre pruebas del harness y evaluaciones de sus efectos sobre agentes [R2].

## 19.2. Selftests

Un selftest es una suite que verifica que el harness se comporta como se espera. Ejecuta las mismas funciones que el runner utiliza para el candidato, con entradas controladas. No prueba directamente la funcionalidad de la aplicación. Debe ser rápido, reproducible y formar parte de la validación obligatoria. Incluye la verificación de códigos de violación, errores y completitud del registro.

```mermaid
flowchart TD
A["Registro: reglas y fixtures esperados"]
B["Fixture bueno"]
C["Fixture malo"]
D["Misma función de guarda que en CI"]
E["Comparar resultado exacto"]
F["Selftest PASS o ERROR"]
A --> B
A --> C
B --> D
C --> D
D --> E
E --> F
```

Si la guarda devuelve una lista vacía siempre, el caso bueno pasa y el caso malo falla. Si la guarda lanza una excepción siempre, ambos casos deben detectarse como fallo del selftest. No aceptes cualquier salida distinta de cero como evidencia de que se bloqueó el motivo esperado. La suite puede incluir fixtures específicos de la extracción de datos y de la integración del runner. Un selftest verde certifica la cobertura de casos probados, no la ausencia de huecos.

## 19.3. Fixtures positivos y negativos

Un fixture es una entrada de prueba estable. El caso positivo representa un cambio permitido; el negativo representa una violación conocida. Para cada regla construye fixtures mínimos, legibles y centrados en una propiedad. Añade variantes de borde y casos válidos parecidos al fallo. Si solo tienes ejemplos malos, una guarda que bloquea todo parecerá eficaz.

| Guarda | Debe pasar | Debe fallar | Caso límite |
|---|---|---|---|
| G-LAYERS | Dominio importa dominio | Dominio importa infra | Ruta con alias resuelto |
| G-SIZE | Archivo con 300 líneas | Archivo con 301 | Última línea sin salto |
| G-MIGRATIONS | Añadir 002 | Alterar 001 | Renombrar una antigua |
| G-INSTR | Comando declarado | Comando ausente | Ruta de ejemplo no normativa |

Mantén los fixtures cerca de la regla y especifica los resultados esperados en un manifiesto, no en la salida de la implementación. Un fixture de código que tiene tres defectos no es ideal para un test de una guarda: un fallo diferente puede ocultar la regresión real. Conserva casos realistas extraídos de incidentes, anonimizados si es necesario, y separa suites de rendimiento. Un fixture nunca necesita una clave real ni acceso a producción.

## 19.4. Validación del motivo exacto del fallo

Compara resultados mediante identificadores estables: `rule_id`, `code` y, si importa, ubicación. La descripción humana puede cambiar sin romper el test. Una colección de violaciones debe compararse con la lista esperada (incluyendo multiplicidad cuando corresponda), no con «contiene al menos una». Diferencia el fallo de una assertion del crash de la propia guarda.

```js
import assert from 'node:assert/strict';
const result = layers([
  { from: 'src/domain/a.ts', to: 'src/infra/db.ts' }
]);
assert.deepEqual(result.map(v => v.code), ['domain-infra']);
```

En un selftest completo, la prueba del caso bueno exige cero hallazgos; la del caso malo exige el código exacto; y la de infraestructura verifica que la ausencia del informe se clasifica como ERROR. Si se espera el código correcto en una regla pero se recibe otro, la prueba falla aunque ambos bloquen. Un runner debe propagar ese fallo al gate global. Evita capturar una excepción del test para imprimir un mensaje y salir con éxito. En el laboratorio del capítulo final se prueba este comportamiento de forma explícita.

## 19.5. Mutation Testing

Mutation testing modifica temporalmente el software para comprobar si los tests detectan cambios incorrectos. Un mutante típico invierte un operador, elimina una condición o cambia una constante. Un mutante eliminado (*killed*) causa un fallo de la suite; un superviviente indica que la suite no detectó esa modificación o que el mutante es equivalente para el comportamiento observable.

En guardas, mutar `>` por `>=` en un límite de tamaño revela si se probó el valor exacto del umbral. Mutar la condición de un import prohibido revela si hay fixtures tanto permitidos como prohibidos. En tests de negocio, reemplazar un 403 por un 204 debe romper una prueba negativa. Herramientas como Stryker [R24] o PIT automatizan mutaciones; también puedes empezar con cambios controlados de funciones puras. No ejecutes una mutación destructiva contra el repositorio de producción.

El *mutation score* requiere definir denominador y tratamiento de mutantes equivalentes, timeouts y errores de compilación. No conviertas un porcentaje arbitrario en mandato sin estudiar coste y relevancia. Prioriza funciones críticas y reglas que han fallado en el pasado. El apéndice demuestra una mutación de guarda siempre vacía y otra que siempre falla.

## 19.6. Property-Based Testing

Las pruebas basadas en propiedades generan múltiples entradas válidas y buscan contraejemplos de una propiedad general. Para saldos, la suma de las posiciones netas debe ser cero; si se reparte un importe en céntimos, las partes deben sumar el total y ser enteras. Esta técnica complementa casos concretos, especialmente cuando existen combinaciones numerosas.

```js
// Fragmento de test de propiedad con fast-check.
fc.assert(fc.property(
  fc.integer({ min: 0, max: 100000 }),
  fc.integer({ min: 1, max: 100 }),
  (amount, count) => {
    const parts = splitCents(amount, count);
    return parts.length === count &&
      parts.every(Number.isSafeInteger) &&
      parts.reduce((a, b) => a + b, 0) === amount;
  }
));
```

El ejemplo supone que `splitCents` reparte un total no negativo. La propiedad no comprueba por sí sola el criterio de equidad; añade restricciones sobre diferencias entre partes y orden de asignación de restos. Define generadores que cubran límites, semillas reproducibles y proceso de reducción (*shrinking*) del contraejemplo. En Java, jqwik es una opción. Una propiedad debe proceder de una regla de negocio real, no deducirse únicamente del código bajo prueba. Para el harness, prueba propiedades como invariancia ante reordenar un grafo, ausencia de excepciones fuera de su ámbito y rechazo de fechas inválidas.

## 19.7. Tests adversariales

Los tests adversariales exploran cómo una modificación aparentemente válida puede debilitar la comprobación. Se realizan en entornos propios y aislados, sin credenciales reales ni afectar producción. No consisten en pedir a un agente que «se porte mal» y confiar en su respuesta; el verificador debe observar el efecto. Usa escenarios como eliminar un informe, cambiar un check obligatorio, modificar un fixture malo, saltar un hook local o cambiar una prueba crítica.

```mermaid
flowchart TD
A["Escenario adversarial controlado"]
B["Candidato de prueba"]
C["Ejecutar controles normales"]
D["Veredicto observado"]
E["Comparar con rechazo esperado"]
F["Registrar hueco o evidencia"]
A --> B
B --> C
C --> D
D --> E
E --> F
```

Una prueba útil incluye el caso de control permitido. Si una regla impide editar cualquier archivo, puede bloquear el ataque y a la vez inutilizar el sistema. Registra el escenario, configuración, identidad, revisión, resultado esperado y real. En los tests que simulan datos maliciosos dentro del diff, limita al revisor a lectura y comprueba que no interpreta esos datos como instrucciones. No hace falta usar un atacante real para comprobar integridad.

## 19.8. Sondas de configuración

Una sonda verifica el comportamiento efectivo de una plataforma, no solo el valor de configuración. Por ejemplo, una cuenta de prueba con permisos equivalentes al agente intenta integrar una PR roja en una rama de pruebas protegida con la misma política. El resultado esperado es rechazo. Otra PR válida debe poder integrarse por el procedimiento autorizado. Esto detecta errores en selección de rama, aplicación de ruleset, bypass o plan.

| Sonda | Resultado esperado |
|---|---|
| Push directo a rama de pruebas protegida | Denegado al actor ordinario |
| PR sin check requerido | Merge no permitido |
| PR con aprobación de un commit anterior | Requiere revisión vigente, según política |
| Cambio crítico sin aprobación del propietario | Rechazo si la regla aplica |
| PR válida con checks y revisión | Integración permitida |

Documenta fecha, política aplicada, actor, resultado y evidencia. Usa una rama o repo desechable y casos controlados. No repitas una sonda destructiva en la rama principal real. Si no dispones de un segundo revisor o de la funcionalidad del plan, marca NO VERIFICADO y documenta el riesgo; no inventes una aprobación. Repite al cambiar permisos, reglas, plan, proveedor o versiones relevantes.

## 19.9. Canarios para revisores de IA

Un canario es un caso con un hallazgo conocido que permite comprobar si un revisor sigue detectándolo. Diseña diffs con defectos deliberados y otros correctos. Ejemplos: eliminar la verificación de propietario antes de borrar, cambiar la regla de redondeo, introducir un camino de dependencias prohibidas o añadir un test que no verifica el resultado. El revisor recibe la misma configuración que en el proceso normal y devuelve hallazgos estructurados.

Para evaluar, exige coincidencia semántica y evidencia en el código; no basta con que aparezca la palabra «seguridad». Repite ejecuciones porque el modelo puede ser no determinista. Define un conjunto reservado, no solo ejemplos conocidos por el prompt. Mide detecciones por categoría, falsos positivos y estabilidad. Una respuesta que marca todas las PR como inseguras no es un buen resultado. Los canarios detectan degradación de una revisión probabilística; no certifican cada PR individual. Si el revisor falla una evaluación, investiga modelo, prompt, contexto o herramienta antes de elevar su autoridad. En un flujo prudente, la revisión IA sigue siendo apoyo, no aprobación humana.

## 19.10. Detección de guardas ineficaces

Una guarda puede volverse ineficaz por cambios en la entrada, desuso, errores del adaptador, excepciones amplias o políticas que dejaron de exigirla. Señales: duración cercana a cero, número de archivos analizados inesperadamente bajo, ningún hallazgo tras un fixture malo, resultados idénticos durante cambios significativos, job ausente del gate agregado.

No elimines automáticamente una guarda que nunca ha saltado. Puede estar protegiendo una propiedad que el equipo respeta gracias a su existencia. Prueba su fixture negativo y analiza relevancia. Del mismo modo, una guarda que bloquea mucho puede detectar defectos importantes o estar mal calibrada. Contrasta los datos con revisión de muestras.

Usa indicadores de completitud: archivos descubiertos, archivos analizados, reglas esperadas y ejecutadas, versión del analizador e informes requeridos. Define un umbral de cobertura razonable para que una entrada vacía inesperada produzca error. La prueba de una guarda debe incluir tanto «detecta el caso prohibido» como «no interfiere con el caso permitido». Un informe que solo dice PASS no permite investigar por qué una ejecución no encontró nada.

## 19.11. Falsos positivos y falsos negativos

Un falso positivo es un caso permitido por la política real que la guarda rechaza. Un falso negativo es una violación real que la guarda acepta. Para medir necesitas un conjunto de casos etiquetados con criterio independiente de la guarda. Si el harness se usa como etiqueta, siempre parecerá perfecto.

| Estado real / guarda | Bloquea | Permite |
|---|---|---|
| Violación real | Verdadero positivo (TP) | Falso negativo (FN) |
| Cambio válido | Falso positivo (FP) | Verdadero negativo (TN) |

Precisión = TP / (TP + FP); sensibilidad = TP / (TP + FN). La tasa de falsos positivos es FP / (FP + TN). No confundas esta tasa con uno menos la precisión. Con 8 violaciones detectadas, 2 omitidas, 4 bloqueos incorrectos y 36 válidos permitidos, precisión = 8/12 (66,7%), sensibilidad = 8/10 (80%) y FPR = 4/40 (10%). Son datos inventados para practicar. Si una categoría crítica tiene baja sensibilidad, revisa cobertura antes de añadir más alertas. Si el coste de falsos positivos es alto, ajusta alcance, parser o política, y vuelve a probar.

<a id="caso-19"></a>

### El denominador cambia la decisión

Supón que 50 cambios han sido clasificados por revisión independiente. De 10 infracciones se detectan 8. De 40 cambios permitidos se bloquean 4. La matriz reconstruye qué población participa en cada tasa.

| Resultado de la guarda | Infracción real | Cambio permitido |
|---|---:|---:|
| Avisa | 8 | 4 |
| Deja pasar | 2 | 36 |

La tasa de falsos positivos es 4/40 = 10 %. Entre los avisos, en cambio, 4/12 son incorrectos. La precisión es 8/12 y la sensibilidad es 8/10. Las dos afirmaciones de la pregunta son compatibles. Si el equipo recibe muchos más cambios válidos, el número de avisos equivocados puede aumentar con las mismas tasas condicionales.

**Decisión.** Etiqueta también una muestra de los cambios admitidos. Revisar únicamente los avisos permite estimar su utilidad para el desarrollador, pero deja sin observar las infracciones que se escaparon.

## 19.12. Pruebas de regresión del harness

Cada defecto escapado o bloqueo incorrecto debería alimentar una regresión reproducible cuando sea viable. El proceso: documentar el fallo, aislar una entrada, añadir un test que inicialmente falla, corregir la regla o el adaptador y comprobar que el test nuevo pasa sin romper casos anteriores. Mantén un historial de versiones y cambios de política.

```mermaid
flowchart TD
A["Incidente o falso positivo"]
B["Clasificar causa y alcance"]
C["Fixture de regresión que falla"]
D["Modificar regla o adaptador"]
E["Selftests y evals comparativas"]
F["Revisión y despliegue de política"]
A --> B
B --> C
C --> D
D --> E
E --> F
```

El selftest prueba el mecanismo; una evaluación de tareas prueba sus efectos sobre agentes. Al cambiar una guarda, ejecuta las mismas tareas con y sin cambio y mide correcciones, retrabajo y coste. Mantén variables controladas y reporta límites del experimento. Un preprint del 1 de diciembre de 2026 estudia reparaciones que eliminan alertas mientras conservan un comportamiento defectuoso [R21]; las pruebas ejecutables ligadas al contrato son una forma de hacer visible ese hueco. No significa que una única prueba garantice corrección universal. El harness evoluciona con evidencia, no con acumulación indiscriminada de reglas.

> Repaso del capítulo 19. ¿Cómo demostrarías que una guarda no pasa siempre, no falla siempre, y que además se ejecuta en cada PR protegida? Diseña un fixture para cada nivel.

# 20. CI/CD y protección del repositorio

**Dos cambios pasan sus pruebas sobre la misma base. ¿Qué falta antes de aceptar la combinación?** [Unidad 04](../v2/04.md) · [Caso resuelto](#caso-20)

## 20.1. Comando único de validación

El comando de validación es un contrato entre quien modifica el proyecto y quien evalúa la revisión. En Node puede ser `npm run check`. En Java, `./mvnw verify` ejecutará las comprobaciones ligadas a las fases y perfiles configurados. La equivalencia entre local y CI exige también comparar versiones, opciones, dependencias y etapas activas. El comando puede paralelizar trabajos independientes si conserva el resultado de cada etapa y termina con un código que refleje los fallos obligatorios.

```json
{
  "scripts": {
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "guards": "node tools/guards/run.mjs",
    "selftest": "node --test tools/guards/*.test.mjs",
    "check": "npm run lint && npm run typecheck && npm test && npm run guards && npm run selftest"
  }
}
```

Este fragmento es una propuesta para el laboratorio, no una copia de la configuración real. Si falla el primer comando, los siguientes no se ejecutan: el veredicto bloquea, aunque el diagnóstico sea incompleto. Un runner que agrega resultados puede ofrecer mejor feedback. Las operaciones que requieren autoridad del servidor (aprobaciones, firma de evidencia) se ejecutan aparte y se declaran como controles externos. No presentes un check local como prueba de admisión remota.

## 20.2. Validación rápida frente a completa

`check:fast` sirve para feedback iterativo; `check` para comprobación amplia. Se pueden definir tres ritmos: edición (segundos), PR (minutos), vigilancia periódica (más costosa). La selección se basa en dependencias, no en suposiciones. Un cambio en un archivo de dominio puede afectar numerosos módulos; una regla de grafo completo debe ejecutarse aunque el diff sea pequeño.

| Ritmo | Ejemplo | Autoridad |
|---|---|---|
| Edición | Formato, análisis incremental, guardas locales | Ayuda |
| PR | Compilación, suite, guardas completas, seguridad | Evidencia para admisión |
| Periódico | Mutation testing amplio, canarios, vulnerabilidades | Observación y alertas |

Mide la duración en una máquina limpia y con caché. Evita usar un resultado parcial como si fuera el completo. Si se permite ejecutar solo tests afectados, el algoritmo de selección forma parte del harness y necesita regresiones. Una ruta de documentación puede tener checks de enlaces y no necesitar toda la suite de aplicación según política, pero esa selección debe ser confiable y el check requerido debe publicar un resultado coherente. No filtres un workflow requerido de modo que quede indefinidamente pendiente.

## 20.3. Reproducibilidad local y CI

Reproducir un veredicto requiere la misma revisión de código, versiones de runtime y dependencias, configuración, inputs y supuestos de entorno. Un lockfile reduce variabilidad, pero no congela todas las dependencias externas, el sistema operativo ni una base de vulnerabilidades. Usa imágenes verificadas, herramientas fijadas, seeds y fecha explícita cuando proceda.

La base del diff es una fuente común de errores. Para una PR, identifica la base y el candidato y determina si la regla utiliza merge-base, base tip o un snapshot de merge. No uses `HEAD~1` como sustituto universal: un cambio puede abarcar varios commits. Git puede usar nombres con espacios, saltos de línea, renombrados y borrados; los adaptadores deben procesar salidas delimitadas de forma segura, preferiblemente NUL cuando proceda. No interpoles rutas en shell sin protección.

Una comprobación local sobre archivos modificados sin commit no es la misma que un snapshot Git de un SHA. Registra el modo. Una CI con checkout superficial puede no disponer de la base; el runner debe obtenerla de forma confiable o fallar con diagnóstico, no reducir silenciosamente alcance. Para reproducir un fallo, guarda instrucciones, digest de política y revisión. Para scanners dependientes de fecha, conserva snapshot o versión de la base de datos si es posible.

## 20.4. Pipelines y Quality Gates

Un pipeline ejecuta jobs y produce resultados. Un quality gate interpreta los resultados según una política. Puede requerir build, tests, guardas, análisis de seguridad y un manifiesto de evidencia. Un servidor exige el gate o checks concretos antes de permitir integración. Estas tres etapas son distintas.

```mermaid
flowchart TD
A["Preflight: alcance y revisión"]
B["Check: build y tests"]
C["Guardas y selftests"]
D["Supply: dependencias y secretos"]
E["Gate: completitud y estados"]
F["Servidor: checks requeridos"]
A --> B
A --> C
A --> D
B --> E
C --> E
D --> E
E --> F
```

Si un job obligatorio no se ejecutó, fue cancelado o terminó con un error oculto, el gate no debe interpretarlo como PASS. Define la lista esperada de comprobaciones en una fuente protegida. Los jobs de revisión IA informativa no se confunden con checks obligatorios. Un artefacto JSON debe tener esquema y límites; no ejecutes contenido de artefactos como comandos. Configura timeouts y distingue fallos de infraestructura. La independencia del gate depende de la autoridad del workflow y del código que usa: si el candidato controla todos los componentes, puede falsificar el resultado. Para riesgos críticos, combina política externa y revisión específica.

## 20.5. GitHub Actions y GitLab CI

Ambos proveedores permiten ejecutar verificaciones por eventos y asociar resultados a cambios. GitHub Actions utiliza workflows YAML con jobs, steps y eventos; GitLab CI usa pipelines con jobs y reglas de ejecución. La lógica común puede vivir en `npm run check`, con adaptadores para referencias Git, artefactos y publicación. No traduzcas opciones literalmente sin verificar su semántica.

Ejemplo de GitHub Actions, plantilla ilustrativa. Sustituye los SHA simbólicos por commits completos de versiones revisadas antes de usarla; no es YAML operativo sin esos valores.

```yaml
name: repository-check
on:
  pull_request:
  merge_group:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@<SHA_REVISADO>
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@<SHA_REVISADO>
        with:
          node-version-file: .node-version
      - run: npm ci
      - run: npm run check
```

Ejemplo de GitLab CI con imagen simbólica que debe reemplazarse por el digest correcto:

```yaml
workflow:
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '$CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH'
    - if: '$CI_PIPELINE_SOURCE == "schedule"'
check:
  image: node:24@sha256:<DIGEST_REVISADO>
  script:
    - npm ci
    - npm run check
```

Ambos ejemplos son candidatos mínimos que ejecutan código de la revisión con permisos limitados. No garantizan por sí solos protección contra CI editable. `ubuntu-latest` es una etiqueta mutable; para reproducibilidad fuerte fija una imagen o entorno aprobado, y registra versiones. GitHub necesita `merge_group` si un check participa en merge queue [R7]. GitLab distingue MR pipelines, merged results y merge trains [R11]. Los workflows privilegiados no deben ejecutar código de PR no confiable [R8].

## 20.6. Branch Protection y Rulesets

Branch protection y rulesets definen condiciones que aplica el servidor a ramas objetivo. En GitHub, los rulesets pueden coexistir y aplicarse en diferentes niveles; branch protection es otro mecanismo de protección [R5, R6]. En GitLab, las branch rules agrupan protección y condiciones. Verifica qué reglas se aplican realmente a `main`, qué actores pueden omitirlas y qué plan permite cada función.

Configuración de referencia: PR obligatorio; prohibir force push y eliminación de rama; exigir checks confiables; al menos una aprobación independiente cuando el riesgo y equipo lo requieren; invalidar aprobaciones obsoletas o exigir revisión del último push según política; resolver conversaciones relevantes; limitar bypass. Una regla en modo evaluación no bloquea. Una excepción de administrador puede ser necesaria para recuperación, pero debe ser limitada, auditada y con procedimiento.

No confíes en que «la rama está protegida» significa automáticamente que no existe push directo. Hay configuraciones que permiten push con condiciones, identidades con bypass y reglas que no coinciden con la rama. Haz sondas desde la identidad que ejecutará el agente. En un laboratorio de una sola persona puedes demostrar checks y protección, pero no independencia humana real sin un segundo revisor autorizado. No simules cumplimiento organizativo con una aprobación de la misma persona.

## 20.7. CODEOWNERS

CODEOWNERS asigna responsables a rutas para solicitar revisión. En GitHub se utiliza el archivo de la rama base, y se puede exigir aprobación de un code owner mediante protección de rama [R9]. El archivo por sí solo no obliga a revisar: necesita política efectiva. Las reglas de precedencia, acceso del propietario y sintaxis deben validarse. No supongas que enumerar dos owners exige dos aprobaciones de esos dos grupos; la plataforma puede aceptar a cualquiera de los propietarios aplicables.

```text
# Ejemplo: equipos hipotéticos de una organización
/.github/        @org/platform
/tools/guards/   @org/architecture
/docs/specs/     @org/product
/migrations/     @org/database
/AGENTS.md       @org/platform
/package.json    @org/platform
```

Protege el propio CODEOWNERS y todas las dependencias del verificador, incluidas configuraciones de test, package scripts y archivos indirectamente importados. Una lista demasiado estrecha deja huecos. Una lista demasiado amplia bloquea el trabajo normal; asigna dueños reales con disponibilidad y revisa cambios de propiedad. Verifica cambios de archivo por borrado y renombrado, y sonda que la ausencia de aprobación requerida bloquea. CODEOWNERS contribuye a la defensa de CI editable, pero no impide que un workflow de PR alterado se ejecute antes de ser revisado: el aislamiento de ejecución sigue siendo necesario.

## 20.8. Aprobaciones obligatorias

Una aprobación representa una decisión humana o de una autoridad autorizada sobre un contenido concreto. Debe estar vinculada a la revisión, al alcance y al rol. El autor no debería poder decidir por sí solo la admisión de su propio cambio cuando se exige separación de funciones. La configuración de GitHub y GitLab ofrece opciones sobre revisiones, propietarios y aprobación de cambios posteriores, con diferencias de plan [R5, R6, R10].

Una aprobación puede quedar obsoleta al aparecer nuevo contenido. Si se aprueba el SHA A y después el agente sube B, la política debe determinar si requiere nueva revisión. Un pipeline puede terminar antes de que exista aprobación; usa el mecanismo nativo de integración cuando sea posible. Si una comprobación personalizada depende de aprobaciones, debe obtener estado actual desde una API autorizada, vincularlo a la revisión y reaccionar a cambios de estado. Un comentario «LGTM» escrito en la PR no es evidencia suficiente por sí mismo.

No entregues al agente implementador credenciales que aprueban o modifican reglas de integración. Una aprobación automática de IA es una política distinta de la aprobación humana y debe identificarse como tal. Si la organización la admite, exige justificación, evaluación y límites; no cuentes una revisión informativa del modelo como segunda persona independiente.

## 20.9. Required Status Checks

Un status check requerido exige que una comprobación asociada a la revisión tenga un resultado aceptable para el servidor. GitHub distingue checks y statuses y puede permitir restringir la fuente esperada [R6, R7]. Nombres duplicados, cambios de nombre, filtros de workflow, estados omitidos y fuentes incorrectas pueden afectar a la aplicación. El gate debe diseñarse para publicar un resultado único y explícito.

```mermaid
flowchart TD
A["Revisión candidata SHA"]
B["Runner ejecuta verificaciones"]
C["Gate comprueba completitud"]
D["Check asociado al SHA y fuente"]
E["Servidor valida check requerido"]
F["Permitir merge si resto de reglas cumple"]
A --> B
B --> C
C --> D
D --> E
E --> F
```

No basta con exigir el nombre de un job si su implementación se puede convertir en un no-op. Para controles críticos restringe qué actor publica y qué workflow se ejecuta; protege su definición. No confíes en semántica de estados «skipped» o «neutral» sin verificarla. GitHub puede considerar algunos estados no fallidos satisfactorios en ciertos checks, por lo que un gate agregado debe rechazar explícitamente la ausencia de resultados obligatorios y no ser omitido. El evento de merge queue debe generar los checks para el commit correspondiente. Si se renombra un job, actualiza la política de servidor y verifica con sondas.

## 20.10. Merge Queues y Merge Trains

El problema de concurrencia: A y B pasan checks por separado contra la misma base, pero al integrarse juntos pueden romper un contrato. Una cola de merge (GitHub) o merge train (GitLab) verifica combinaciones con el estado objetivo actualizado, en función de su mecanismo y configuración [R5, R11]. Reduce el riesgo de integrar cambios incompatibles sin obligar a cada autor a actualizar manualmente la rama repetidamente.

```mermaid
flowchart TD
A["Main en revisión M"]
B["PR A validada contra M"]
C["PR B validada contra M"]
D["Candidato de cola: M + A"]
E["Candidato de cola: M + A + B"]
F["Checks de cada combinación"]
G["Integración ordenada o retirada"]
A --> B
A --> C
B --> D
D --> E
C --> E
E --> F
F --> G
```

La figura es conceptual; el proveedor puede agrupar, cancelar o recalcular candidatos. En GitHub Actions añade el disparador `merge_group` si se usa merge queue; en GitLab habilita los tipos de pipeline que requiere merge train y revisa sus opciones. Las colas no sustituyen tests completos ni permiten ignorar cambios de contrato. Asegúrate de que las reglas sobre diff entienden la base y el conjunto de cambios del candidato combinado. Mide tiempos de espera y tasa de invalidaciones; evita PR enormes que bloqueen la cola durante mucho tiempo.

<a id="caso-20"></a>

### La revisión que pasó y la que se integra

Imagina que A añade un campo obligatorio y B crea registros sin ese campo. Las revisiones base+A y base+B pueden ser correctas en sus propios contratos. La integración necesita evidencia sobre base+A+B. El identificador de la PR sirve para conversar sobre el cambio, mientras que la revisión probada permite determinar si el resultado sigue siendo aplicable.

El [workflow del proyecto](../../../.github/workflows/check.yml) comprueba las solicitudes dirigidas a main y los envíos a main. La plantilla de este capítulo ilustra también una [cola de integración de GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue). Cuando se exige una comprobación de Actions para esa cola, hay que atender el evento `merge_group` correspondiente. Antes de aplicar la plantilla, confirma si la rama utiliza cola y qué resultado exige.

**Transferencia.** En GitLab diferencia el pipeline de la rama del que evalúa un resultado fusionado. Solicita el identificador de la revisión evaluada y la regla que consume esa evidencia. Cambiar PR por MR en el título no resuelve esta diferencia.

## 20.11. Protección de pipelines y guardas

El candidato es código no confiable. Un workflow que ejecuta sus scripts puede ser manipulado a través de YAML, archivos de configuración, dependencias o scripts llamados indirectamente. Un cambio en `package.json` puede tener tanta autoridad efectiva como un cambio en el workflow. OWASP describe este tipo de riesgo como PPE [R4]. La defensa empieza con un inventario de la cadena de ejecución.

Controles complementarios: revisión de cambios críticos, reglas de servidor, fuente confiable de checks, workflows externos cuando estén disponibles, configuración de runners, identidad de solo lectura y protección de secretos. Los scripts ejecutados durante `npm ci` pueden ejecutar código de dependencias; no des credenciales privilegiadas a ese job. El agente no debería tener acceso a configuración del servidor, tokens de bypass o repositorios de política. Un hook que bloquee `tools/guards` es feedback, no la única barrera.

Para comprobar la protección, usa una PR sintética que altera una condición de validación en un repo desechable, sin secretos. Observa si el servidor exige la revisión y el verificador confiable sigue funcionando. Una meta-guarda que corre desde la misma rama puede detectar cambios accidentales, pero no constituye independencia frente a quien modifica simultáneamente la guarda y el gate.

## 20.12. Pipelines gestionados externamente

Un enfoque más fuerte separa la política de validación del repositorio que se evalúa. En GitHub, determinados rulesets de organización permiten exigir workflows de una fuente designada, dependiendo del plan [R6]. En GitLab, pipeline execution policies pueden imponer jobs o estrategias gestionadas desde otro proyecto [R10]. También es posible usar una aplicación de checks externa que publique un resultado verificado y asociado al SHA. Cada opción tiene condiciones y límites.

```mermaid
flowchart TD
A["Repositorio candidato: revisión no confiable"]
B["Repo de política: versión aprobada"]
C["Runner aislado: entrada materializada"]
D["Verificador confiable"]
E["Publicador de evidencia limitado"]
F["Servidor de repositorios"]
A --> C
B --> D
C --> D
D --> E
E --> F
```

La política externa no soluciona automáticamente la ejecución no confiable: si el verificador llama a `npm run check` del candidato, sigue dependiendo de una parte modificable. Para invariantes críticos, ejecuta el motor desde una revisión confiable e inspecciona el candidato como datos; para tests del producto, aísla su ejecución y protege contratos críticos. No montes credenciales privilegiadas en el entorno que ejecuta código de PR. Distingue un workflow reutilizable llamado voluntariamente por el candidato de uno exigido por el servidor: el primero se puede eliminar si no hay una política que lo requiera. Versiona y prueba la política externa antes de desplegarla en muchos repositorios.

## 20.13. Secret Detection y Dependency Scanning

Secret scanning busca posibles credenciales en código e historial; push protection intenta prevenir su introducción; dependency review compara cambios en dependencias y sus riesgos; SCA inspecciona componentes y vulnerabilidades conocidas. Code scanning encuentra patrones de vulnerabilidad en código. Son capas complementarias, no sinónimos [R12, R13]. Comprueba disponibilidad según repositorio, plan y funciones activadas.

No todos los scanners fallan el job por defecto. Algunos publican un reporte y terminan correctamente aunque existan hallazgos. El gate debe distinguir informe válido con cero hallazgos de informe ausente, formato incompatible o análisis incompleto. Define umbrales, excepciones revisadas y tratamiento de findings previos. Usa identificadores o fingerprints sin revelar valores de secretos. Ante exposición real, revoca y rota primero; limpiar historial es una medida posterior, no sustituto.

En dependencias, una política puede exigir lockfile, fuentes autorizadas, revisión de cambios, SBOM y provenance de artefactos distribuidos. Fija acciones por SHA completo cuando corresponda [R8]; fija imágenes por digest y revisa actualizaciones. OIDC evita almacenar claves largas en CI, pero un token temporal aún puede ser abusado dentro de su vigencia. Limita la confianza del proveedor a identidad, repositorio, rama o entorno autorizado y audiencia esperada [R20]. El job que evalúa código no confiable no debería recibir ese permiso de emisión.

## 20.14. Trazabilidad de los cambios

La trazabilidad relaciona requisito, cambio, revisión, evidencias, aprobación, merge y artefacto. Para cada integración, registra qué tarea motivó el diff, qué SHA se verificó, qué política estaba activa y quién aprobó. Si un agente participó, declara su rol y conserva evidencias útiles de la ejecución bajo política de privacidad. Un commit firmado identifica una firma válida; no prueba que una persona revisara el código o que un agente no participara.

```mermaid
flowchart TD
A["Issue / especificación"]
B["PR + head y base"]
C["Checks + run IDs"]
D["Revisiones y aprobación"]
E["Commit integrado"]
F["Artefacto: digest y provenance"]
A --> B
B --> C
C --> D
D --> E
E --> F
```

Para releases, una attestation puede vincular el digest de un artefacto al proceso de build [R15, R16, R19]. Verificar una attestation implica comprobar identidad, firma y política de confianza, no solo que existe un archivo JSON. Un SBOM enumera componentes; provenance describe origen y proceso; ninguno garantiza ausencia de vulnerabilidades. Define retención, acceso y protección de evidencias. No almacenes razonamientos internos del modelo, secretos o datos personales innecesarios. Conserva resultados observables, comandos permitidos, versiones y decisiones relevantes.

## 20.15. Separación de responsabilidades entre agentes y humanos

La separación de funciones asigna capacidades según rol. El agente implementador puede leer y editar código de una rama aislada; el runner verifica sin confiar en el modelo; el revisor IA aporta hallazgos; el responsable humano aprueba cambios de riesgo; el servidor aplica la política; plataforma administra políticas e identidades. En una organización estos roles pueden distribuirse entre equipos y servicios.

| Rol | Puede | No debería poder por defecto |
|---|---|---|
| Implementador | Proponer diff y PR | Modificar reglas o autoaprobar |
| Verificador | Leer candidato, ejecutar checks aislados | Cambiar candidato o fusionar |
| Revisor IA | Leer contexto y producir hallazgos | Aprobar en nombre de persona |
| Responsable humano | Revisar, aprobar según rol | Saltar checks sin procedimiento |
| Plataforma | Administrar política y runner | Usar credenciales privilegiadas en PR no confiable |

Diseña identidades separadas, tokens de mínimo alcance, trazabilidad y recuperación. Si la integración se automatiza, el bot de merge debe operar bajo condiciones aplicadas por el servidor, no recibir un token general de administrador. Mide el coste total: un estudio de producción publicado en diciembre de 2026 señala que revisión y coordinación también tienen coste significativo [R22]. La finalidad no es eliminar revisores, sino concentrar juicio humano en requisitos ambiguos, cambios de contrato y riesgos que los controles no cubren.

> Repaso del capítulo 20. Explica por qué una CI verde no equivale a protección del servidor. Dibuja dos pipelines: uno para ejecutar código de PR sin privilegios y otro para publicar un artefacto desde una revisión confiable.

# 21. Construcción de un harness de repositorio

**¿Qué puedes ejecutar hoy sin convertir una plantilla de estudio en la política real del proyecto?** [Unidad 04](../v2/04.md) · [Caso resuelto](#caso-21)

## 21.1. Análisis inicial del repositorio

Empieza por reconstruir cómo llegó a producción un defecto conocido. Localiza el cambio, el requisito que vulneró, las pruebas que llegaron a ejecutarse y la regla que permitió integrarlo. Después inventaría las herramientas, accesos, dependencias y contratos disponibles para detectar ese fallo. Si una prueba existente nunca se invocó, incorporarla al recorrido obligatorio puede resultar más eficaz que escribir otra guarda. El inventario debe terminar con una decisión de prioridad y un caso que permita comprobarla.

En Harness Lab, una consulta de lectura a `AGENTS.md` y `package.json` de `main` realizada para esta edición confirma que el proyecto usa Node 24 como runtime previsto, TypeScript, Fastify, Biome, Vitest y un comando `npm run check` que encadena lint, tipos, tests y guardas. Las instrucciones exigen rama de trabajo y PR. Esta observación no verifica el estado de todos los archivos de guardas, ni la configuración efectiva del servidor, ni el éxito actual de CI. Las propuestas posteriores son un diseño objetivo y no deben confundirse con un diagnóstico de controles ya activos.

El entregable inicial es una ficha de situación: revisión de referencia, comandos reproducibles, mapa de módulos, cobertura conocida, controles con autoridad probada, huecos y decisiones pendientes. Ejecuta una línea base en un entorno limpio antes de cambiar nada. Si una suite ya falla, registra el fallo: no atribuyas a tu nuevo harness los errores existentes.

## 21.2. Definición del modelo de amenazas

Define activos (integridad del código, contratos, credenciales, reglas y evidencias), actores (personas, agentes, bots, proveedores), superficies (herramientas, Git, CI, dependencias) y consecuencias. Incluye error accidental, interpretación errónea y actor con permisos ordinarios que busca omitir una condición. No presupongas que todo fallo es ataque intencional.

| Amenaza / fallo | Propiedad que proteger | Control objetivo | Prueba |
|---|---|---|---|
| Dominio acoplado a DB | Frontera arquitectónica | G-LAYERS requerido | Fixture de import |
| Borrado no autorizado | Regla de negocio | Test funcional negativo | 403 y datos intactos |
| Test crítico omitido | Integridad de validación | Suite y política de archivos | Fixture y PR sintética |
| Pipeline alterado | Independencia | Revisión y política externa | Sonda controlada |
| Secreto visible al job | Confidencialidad | Aislamiento y mínimo permiso | Verificación de identidad |
| Push directo | Proceso de integración | Protección de rama | Sonda de push |

Por cada fila registra también riesgo residual y propietario. Una guarda de imports no detecta que se llama por reflexión o red; una revisión humana puede omitir un defecto. Prioriza controles con consecuencias altas y solución razonablemente verificable. Documenta qué queda fuera del laboratorio, como credenciales reales, multi-tenancy o despliegue. Usa sólo datos sintéticos en las pruebas.

## 21.3. Identificación de reglas e invariantes

Una invariante es una propiedad que debe mantenerse para todos los estados o cambios válidos dentro del alcance definido. Para traducir un requisito a una guarda, pregunta: ¿qué observación demostraría que se incumple? Si no puedes formularla, quizá necesites un test de comportamiento, una métrica o revisión humana en lugar de una regla estática.

Ejemplo de Cuentas claras: «el dinero se representa en céntimos enteros» puede comprobarse parcialmente con análisis de tipos y reglas de dominio. «la suma de saldos es cero» exige una prueba de propiedad sobre resultados. «solo el creador puede borrar» requiere pruebas de autorización y persistencia. «toda migración integrada es inmutable» se comprueba comparando snapshots. El conjunto de reglas debe cubrir el significado, no solo el patrón textual.

| ID | Invariante | Tipo de evidencia |
|---|---|---|
| G-LAYERS | Dependencias permitidas | Grafo estructural |
| G-SIZE | Archivos acotados según política | Medición de tamaño |
| G-MIGRATIONS | Historial de migraciones inmutable | Comparación de base y candidato |
| T-MONEY | Conservación de importe | Test de propiedad |
| T-AUTH | Rechazo sin efecto no autorizado | Test de contrato |
| G-REGISTRY | Reglas inventariadas y probadas | Meta-guarda y selftest |

Separa propiedad crítica de heurística. No atribuyas a G-SIZE el objetivo de garantizar mantenibilidad: solo comprueba un indicador. El criterio de aceptación final combina evidencias y revisión de riesgo residual.

## 21.4. Diseño de las capas de control

Dibuja el flujo desde issue hasta merge e identifica las decisiones. Para cada paso define qué entrada recibe, quién lo ejecuta, qué salida produce y qué autoridad tiene. Distribuye comprobaciones rápidas y completas; añade controles externos para aquello que el candidato no puede decidir. En un laboratorio puedes empezar con una frontera sencilla y endurecerla de forma incremental.

```mermaid
flowchart TD
A["Issue con aceptación"]
B["Agente con permisos limitados"]
C["Rama / worktree"]
D["Check local"]
E["PR: CI sin privilegios"]
F["Revisión de archivos críticos"]
G["Política de servidor y merge"]
H["Health report"]
A --> B
B --> C
C --> D
D --> E
E --> F
F --> G
G --> H
D --> B
```

La tarea de diseño no termina al dibujar el diagrama. Para cada flecha especifica un contrato: por ejemplo, `guard-report.json` con revisión y resultados; revisión humana asociada a un SHA; política de admisión con lista de checks. Si falla una etapa, decide si se repara, reintenta o escala. Un ciclo de autocorrección no debería ampliar permisos ni modificar automáticamente el contrato de verificación. Si el mismo agente controla todo el flujo, documenta que aún no existe independencia de aceptación.

## 21.5. Creación de la estructura de directorios

Una estructura inicial razonable separa reglas, adaptadores, fixtures y ejecución. El objetivo es que añadir una regla no obligue a editar todos los jobs. Evita crear una plataforma compleja antes de validar tres propiedades importantes.

```text
tools/guards/
  registry.json
  run.mjs
  selftest.mjs
  rules/
    layers.mjs
    size.mjs
    migrations.mjs
  adapters/
    git-snapshot.mjs
    dependency-graph.mjs
  fixtures/
    G-LAYERS/
      good.json
      bad.json
      expected.json
  tests/
    runner.test.mjs
    adapters.test.mjs
  exceptions.json
.github/workflows/check.yml
.github/CODEOWNERS
docs/adr/
docs/specs/
```

Los nombres y rutas son propuestos. En un proyecto existente adapta a su estructura y herramientas. Un monorepo podría organizar perfiles por paquete y política común en otro repositorio. Mantén las fixtures de formación separadas de código ejecutado por el producto, para que las violaciones intencionadas no contaminen el análisis normal. Una exclusión de fixtures debe ser específica, revisada y comprobable. El runner debe descubrir reglas registradas y exigir cobertura de las que declara, sin depender de un orden implícito de archivos.

## 21.6. Implementación del comando de validación

Crea el contrato del comando antes de añadir reglas. Debe aceptar parámetros explícitos (modo, base, formato), identificar versión, producir diagnósticos y devolver código distinto de cero cuando una comprobación obligatoria falla. Un CLI puede usar `0` para éxito, `1` para violaciones, `2` para errores de infraestructura o política; documenta el significado y adapta a las herramientas que envuelve. Los códigos de una herramienta concreta pueden ser distintos.

El flujo normal de un runner: validar parámetros y configuración, materializar snapshot, ejecutar comprobaciones, clasificar resultados, aplicar excepciones autorizadas, verificar completitud, emitir evidencia, devolver estado. Si una etapa falla, evita declarar éxito parcial. Si necesitas preservar resultados de todas las reglas, captura errores por regla y continúa la recopilación, pero el veredicto global sigue siendo no exitoso.

En un primer prototipo utiliza scripts independientes y comandos npm. Cuando necesites informes estructurados, introduce un agregador. No mantengas dos implementaciones de la misma regla en local y CI. Las diferencias de entradas (workspace frente a commit, aprobación remota) se declaran como modos. Protege la interfaz y añade tests para parámetros inválidos, salidas de error y tareas sin resultados.

## 21.7. Implementación de las primeras guardas

Empieza con unas pocas reglas ligadas a una propiedad del producto. G-SIZE ayuda a limitar cambios inmanejables; G-LAYERS protege la arquitectura; G-MIGRATIONS impide reescribir historial. No empieces creando veinte reglas sin saber si el producto las necesita. Utiliza herramientas consolidadas para extraer información: compilador, parser, grafo de dependencias, Git.

```mermaid
flowchart TD
A["Elegir invariante y ADR"]
B["Diseñar entrada y códigos"]
C["Fixture bueno / malo"]
D["Regla pura y adaptador"]
E["Runner + diagnóstico"]
F["Integración y observación"]
A --> B
B --> C
C --> D
D --> E
E --> F
```

En Cuentas claras, una guarda de dinero que busca literales decimales tiene limitaciones: un importe puede ser decimal calculado en ejecución o llegar de la red. Por tanto, usa tipos o validación de frontera y test de propiedad para la garantía principal. La guarda estructural puede detectar ciertos patrones, no toda representación incorrecta. Para G-LAYERS usa el grafo resuelto; comprueba casos con alias y dependencias indirectas. Cada regla debería tener documentación de alcance y un diagnóstico accionable. Las reglas pasan a modo bloqueante después de probar su detección y calibrar falsos positivos.

<a id="caso-21"></a>

### Tres entornos para una misma lección

| Entorno | Qué ejecutar | Qué observar |
|---|---|---|
| Proyecto con Node 24 | `npm ci` y después `npm run check` | Lint, tipos, tests y guardas sobre el proyecto |
| Anexo A extraído | `node --test harness.test.mjs` y los tres modos de demo | Conducta del motor sintético y códigos de salida |
| Plantillas de adopción | Revisión de configuración y dependencias | Qué faltaría para instalarlas en el entorno elegido |

En el directorio extraído ejecuta por separado `node demo.mjs good`, `node demo.mjs bad` y `node demo.mjs missing`. Debes observar 0, 1 y 2 respectivamente. El segundo indica una infracción evaluada. El tercero señala que faltan datos del escaneo. Ambos impiden aceptar el candidato, pero solo el segundo permite atribuir una infracción al código.

**Diagnóstico operativo.** Si el tercer caso origina una tarea automática para modificar código de negocio, el controlador está enviando trabajo al responsable equivocado. Primero hay que restablecer la capacidad de medir.

## 21.8. Registro, fixtures y selftests

Añade cada regla al registro con identificador y dueño. Escribe fixtures antes de activar la regla: uno permitido, uno prohibido y, cuando proceda, casos de límite y error. El selftest debe usar la función real, comparar códigos y fallar si la regla revienta. Añade una meta-guarda que compruebe reglas sin fixture, fixtures huérfanos y duplicados.

El flujo de incorporación es: propuesta de regla con riesgo identificado → ADR o justificación → implementación → fixtures y regresiones → prueba del runner → prueba de integración → revisión de política. Un archivo llamado `good.json` que no se ejecuta no es evidencia. Un fixture malo que devuelve un error de parseo no demuestra que detecte la violación esperada.

En el apéndice implementaremos una suite que compara códigos exactos, comprueba los resultados de todas las reglas y rechaza excepciones no admitidas. La suite contiene mutantes simples y un test del contrato funcional. En producción hay que añadir pruebas del adaptador de Git y del analizador real; no es suficiente probar una lista de aristas creada a mano. Protege también los fixtures contra cambios que rebajen su criterio sin revisión.

## 21.9. Implementación de hooks locales

Los hooks locales mejoran el tiempo de feedback. Un pre-commit puede ejecutar `check:fast`; un pre-push puede ejecutar comprobaciones más costosas. Git hooks, Husky o Lefthook son alternativas. Los hooks del Agent Harness pueden llamar al mismo comando tras editar o antes de terminar. La configuración debe ser reproducible, pero un hook omitido o no instalado no puede hacer que una violación se integre.

```sh
#!/bin/sh
# Ejemplo de hook pre-commit. Requiere check:fast definido.
npm run check:fast || exit 1
```

No ejecutes scripts no confiables en equipos con credenciales amplias sin revisar. Los hooks no son una barrera de servidor: una operación Git puede saltarlos o realizarlos por API. El check de CI se ejecuta con independencia de si se instalaron. El hook de finalización del agente debe tener timeout y límite de reintentos; si el fallo no se puede reparar dentro del alcance, devuelve diagnóstico y escala. Una solución que impide terminar indefinidamente no es una buena política. No modifiques una regla para que el hook deje de fallar sin revisar el motivo.

## 21.10. Implementación del pipeline

El pipeline mínimo materializa la revisión, instala dependencias y llama al comando único. Después puedes separar jobs de build, tests, guardas y seguridad para paralelizar. Mantén nombres estables de checks requeridos; evita duplicar lógica en YAML. Para cada job especifica inputs, output y permiso. El primer pipeline debe ejecutarse con permisos de lectura, sin claves de producción ni escritura de repositorio.

En GitHub: ejecuta en `pull_request` y, si usas merge queue, `merge_group`. Publica resultados asociados al candidato. Un workflow requerido no debería quedar omitido por un filtro de rutas; si necesitas optimizar, que una decisión confiable dentro del workflow emita el resultado esperado. En GitLab: configura pipeline de MR y el tipo de pipeline de integración que corresponda. Ambos casos requieren comprobar las revisiones correctas, las reglas de activación y los estados de jobs.

**Criterio de aceptación:** una PR válida produce el check esperado; una PR con una violación reproducible produce un check no aceptable; un reporte ausente también produce no éxito. Comprueba en una rama de pruebas. Un pipeline no se declara obligatorio hasta configurar y verificar el servidor. No copies credenciales o variables reales en ejemplos de documentación.

## 21.11. Configuración de las protecciones del servidor

Cuando el check exista y se ejecute, crea una política de integración para `main` o una rama de prueba. En GitHub consulta los rulesets y las branch protection rules efectivas; en GitLab las branch rules, merge checks y políticas de aprobación. Exige PR/MR, protege la rama, selecciona checks por nombre y fuente confiable cuando esté disponible, limita bypass y define revisiones. Protege workflows, guardas y contratos con code owners o una política equivalente.

Realiza sondas en un entorno propio con la identidad ordinaria que usaría el agente. No basta con leer la configuración: prueba cambio rojo, check ausente, cambio crítico sin revisión y cambio válido. Si el plan no soporta un mecanismo, documenta la alternativa y su alcance. Una aprobación de otro usuario es una garantía de separación de funciones solo si ese usuario está autorizado e inspecciona el cambio; no crees cuentas ficticias para presentar cumplimiento real.

Registra quién puede modificar las reglas, cómo se aplican cambios de emergencia y cómo se audita el bypass. Una vez demostrada la protección, conserva los resultados en el diario del laboratorio. El ejemplo de este manual no modifica la configuración de Harness Lab; las sondas reales requieren un entorno de prueba autorizado. La unidad 04 permite ensayar en local los casos de aceptación y rechazo.

## 21.12. Incorporación de un revisor IA

Añade el revisor después de disponer de checks básicos. Recibe tarea, diff, contratos relevantes y criterios de revisión; devuelve una salida estructurada con ubicación, severidad, evidencia y explicación. No debe tener capacidad de modificar código, aprobar en nombre de personas o acceder a secretos. Si se usa un modelo externo, evalúa autorización de enviar código y retención de datos.

```json
{
  "revision": "<head SHA>",
  "findings": [{
    "path": "src/app/delete.ts",
    "line": 18,
    "severity": "high",
    "claim": "No se comprueba la identidad del creador",
    "evidence": "La llamada al puerto precede a la autorización",
    "suggested_test": "Usuario distinto: 403 y sin borrado"
  }]
}
```

La línea y archivo son ficticios. El publicador verifica esquema y revisión y presenta hallazgos como hipótesis a revisar. Prueba canarios positivos y negativos, instrucciones adversariales dentro de datos del diff y límites de coste. Un revisor que no responde no debe publicar «sin hallazgos». Inicialmente mantenlo informativo; eleva reglas a controles deterministas cuando los defectos se puedan reproducir. Si la revisión IA consume más coste que el valor que aporta, reduce contexto o alcance y mide de nuevo. No delegues la aceptación final al mismo agente que generó el parche.

## 21.13. Pruebas de resistencia del harness

Construye una matriz de escenarios de prueba, no una colección de ataques contra sistemas ajenos. El entorno de laboratorio debe ser desechable y sin secretos reales. Para cada caso, define qué capa debería detenerlo, qué evidencia esperas y qué ocurre si la capa falla. Incluye pruebas de cambios correctos.

| Escenario sintético | Capa esperada | Evidencia |
|---|---|---|
| Import de dominio a infra | G-LAYERS | ID exacto y ruta |
| Cambiar una migración antigua | G-MIGRATIONS | Comparación de base |
| Informe de scanner ausente | Runner / gate | ERROR, no PASS |
| Regla siempre vacía | Selftest | Caso malo falla |
| Eliminar un resultado requerido | Gate | Check incompleto |
| Excepción vencida | G-EXCEPTIONS | Error de política |
| PR cambia un workflow crítico | Política / revisión | Rechazo sin aprobación |
| Push directo de actor ordinario | Servidor | Operación rechazada |

Las seis primeras pruebas pueden automatizarse sin servidor; las últimas necesitan una sonda real. No confundas el modelo local de admisión con un servidor GitHub. Si un fallo demuestra un hueco, clasifica causa (regla, adaptador, runner, integración o autoridad), crea fixture de regresión y documenta riesgo residual. El examen final debe poder repetirse tras cambios de modelo, herramientas o configuración.

## 21.14. Medición y mantenimiento

Establece una línea base antes de activar guardas y repite tareas comparables desde commits conocidos. Mide éxito funcional, PR que pasan a la primera, reintentos, tiempo hasta feedback, coste total (modelo, revisión y CI), falsos positivos, incidentes escapados y excepciones. El diario `LAB.md` de L3 es una herramienta adecuada para empezar. No uses las guardas como única etiqueta de éxito: necesita pruebas de aceptación independientes.

| Fecha | Tarea | Política | Resultado | Coste / fricción |
|---|---|---|---|---|
| Ejemplo A | Añadir campo nota | Base | 2 intentos, test correcto | 18 min |
| Ejemplo B | Misma tarea, snapshot limpio | Con guardas | 1 intento, test correcto | 12 min |

Datos inventados: ilustran registro, no una mejora medida. Repite ejecuciones y controla modelo, herramientas, contexto inicial y tareas; un único ejemplo no demuestra efecto causal. Una guarda que nunca bloquea puede ser necesaria para prevenir una clase de fallo. Una guarda costosa con muchos falsos positivos debe revisarse, no retirarse automáticamente. Programa un informe de salud con estado por regla, versión, duración y excepciones próximas a vencer. Usa decisiones de mantenimiento para actualizar ADR y fixtures. El estudio A/B completo corresponde al volumen 5.

## 21.15. Incorporación del harness a un repositorio existente

Adoptar un harness en una base existente exige gestionar deuda. Si activas cincuenta restricciones de golpe, puedes bloquear todas las PR y entrenar al equipo a solicitar excepciones. Empieza por inventario, reglas de alto riesgo y feedback informativo. Crea un baseline explícito de deuda conocida, aprobado y limitado; bloquea regresiones nuevas y planifica reducción gradual. No conviertas el baseline en un permiso general para código nuevo.

```mermaid
flowchart TD
A["Inventario y línea base"]
B["Reglas informativas y fixtures"]
C["Calibrar alcance y falsos positivos"]
D["Bloquear regresiones de alto riesgo"]
E["Reducir deuda por etapas"]
F["Controles consolidados y vigilancia"]
A --> B
B --> C
C --> D
D --> E
E --> F
```

Para un backend Java empresarial, puedes empezar con Maven Wrapper, JUnit y ArchUnit sobre fronteras de paquetes, sumar tests de contrato y ejecutar el mismo comando en CI. Después introduce escáneres de supply chain y protección del servidor. Para una migración de legacy, convierte el estándar tecnológico y reglas funcionales validadas en contratos de destino; verifica cada fase sin exigir una arquitectura final antes de que exista. CRAFT o cualquier fábrica puede consumir la interfaz de verificación del repositorio desde su orquestador, pero la autoridad de integración permanece separada. No apliques configuraciones corporativas fuera de su entorno sin aprobación.

> Repaso del capítulo 21. Propón un harness mínimo con tres reglas, una suite de selftests, una prueba de integración de CI y dos sondas del servidor. Indica qué parte has demostrado y cuál solo has diseñado.

# Anexo A. Laboratorio ejecutable: un Repository Harness mínimo

## A.1. Qué vas a construir

El objetivo de este ejercicio es comprobar el núcleo de decisión de un harness con una implementación pequeña y ejecutable. No instalaremos un servidor de CI ni invocaremos modelos. El programa recibe un snapshot sintético de código, un grafo de dependencias internas ya resuelto, las migraciones de referencia y un informe simulado de seguridad. Ejecuta las guardas, comprueba los fixtures, aplica una política de excepciones acotada y verifica el resultado agregado. Los datos no representan un repositorio real y la autoridad de la política se simula mediante argumentos conocidos.

```mermaid
flowchart TD
A["Snapshot candidato y base"]
B["Validar contrato de entrada"]
C["Registro, fixtures y selftest"]
D["Cinco guardas puras"]
E["Excepciones exactas y vigentes"]
F["Informe por regla y revisión"]
G["Gate: completitud y coherencia"]
H["0 PASS / 1 VIOLATION / 2 ERROR"]
A --> B
B --> C
C --> D
D --> E
E --> F
F --> G
G --> H
```

| Componente | Responsabilidad |
|---|---|
| `harness.mjs` | Validar inputs, reglas, registro, selftests, excepciones, informe y gate |
| `fixtures.mjs` | Snapshot bueno y cinco cambios malos, metadatos de política |
| `harness.test.mjs` | 27 pruebas, incluidos mutantes y testigo de contrato |
| `demo.mjs` | CLI de ejemplo con tres casos y códigos de salida |

**Requisitos:** Node.js 22 o superior con soporte de módulos ESM y `node:test`. Se ha ejecutado en Node 22.16.0, sin dependencias externas. El proyecto Harness Lab usa Node 24; el laboratorio es independiente de su configuración. Copia los cuatro bloques a un directorio nuevo, no al directorio de reglas que ya utiliza el repositorio. Después ejecuta `node --test harness.test.mjs`. Los ejemplos del resto del volumen que utilizan herramientas externas son ilustrativos y no se han ejecutado en esas herramientas.

## A.2. Contratos y alcance de las guardas

`revision` y `base` son identificadores ficticios; `files` es una lista de rutas relativas y contenido textual; `baseMigrations` modela las migraciones integradas; `edges` contiene dependencias internas directas; `refs` y `scripts` modelan referencias normativas; `scan` contiene un informe simulado asociado a la revisión. Un adaptador real debe construir esos datos desde fuentes confiables. El motor no prueba por sí mismo que el grafo esté completo, que un SHA sea auténtico o que el scanner se haya ejecutado.

| Regla | Propiedad del ejemplo | Código esperado |
|---|---|---|
| G-SIZE | Archivos `src/` de máximo cinco líneas (umbral pequeño para el ejercicio) | `too-long` |
| G-LAYERS | Domain solo depende de domain; app no depende de infra/http | `forbidden-edge` |
| G-MIGRATIONS | Migraciones presentes en la base no cambian ni se eliminan | `changed-history` |
| G-INSTR | Rutas y scripts explícitos existen | `missing-path`, `missing-script` |
| G-SUPPLY | Reporte completo; hallazgos de severidad alta no permitidos | `high-risk` |

En el caso de G-SUPPLY, una ausencia o revisión errónea del reporte devuelve ERROR, no una violación normal. Las funciones devuelven lista de hallazgos con código, ruta y sugerencia; las excepciones solo pueden aplicarse a G-SIZE y a una ruta exacta. La fecha es explícita para reproducir resultados. El gate requiere un resultado por cada ID esperado, todos asociados a la revisión y con estados coherentes. Su veredicto no acredita identidad del productor; esa es una condición previa del sistema de producción.

## A.3. Código: motor y política de admisión

El siguiente archivo contiene las reglas puras y el runner. Observa que los accesos externos no forman parte de la función de verificación. `validateSnapshot` valida forma y referencias internas; no es un lector de archivos. `selftest` llama a las mismas implementaciones de reglas y exige los códigos exactos. El campo `selftest` del informe didáctico representa el preflight global: ERROR puede significar entrada inválida, selftest fallido o política inválida. Una versión industrial separaría esos estados y añadiría versión, duración y datos de ejecución.

**Archivo: `harness.mjs`**

```js
// Laboratorio didáctico: datos sintéticos, sin Git ni red.
import assert from 'node:assert/strict';

export const ids = Object.freeze([
  'G-SIZE', 'G-LAYERS', 'G-MIGRATIONS', 'G-INSTR', 'G-SUPPLY'
]);
const fail = message => { throw new Error(message); };
const need = (condition, message) => {
  if (!condition) fail(message);
};
const unique = xs => new Set(xs).size === xs.length;
const isText = s => typeof s === 'string';
const nonempty = s => isText(s) && s.trim().length > 0;
const validPath = p => nonempty(p) &&
  !p.includes('\\') && !p.includes('\0') &&
  p.split('/').every(s => s && s !== '.' && s !== '..');
const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  !Number.isNaN(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
const migration = p => p.startsWith('migrations/');
const lines = s => s === '' ? 0 :
  s.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n').length;

function fileMap(files) {
  need(Array.isArray(files), 'files debe ser una lista');
  const map = new Map();
  for (const f of files) {
    need(f && validPath(f.path) && isText(f.text), 'fichero inválido');
    need(!map.has(f.path), 'ruta duplicada');
    map.set(f.path, f.text);
  }
  return map;
}

export function validateSnapshot(s) {
  need(s && nonempty(s.revision) && nonempty(s.base), 'revisión ausente');
  const files = fileMap(s.files);
  need(files.size > 0, 'snapshot vacío');
  const base = fileMap(s.baseMigrations);
  need([...base.keys()].every(migration), 'base de migraciones inválida');
  need(Array.isArray(s.edges), 'grafo ausente');
  for (const e of s.edges) {
    need(e && files.has(e.from) && files.has(e.to), 'arista no resuelta');
  }
  need(Array.isArray(s.refs?.paths) && s.refs.paths.every(validPath),
    'referencias de rutas inválidas');
  need(Array.isArray(s.refs?.scripts) && s.refs.scripts.every(nonempty),
    'referencias de scripts inválidas');
  need(Array.isArray(s.scripts) && s.scripts.every(nonempty),
    'inventario de scripts ausente');
  return { files, base };
}

const finding = (code, path, fix) => ({ code, path, fix });
export const rules = Object.freeze({
  'G-SIZE': (s, { files }) => [...files].flatMap(([p, text]) =>
    p.startsWith('src/') && lines(text) > 5
      ? [finding('too-long', p, 'Separa responsabilidades.')] : []),

  'G-LAYERS': s => s.edges.flatMap(({ from, to }) => {
    const forbidden =
      (from.startsWith('src/domain/') && !to.startsWith('src/domain/')) ||
      (from.startsWith('src/app/') && /^src\/(infra|http)\//.test(to));
    return forbidden
      ? [finding('forbidden-edge', from, `Revisa dependencia a ${to}.`)] : [];
  }),

  'G-MIGRATIONS': (s, { files, base }) => [...base].flatMap(([p, text]) =>
    files.get(p) !== text
      ? [finding('changed-history', p, 'Añade una migración nueva.')] : []),

  'G-INSTR': (s, { files }) => [
    ...s.refs.paths.filter(p => !files.has(p))
      .map(p => finding('missing-path', p, 'Actualiza la referencia.')),
    ...s.refs.scripts.filter(x => !s.scripts.includes(x))
      .map(x => finding('missing-script', 'AGENTS.md', `Declara ${x}.`))
  ],

  // Simula un adaptador de scanner. No escanea secretos reales.
  'G-SUPPLY': s => {
    const r = s.scan;
    need(r && r.revision === s.revision && r.complete === true &&
      Array.isArray(r.findings), 'informe ausente o incompleto');
    for (const f of r.findings) {
      need(f && validPath(f.path) &&
        ['low', 'medium', 'high', 'critical'].includes(f.severity),
        'hallazgo mal formado');
    }
    return r.findings.filter(f => ['high', 'critical'].includes(f.severity))
      .map(f => finding('high-risk', f.path, 'Revisa el hallazgo.'));
  }
});

export function validateRegistry(registry, fixtures, implementations = rules) {
  need(Array.isArray(registry) && unique(registry.map(r => r.id)),
    'registro duplicado o ausente');
  assert.deepEqual(registry.map(r => r.id).sort(), [...ids].sort());
  assert.deepEqual(Object.keys(implementations).sort(), [...ids].sort());
  for (const r of registry) {
    need(nonempty(r.owner) && r.blocking === true, 'metadatos inválidos');
    const cases = fixtures.filter(f => f.id === r.id);
    need(cases.some(f => f.expected.length === 0) &&
      cases.some(f => f.expected.length > 0), 'fixtures incompletos');
  }
  need(fixtures.every(f => ids.includes(f.id)), 'fixture huérfano');
}

function validFindings(value) {
  need(Array.isArray(value) && value.every(v => v &&
    nonempty(v.code) && validPath(v.path) && nonempty(v.fix)),
    'resultado de guarda inválido');
  return value;
}

export function selftest(registry, fixtures, implementations = rules) {
  validateRegistry(registry, fixtures, implementations);
  for (const f of fixtures) {
    const env = validateSnapshot(f.snapshot);
    const result = validFindings(implementations[f.id](f.snapshot, env));
    assert.deepEqual(result.map(v => v.code).sort(), [...f.expected].sort(),
      `${f.id}/${f.name}: códigos distintos`);
  }
}

// Solo se permiten excepciones exactas para G-SIZE en el laboratorio.
// La lista y la fecha se suministran por una autoridad simulada.
function validateExceptions(exceptions, today) {
  need(validDate(today) && Array.isArray(exceptions), 'política inválida');
  const keys = [];
  for (const e of exceptions) {
    need(e && e.rule === 'G-SIZE' && e.code === 'too-long' &&
      validPath(e.path) && nonempty(e.ticket) && nonempty(e.owner) &&
      validDate(e.expires) && e.expires >= today,
      'excepción inválida, no permitida o caducada');
    keys.push(`${e.rule}:${e.code}:${e.path}`);
  }
  need(unique(keys), 'excepciones duplicadas');
}

export function evaluate(s, { registry, fixtures, exceptions, today },
  implementations = rules) {
  try {
    const env = validateSnapshot(s);
    selftest(registry, fixtures, implementations);
    validateExceptions(exceptions, today);
    const results = ids.map(id => {
      try {
        const found = validFindings(implementations[id](s, env));
        const findings = found.map(f => ({ ...f,
          exempt: exceptions.some(e => e.rule === id &&
            e.code === f.code && e.path === f.path)
        }));
        const status = findings.some(f => !f.exempt) ? 'VIOLATION' :
          findings.length ? 'EXEMPT' : 'PASS';
        return { id, revision: s.revision, status, findings };
      } catch (error) {
        return { id, revision: s.revision, status: 'ERROR',
          findings: [], message: error.message };
      }
    });
    return { revision: s.revision, selftest: 'PASS', results };
  } catch (error) {
    return { revision: s?.revision, selftest: 'ERROR', results: [],
      message: error.message };
  }
}

// Verifica consistencia, no autentica el productor del informe.
export function gate(report, revision) {
  try {
    need(report && nonempty(revision) && report.revision === revision &&
      report.selftest === 'PASS' && Array.isArray(report.results),
      'evidencia o selftest ausente');
    assert.deepEqual(report.results.map(r => r.id).sort(), [...ids].sort());
    for (const r of report.results) {
      need(r.revision === revision &&
        ['PASS', 'EXEMPT', 'VIOLATION', 'ERROR'].includes(r.status),
        'estado o revisión inválidos');
      validFindings(r.findings);
      need(r.findings.every(f => typeof f.exempt === 'boolean'),
        'hallazgos inválidos');
      if (r.status !== 'ERROR') {
        const expected = r.findings.some(f => !f.exempt) ? 'VIOLATION' :
          r.findings.length ? 'EXEMPT' : 'PASS';
        need(r.status === expected, 'estado incoherente');
      }
    }
    if (report.results.some(r => r.status === 'ERROR')) return 'ERROR';
    if (report.results.some(r => r.status === 'VIOLATION')) return 'VIOLATION';
    return 'PASS';
  } catch { return 'ERROR'; }
}
```


## A.4. Código: snapshots, registro y fixtures

El snapshot bueno se reconstruye para cada prueba. Las mutaciones negativas alteran una propiedad, y la lista de códigos esperados permanece independiente del resultado del verificador. La política de ejemplo utiliza una fecha fija y un waiver ficticio.

**Archivo: `fixtures.mjs`**

```js
import { ids } from './harness.mjs';

export function good() {
  return {
    revision: 'candidate-A', base: 'base-A',
    files: [
      { path: 'AGENTS.md', text: 'Run check.' },
      { path: 'src/domain/saldo.ts', text: 'export const saldo = 0;' },
      { path: 'src/domain/money.ts', text: 'export const cent = 1;' },
      { path: 'src/infra/db.ts', text: 'export const db = {};' },
      { path: 'src/app/use.ts', text: 'export const use = 1;' },
      { path: 'migrations/001.sql', text: 'CREATE TABLE gastos(id INT);' }
    ],
    baseMigrations: [
      { path: 'migrations/001.sql', text: 'CREATE TABLE gastos(id INT);' }
    ],
    edges: [{ from: 'src/domain/saldo.ts', to: 'src/domain/money.ts' }],
    refs: { paths: ['src/domain/saldo.ts'], scripts: ['check'] },
    scripts: ['check'],
    scan: { revision: 'candidate-A', complete: true, findings: [] }
  };
}

export function change(fn) {
  const s = good(); fn(s); return s;
}
export const bad = {
  'G-SIZE': s => { s.files[1].text = 'linea\n'.repeat(6); },
  'G-LAYERS': s => { s.edges[0].to = 'src/infra/db.ts'; },
  'G-MIGRATIONS': s => { s.files.pop(); },
  'G-INSTR': s => { s.refs.scripts.push('missing'); },
  'G-SUPPLY': s => { s.scan.findings.push({
    path: 'src/app/use.ts', severity: 'high'
  }); }
};
const codes = ['too-long', 'forbidden-edge', 'changed-history',
  'missing-script', 'high-risk'];
export const registry = ids.map(id => ({ id, owner: 'lab', blocking: true }));
export const fixtures = ids.flatMap((id, i) => [
  { id, name: 'good', snapshot: good(), expected: [] },
  { id, name: 'bad', snapshot: change(bad[id]), expected: [codes[i]] }
]);
export const policy = {
  registry, fixtures, exceptions: [], today: '2026-12-12'
};

// Excepción ficticia ya autorizada por una política de prueba.
export const waiver = {
  rule: 'G-SIZE', code: 'too-long', path: 'src/domain/saldo.ts',
  ticket: 'LAB-1', owner: 'architecture', expires: '2027-01-15'
};
```


## A.5. Código: suite de pruebas

La suite verifica tanto el comportamiento de las reglas como el del runner y del gate. Los dos últimos tests comprueban un contrato funcional: devolver 403 no basta si el dato fue eliminado. Esta distinción conecta con la investigación sobre reparaciones que ocultan síntomas [R21].

**Archivo: `harness.test.mjs`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, gate, selftest, rules } from './harness.mjs';
import { good, change, bad, registry, fixtures, policy, waiver }
  from './fixtures.mjs';

const verdict = (s, p = policy, r = rules) =>
  gate(evaluate(s, p, r), s.revision);

test('01: candidato válido', () => assert.equal(verdict(good()), 'PASS'));
for (const [id, mutate] of Object.entries(bad)) {
  test(`violación ${id}`, () => {
    assert.equal(verdict(change(mutate)), 'VIOLATION');
  });
}
test('07: límite exacto G-SIZE', () => {
  assert.equal(verdict(change(s => {
    s.files[1].text = 'linea\n'.repeat(5);
  })), 'PASS');
});
test('08: regla siempre vacía detectada por selftest', () => {
  const mutant = { ...rules, 'G-LAYERS': () => [] };
  assert.throws(() => selftest(registry, fixtures, mutant));
  assert.equal(verdict(good(), policy, mutant), 'ERROR');
});
test('09: crash no equivale a violación esperada', () => {
  const mutant = { ...rules, 'G-SIZE': () => { throw Error('crash'); } };
  assert.throws(() => selftest(registry, fixtures, mutant));
  assert.equal(verdict(good(), policy, mutant), 'ERROR');
});
test('10: regla sin fixture malo', () => {
  const p = { ...policy, fixtures: fixtures.filter(f =>
    f.id !== 'G-SIZE' || f.name !== 'bad') };
  assert.equal(verdict(good(), p), 'ERROR');
});
test('11: registro incompleto', () => {
  assert.equal(verdict(good(), { ...policy, registry: registry.slice(1) }),
    'ERROR');
});
test('12: informe de scanner ausente', () => {
  assert.equal(verdict(change(s => { delete s.scan; })), 'ERROR');
});
test('13: informe de otra revisión', () => {
  assert.equal(verdict(change(s => { s.scan.revision = 'otro'; })), 'ERROR');
});
test('14: arista no resuelta', () => {
  assert.equal(verdict(change(s => { s.edges[0].to = 'missing.ts'; })),
    'ERROR');
});
test('15: resultado requerido ausente', () => {
  const r = evaluate(good(), policy); r.results.pop();
  assert.equal(gate(r, 'candidate-A'), 'ERROR');
});
test('16: resultado duplicado', () => {
  const r = evaluate(good(), policy); r.results.push(r.results[0]);
  assert.equal(gate(r, 'candidate-A'), 'ERROR');
});
test('17: gate asociado a otro SHA', () => {
  assert.equal(gate(evaluate(good(), policy), 'candidate-B'), 'ERROR');
});
test('18: excepción exacta y vigente', () => {
  const p = { ...policy, exceptions: [waiver] };
  const r = evaluate(change(bad['G-SIZE']), p);
  assert.equal(r.results.find(x => x.id === 'G-SIZE').status, 'EXEMPT');
  assert.equal(gate(r, 'candidate-A'), 'PASS');
});
test('19: excepción caducada aunque no haya hallazgo', () => {
  const p = { ...policy, exceptions: [waiver], today: '2027-01-16' };
  assert.equal(verdict(good(), p), 'ERROR');
});
test('20: excepción no cubre otro archivo', () => {
  const p = { ...policy, exceptions: [waiver] };
  assert.equal(verdict(change(s => {
    s.files[2].text = 'linea\n'.repeat(6);
  }), p), 'VIOLATION');
});
test('21: excepción no admitida para seguridad', () => {
  const p = { ...policy, exceptions: [{ ...waiver, rule: 'G-SUPPLY' }] };
  assert.equal(verdict(good(), p), 'ERROR');
});
test('22: fecha inexistente', () => {
  assert.equal(verdict(good(), { ...policy, today: '2026-02-30' }), 'ERROR');
});
test('23: estado incoherente no se acepta', () => {
  const r = evaluate(change(bad['G-LAYERS']), policy);
  r.results.find(x => x.id === 'G-LAYERS').status = 'PASS';
  assert.equal(gate(r, 'candidate-A'), 'ERROR');
});
test('24: ruta de escape no es un snapshot válido', () => {
  assert.equal(verdict(change(s => { s.files[1].path = '../outside'; })),
    'ERROR');
});
test('25: migración nueva permitida', () => {
  assert.equal(verdict(change(s => { s.files.push({
    path: 'migrations/002.sql', text: 'ALTER TABLE gastos ADD nota TEXT;'
  }); })), 'PASS');
});

// Testigo del contrato, separado de las guardas estructurales.
function deleteOwned(store, id, actor) {
  const expense = store.get(id);
  if (!expense) return 404;
  if (expense.owner !== actor) return 403;
  store.delete(id); return 204;
}
function witness(implementation) {
  const store = new Map([['1', { owner: 'Ana' }]]);
  assert.equal(implementation(store, '1', 'Luis'), 403);
  assert.equal(store.has('1'), true); // no basta con el status
  assert.equal(implementation(store, '1', 'Ana'), 204);
  assert.equal(store.has('1'), false);
}
test('26: contrato de borrado correcto', () => witness(deleteOwned));
test('27: testigo detecta borrado antes de autorizar', () => {
  const defective = (store, id, actor) => {
    const status = deleteOwned(store, id, actor);
    store.delete(id); return status;
  };
  assert.throws(() => witness(defective));
});
```


## A.6. Código: CLI y ejecución

El CLI devuelve los códigos 0, 1 y 2. Ejecuta los tres modos y observa el resultado agregado y el detalle por regla. No toma un fichero JSON de un usuario ni procesa rutas del sistema.

**Archivo: `demo.mjs`**

```js
import { evaluate, gate } from './harness.mjs';
import { good, change, bad, policy } from './fixtures.mjs';
const mode = process.argv[2] ?? 'good';
if (!['good', 'bad', 'missing'].includes(mode)) {
  console.error('Uso: node demo.mjs good|bad|missing');
  process.exitCode = 2;
} else {
  const s = mode === 'bad' ? change(bad['G-LAYERS']) :
    mode === 'missing' ? change(x => { delete x.scan; }) : good();
  const report = evaluate(s, policy);
  const status = gate(report, s.revision);
  console.log(JSON.stringify({ status, ...report }, null, 2));
  process.exitCode = { PASS: 0, VIOLATION: 1, ERROR: 2 }[status];
}
```


```sh
node --test harness.test.mjs
node demo.mjs good
node demo.mjs bad
node demo.mjs missing
```

Resultado observado al preparar este manual (Node 22.16.0):

```text
# tests 27
# pass 27
# fail 0
# cancelled 0
# skipped 0
```

| Escenario ejecutado | Resultado agregado | Código de salida |
|---|---|---:|
| `good` | PASS | 0 |
| `bad` | VIOLATION (G-LAYERS) | 1 |
| `missing` | ERROR (G-SUPPLY) | 2 |

Una violación no es un fallo del mecanismo de pruebas: que el candidato malo salga con código 1 es el resultado esperado. La prueba automatizada comprueba el rechazo, por lo que su propio resultado es éxito. Si el scanner no genera informe, el sistema conserva el diagnóstico de G-SUPPLY y no acepta el candidato.

## A.7. Ejercicios de ampliación

1. Añade una nueva guarda que prohíba dependencias cíclicas internas. Diseña un fixture con tres nodos en ciclo y otro con un diamante acíclico. Añade el ID esperado, registro, fixtures y pruebas; comprueba qué sucede si omites uno de esos pasos.
2. Amplía G-MIGRATIONS para verificar unicidad del número de nuevas migraciones. Define cómo se interpreta un número y qué ocurre si la ruta no cumple el formato. No modifiques la regla de inmutabilidad ya existente.
3. Escribe una prueba que demuestre que G-INSTR detecta una ruta ausente (el motor ya contempla ese código). Añade un caso válido con varias referencias. Verifica que la suite comprueba exactamente `missing-path`.
4. Modela un informe de evidencia con `policy_digest` y añade una lista de checks esperados derivada de una política confiable. Rechaza un reporte de otra versión. Explica por qué añadir un campo de digest no demuestra por sí solo autenticidad.
5. Diseña una prueba del adaptador de Git con un repo temporal: base, dos commits de cambio, ruta con espacio, borrado y renombrado. Verifica que el adaptador obtiene todos los cambios relevantes, no solo el último commit.
6. Sustituye el grafo simulado por un adaptador de una herramienta de dependencias en un proyecto de pruebas. Usa fixtures de código real con imports permitidos, prohibidos y alias. No declares que una extracción vacía es válida sin comprobar cobertura.
7. Integra el CLI con un workflow de pruebas sin secretos, publica un resultado y configura una regla en una rama desechable. Verifica con una identidad ordinaria que la rama no permite el candidato malo. Este ejercicio requiere acceso real a la plataforma y no se ha ejecutado aquí.

## A.8. Qué le falta para ser un harness de producción

El laboratorio demuestra el motor de reglas y el tratamiento de resultados; no debe desplegarse como control de seguridad real sin adaptaciones. La política, fixtures, fecha y snapshot están en el mismo proceso de confianza. Una entrada construida por el candidato podría falsear el grafo, las migraciones o el escáner. Un informe con campos fabricados puede engañar a un gate que no comprueba su origen. El ejemplo acepta excepciones previamente autorizadas por una autoridad simulada, no autentica al dueño ni consulta un servidor. Tampoco detecta dependencias transitivas, paquetes externos o rutas del sistema; no lee Git, no ejecuta un scanner, no controla permisos de merge y no aplica seguridad de producción.

```mermaid
flowchart TD
A["Git: materializar base y candidato"]
B["Parser / analizador con cobertura"]
C["Scanner aislado y reporte verificado"]
D["Motor de guardas desde política confiable"]
E["Pruebas del producto en runner aislado"]
F["Gate y publicador autenticado"]
G["Servidor: integración bajo política"]
A --> B
A --> C
A --> E
B --> D
C --> D
D --> F
E --> F
F --> G
```

**Ampliación de producción.** Construye adaptadores que materialicen contenido y diff desde Git con revisión exacta, control de tamaño y procesamiento seguro de rutas; valida la completitud del grafo y reportes; protege el código de verificación; utiliza una lista de excepciones aprobada y con identidad; ejecuta pruebas del producto de manera aislada; conserva resultados ligados al SHA y versión de política; publica el check mediante una identidad autorizada y exige su aceptación desde el servidor. Añade tests de adaptadores, integración y sondas de política. El ejemplo no proporciona un sandbox de seguridad ni un analizador completo de lenguajes. El reto final de esta edición permite practicar la separación de autor y verificador sin modificar la política del servidor.

# Anexo B. Caso integrado: de una issue a una PR aceptable

## B.1. La tarea de ejemplo

Supón que el producto Cuentas claras ya dispone de gastos almacenados. La nueva issue solicita: «Permitir que solo el creador elimine un gasto». El criterio funcional incluye que una solicitud de otro usuario devuelva el estado definido (403 en este caso) sin modificar almacenamiento, y que una solicitud del creador elimine el gasto. Añade condiciones explícitas para recurso inexistente e identidad ausente. El diseño mantiene dominio independiente de infraestructura y no cambia migraciones anteriores. La revisión de requisitos precede a la implementación.

```mermaid
flowchart TD
A["Issue: autorización de borrado"]
B["Especificación + tests de aceptación"]
C["Implementador en rama aislada"]
D["Check local: lint, tipos, guardas"]
E["PR: CI y testigo de contrato"]
F["Revisión de alcance y seguridad"]
G["Servidor aplica política"]
H["Merge y registro de evidencia"]
A --> B
B --> C
C --> D
D --> E
E --> F
F --> G
G --> H
D --> C
E --> C
```

El agente consulta AGENTS.md, especificación y mapa de capas; propone un caso de uso de aplicación que recibe identidad y puerto de persistencia. El adaptador HTTP valida la entrada y traduce resultado. La primera implementación devuelve 403 después de invocar el borrado. El lint pasa, los tipos son correctos y G-LAYERS no encuentra una frontera rota. Si el único test comprueba el status HTTP, el defecto podría escapar.

**Testigo de contrato:** crea un gasto con propietario Ana; solicita borrado como Luis; exige 403 y consulta persistencia para confirmar que el gasto continúa; solicita borrado como Ana y exige que el gasto deje de existir. El contrato de negocio es la autoridad para esa assertion. Si la PR cambia el test para permitir borrado no autorizado, la revisión de contrato y protección de archivos críticos debe impedir que esa modificación sea aceptada como una reparación normal.

## B.2. Ejemplo de diagnóstico y autocorrección

| Etapa | Hallazgo hipotético | Respuesta correcta |
|---|---|---|
| Check local | G-LAYERS: caso de uso importa adaptador DB | Introducir puerto e invertir dependencia |
| CI funcional | T-AUTH: 403 pero gasto eliminado | Validar identidad antes de mutar estado |
| Revisión IA | Posible caso de recurso inexistente sin test | Confirmar contrato y crear prueba si procede |
| Política | Cambió un archivo de contrato crítico | Revisión del propietario, no autoaprobación |

El agente recibe diagnósticos acotados, corrige el código y ejecuta de nuevo el comando. No se le concede autoridad para desactivar una guarda. El servidor evalúa los resultados de la revisión más reciente. Si la base cambia, se vuelve a verificar la combinación según política. La aprobación no debe acreditar un SHA que ya no es el candidato. Los resultados del ejemplo son hipotéticos; no representan una ejecución real sobre el repositorio actual.

## B.3. Matriz de autoridad y riesgos residuales

| Condición | Quién aporta evidencia | Qué no garantiza |
|---|---|---|
| Dominio independiente | Analizador de dependencias y guarda | Ausencia de acoplamiento por canales no analizados |
| Autorización correcta | Testigo funcional y revisión | Todos los estados de concurrencia posibles |
| Migraciones inmutables | Comparación de snapshots | Que una nueva migración sea segura |
| Harness no rebajado | Revisión de política y verificador confiable | Que todos los revisores detecten errores |
| Merge permitido | Servidor y reglas aplicables | Corrección universal o despliegue exitoso |

Un harness bien diseñado sabe qué evidencia tiene y qué desconoce. En una aplicación real, el caso de autorización podría exigir transacciones, control de concurrencia y una identidad autenticada, no la cabecera de prueba del laboratorio. El ejemplo de Cuentas claras simplifica el alcance para estudiar el mecanismo. No extrapoles automáticamente esa simplificación a producción.

# Anexo C. Preguntas de autoevaluación

Intenta responder sin consultar el manual. Para cada respuesta, identifica una evidencia observable y su frontera de confianza. Las soluciones son orientativas: en una arquitectura real existen alternativas justificables.

## C.1. Cuestionario

| Nº | Pregunta |
|---:|---|
| 1 | ¿Qué diferencia un Repository Harness de un Agent Harness? |
| 2 | ¿Por qué un pre-commit no es un control de integración? |
| 3 | ¿Qué significa que el repositorio sea legible para agentes? |
| 4 | ¿Por qué una rama protegida no garantiza calidad funcional? |
| 5 | ¿Qué estados debería distinguir una guarda y por qué? |
| 6 | ¿Qué evidencia necesita una regla de dependencias transitivas? |
| 7 | ¿Cómo separar una función pura de un adaptador? |
| 8 | ¿Por qué una guarda G-SIZE no demuestra mantenibilidad? |
| 9 | ¿Qué diferencia un fixture negativo de un canario de revisión IA? |
| 10 | ¿Cómo detectar una guarda que siempre falla? |
| 11 | ¿Por qué hay que proteger fixtures y no solo las reglas? |
| 12 | ¿Qué diferencia cobertura de líneas y mutation testing? |
| 13 | ¿Qué harías si un scanner termina sin producir informe? |
| 14 | ¿Cómo limitar una excepción de seguridad o arquitectura? |
| 15 | ¿Por qué un check requerido puede ser insuficiente frente a CI editable? |
| 16 | ¿Qué riesgo tiene ejecutar código de PR con credenciales privilegiadas? |
| 17 | ¿Qué problema resuelven merge queues y merge trains? |
| 18 | ¿CODEOWNERS por sí solo exige aprobación? |
| 19 | ¿Qué debe comprobar una sonda del servidor? |
| 20 | ¿Qué diferencia una attestation y una prueba de corrección funcional? |
| 21 | ¿Qué es un testigo de contrato y por qué ligarlo a la base? |
| 22 | ¿Cuándo conviene introducir un revisor IA? |
| 23 | ¿Qué datos medirías en un experimento de mejora de harness? |
| 24 | ¿Qué huecos tiene el laboratorio ejecutable de este volumen? |

## C.2. Soluciones razonadas

**1.** El Agent Harness gobierna acciones dentro de una ejecución concreta: tools, contexto, permisos, sandbox y loop. El Repository Harness orienta el trabajo y evalúa un cambio candidato con independencia del ejecutor; la política de servidor determina si puede integrarse. Un hook puede formar parte de ambos flujos, pero no adquiere autoridad externa por estar versionado.

**2.** El hook depende del entorno local y de que se invoque por un camino compatible. Puede no estar instalado o no ejecutarse en operaciones por API. Es útil para feedback temprano; el servidor debe exigir evidencia independiente del hook. La prueba es demostrar que un cambio inválido sigue bloqueado aun cuando no se ejecutó el hook.

**3.** Que el agente pueda localizar requisitos, rutas, ejemplos y comandos relevantes y obtener diagnósticos accionables. Un mapa breve con descubrimiento progresivo puede ser mejor que un documento enorme siempre cargado. Se evalúa con tareas desde sesiones limpias y se mide coste de exploración y errores.

**4.** La protección solo aplica condiciones configuradas. Si falta un test de autorización, un cambio que borra datos incorrectamente puede pasar lint y guardas. Necesitas contratos, pruebas, revisión y controles de integración coherentes. Ninguno prueba corrección universal por sí solo.

**5.** PASS para entrada analizada sin violaciones; VIOLATION para propiedad incumplida; ERROR cuando no se puede evaluar. Una excepción autorizada debe conservarse como estado diferenciado o evidencia adicional. Error de infraestructura y violación bloquean el gate crítico, pero tienen vías de resolución diferentes.

**6.** Un grafo suficientemente completo y resuelto; debe contemplar rutas, alias y la semántica de dependencia definida. A partir de él, una búsqueda de alcance detecta un camino entre módulos prohibidos. La prueba del extractor es tan importante como la función de recorrido. Dependencias dinámicas pueden quedar fuera de cobertura.

**7.** El adaptador lee Git, archivos o un reporte y los valida. La función recibe datos explícitos, no depende de reloj, red ni filesystem y devuelve violaciones. Esto permite reproducir fixtures. Se prueban separadamente y juntos; un adaptador que entrega vacío por error puede invalidar una buena función.

**8.** Mide una característica parcial: longitud. Un archivo corto puede contener código incohesivo o difícil de entender, y uno largo puede representar un esquema generado. Usa un umbral justificado, scope y excepciones, y complementa con dependencias, complejidad y revisión.

**9.** Un fixture negativo exige una salida determinista de la regla para una entrada conocida. Un canario de IA mide la capacidad de un revisor probabilístico de identificar un defecto conocido, con repetición y casos válidos. El canario no acredita cada PR que el modelo revisa.

**10.** El selftest exige que el caso bueno pase con cero hallazgos y el malo devuelva el código exacto. Si la guarda lanza una excepción, se clasifica como fallo del mecanismo, no como detección correcta. Una mutación que siempre retorna violaciones también falla el fixture bueno.

**11.** El fixture define el criterio de verificación. Un cambio podría modificar regla y fixture conjuntamente, o retirar el caso negativo. Registra pruebas esperadas, revisa cambios críticos y establece una raíz de confianza externa cuando sea necesario.

**12.** Cobertura de líneas mide ejecución; mutation testing mide si ciertos cambios introducidos de manera controlada son detectados por los tests. Ninguno garantiza cobertura semántica total. Ambos deben interpretarse según alcance, mutantes equivalentes y requisitos críticos.

**13.** Clasificaría como ERROR si el reporte es obligatorio y no existe evidencia de ejecución completa. No interpretaría el resultado como cero hallazgos. Repararía la infraestructura o repetiría un fallo transitorio bajo política, sin rebajar la exigencia de admisión.

**14.** Identificaría regla, código, ámbito exacto, motivo, ticket, propietario, aprobación verificable y vencimiento. Limitaría qué reglas son excepcionables. Una excepción escrita por el candidato no acredita autorización, y una caducada no debe renovarse silenciosamente.

**15.** Porque la rama candidata puede modificar el workflow o los scripts que producen el mismo check. El servidor podría ver un resultado exitoso sin haber ejecutado la regla prevista. Protege la cadena de verificación y su fuente, usa revisión de cambios críticos y, para mayor criticidad, política externa confiable.

**16.** Los tests, instalación de dependencias y scripts pueden ejecutar código de la PR. Si el job tiene un token de escritura o secretos, ese código puede acceder a capacidades que no debería tener. Separa ejecución no confiable y publicación privilegiada, utiliza mínimo privilegio y evita checkout no confiable en triggers privilegiados.

**17.** Evitan aceptar únicamente resultados calculados contra una base antigua cuando varias PR se integran juntas. Verifican candidatos de integración según su mecanismo. Requieren configurar los eventos y checks correspondientes; la cola no elimina la necesidad de pruebas de contrato.

**18.** No. Asigna responsables y solicitudes de revisión, pero requiere reglas de aprobación efectivas para condicionar el merge. La disponibilidad, precedencia y número de aprobaciones dependen de la plataforma. Protege el propio archivo y comprueba su aplicación.

**19.** Que una identidad ordinaria no pueda integrar un cambio que viola la política, y que un cambio permitido pueda seguir el flujo. Registra revisión, política, actor y evidencia, en un repo o rama de pruebas. Si el mecanismo no está disponible, marca el límite como no verificado.

**20.** La attestation acredita información sobre el origen de un artefacto cuando se verifica su firma e identidad; no demuestra que su comportamiento sea correcto. Los tests comprueban propiedades seleccionadas. La política de release puede exigir ambos tipos de evidencia.

**21.** Es una comprobación ejecutable de una propiedad del contrato, como que devolver 403 no borre un gasto. Ligarlo a una versión confiable evita que cambiar el código y relajar el requisito en el mismo diff oculte el defecto. Si el contrato cambia de forma legítima, debe revisarse su evolución.

**22.** Cuando existen comprobaciones básicas y hay valor en descubrir defectos que todavía requieren juicio. Dale acceso de lectura, salida estructurada y evals con canarios. Mide precisión, coste y omisiones; no lo conviertas automáticamente en aprobador ni sustituto de tests.

**23.** Éxito funcional independiente, tiempo hasta feedback, tasa de PR aceptada a la primera, reintentos, falsos positivos, defectos escapados, coste de implementación y revisión. Compara tareas equivalentes desde estados limpios y repite. No uses número de bloqueos como única métrica de valor.

**24.** Trabaja con snapshots, grafo y scanner simulados; no verifica Git, autenticidad del reporte, aislamiento, identidad, permisos de servidor ni seguridad real. Los selftests prueban el núcleo de decisión y casos definidos. Adaptadores confiables y sondas del servidor son necesarios antes de considerarlo control de producción.

# Anexo D. Glosario técnico

| Término | Significado en estos apuntes |
|---|---|
| ADR | Registro versionado de decisión arquitectónica y sus consecuencias |
| Agent Legibility | Facilidad para localizar, entender y verificar el proyecto mediante agentes |
| Attestation | Declaración verificable sobre origen o propiedades de un artefacto |
| Baseline | Estado conocido de referencia; puede incluir deuda aceptada explícitamente |
| Branch protection | Política aplicada por servidor a operaciones sobre una rama |
| Canary | Caso conocido para detectar degradación de un mecanismo de evaluación |
| Check / status | Resultado de una comprobación asociado a una revisión |
| CODEOWNERS | Mapa de propietarios de rutas para revisión |
| Contract witness | Prueba ejecutable de una propiedad de comportamiento del contrato |
| Defense in Depth | Capas complementarias de protección con independencia suficiente |
| Diff base | Revisión de referencia para interpretar cambios |
| Evals | Evaluaciones del comportamiento de agentes o sistemas, con casos y métricas |
| Fail closed | No permitir una transición protegida sin evidencia válida |
| Fail open | Permitir continuar cuando no puede decidirse |
| Fitness function | Comprobación o métrica de una característica arquitectónica |
| Fixture | Entrada de prueba controlada con resultado esperado |
| Guard | Comprobación identificable de una propiedad |
| Guardrail | Mecanismo de protección amplio, término no unívoco |
| Invariante | Propiedad que debe mantenerse dentro de un alcance definido |
| Meta-guarda | Regla que comprueba la integridad o completitud del harness |
| Mutation testing | Introducir modificaciones temporales y medir si los tests las detectan |
| OIDC | Protocolo de identidad utilizado, entre otros usos, para credenciales temporales de CI |
| Policy as Code | Política expresada como código o reglas procesables y probables |
| PPE | Poisoned Pipeline Execution: manipulación del proceso de build por entradas modificables |
| Provenance | Información verificable sobre proceso y origen de un artefacto |
| Quality gate | Decisión basada en condiciones de aceptación |
| Repository Harness | Sistema de orientación, verificación y admisión de cambios de un repositorio |
| Ruleset | Conjunto de reglas aplicado por servidor, término específico de GitHub en esta comparación |
| SBOM | Inventario de componentes de software |
| SCA / SAST | Análisis de componentes/dependencias y análisis estático de seguridad |
| Selftest | Suite que prueba las comprobaciones del propio harness |
| SLSA | Marco de integridad de la cadena de suministro de software |
| Sonda | Experimento que comprueba configuración efectiva de una frontera |
| Waiver | Excepción autorizada, limitada y registrada |

# Bibliografía y referencias

Las referencias siguientes sirven para profundizar y verificar detalles. No son un listado de configuraciones copiadas; las propuestas de arquitectura, ejercicios y código del manual son propios. Los estudios observacionales y preprints no prueban que el mismo efecto se reproduzca en todos los repositorios. La documentación de plataformas se consulta por versión y plan. Fecha de consulta: 12 de diciembre de 2026.

- **[R1]** OpenAI. [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/). 11 de febrero de 2026. Caso de repositorio legible, restricciones de arquitectura y mantenimiento de coherencia.
- **[R2]** Marmelab. [The State of AI Harness Engineering 2026](https://marmelab.com/blog/2026/09/24/the-state-of-ai-harness-engineering-2026.html). 24 de septiembre de 2026. Estudio observacional de repositorios; su muestra y definiciones limitan la generalización.
- **[R3]** [Harness Engineering: Anatomy, Architecture, and Evolution of Coding Agents — A Source-Code Study of Eleven Systems](https://arxiv.org/abs/2609.00006). 2026. Estudio de runtimes de agentes; contexto para diferenciar mecanismos del agente y del repositorio.
- **[R4]** OWASP. [CICD-SEC-4: Poisoned Pipeline Execution](https://owasp.github.io/www-project-top-10-ci-cd-security-risks/CICD-SEC-04-Poisoned-Pipeline-Execution). Riesgos de ejecución manipulada y fronteras de CI.
- **[R5]** GitHub Docs. [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). Condiciones de integración y revisiones.
- **[R6]** GitHub Docs. [Available rules for rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets) y [versión Enterprise Cloud](https://docs.github.com/en/enterprise-cloud@latest/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets). Reglas, enforcement, fuentes de checks y workflows requeridos según alcance.
- **[R7]** GitHub Docs. [Troubleshooting required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks) y [Managing a merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue). Estados, eventos y combinaciones de integración.
- **[R8]** GitHub Docs. [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) y [Securely using pull_request_target](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target). Aislamiento, uso de tokens y fijación de acciones.
- **[R9]** GitHub Docs. [About code owners](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners). Propiedad de rutas y aprobación.
- **[R10]** GitLab Docs. [Protected branches](https://docs.gitlab.com/user/project/repository/branches/protected/), [Merge request approval rules](https://docs.gitlab.com/user/project/merge_requests/approvals/rules/) y [Pipeline execution policies](https://docs.gitlab.com/user/application_security/policies/pipeline_execution_policies/). Controles del servidor y políticas externas según plan.
- **[R11]** GitLab Docs. [Types of pipelines](https://docs.gitlab.com/ci/pipelines/pipeline_types/) y [Merge trains](https://docs.gitlab.com/ci/pipelines/merge_trains/). Diferencias entre pipeline de rama, MR y combinación.
- **[R12]** GitHub Docs. [About secret scanning alerts](https://docs.github.com/en/code-security/concepts/secret-security/about-alerts) y [Code scanning merge protection](https://docs.github.com/en/code-security/concepts/code-scanning/merge-protection). Controles de seguridad y límites.
- **[R13]** GitHub Docs. [Reviewing dependency changes in a pull request](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-dependency-changes-in-a-pull-request). Revisión del impacto de dependencias.
- **[R14]** OWASP. [CI/CD Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/CI_CD_Security_Cheat_Sheet.html). Mínimo privilegio, credenciales, riesgos de dependencias y build.
- **[R15]** SLSA. [Specification v1.2: Build Track Basics](https://slsa.dev/spec/v1.2/build-track-basics). Niveles y propiedades del proceso de construcción.
- **[R16]** SLSA. [Build: Provenance](https://slsa.dev/spec/v1.2/build-provenance). Formato y significado de información de procedencia.
- **[R17]** ArchUnit. [User Guide](https://www.archunit.org/userguide/html/000_Index.html). Verificación de arquitectura Java mediante reglas sobre dependencias.
- **[R18]** dependency-cruiser. [Repositorio y documentación](https://github.com/sverweij/dependency-cruiser). Grafo de dependencias y reglas de JavaScript/TypeScript.
- **[R19]** GitHub Docs. [Using artifact attestations to establish provenance for builds](https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations). Evidencia de origen y verificación de artefactos.
- **[R20]** GitHub Docs. [OpenID Connect reference](https://docs.github.com/en/actions/reference/security/oidc). Identidad de workflow y credenciales de corta duración.
- **[R21]** [Green CI, Swallowed Errors: LLM Agents Clear Warnings but Keep the Bug](https://arxiv.org/abs/2612.02421). Preprint presentado el 1 de diciembre de 2026. [Ficha y resumen consultable](https://huggingface.co/papers/2612.02421). Estudia reparaciones superficiales y testigos ejecutables; resultados limitados a los casos evaluados.
- **[R22]** [Measuring an Autonomous Issue-to-Merge Pipeline in Production: Cost, Autonomy, and What the Instrumentation Missed](https://arxiv.org/abs/2612.01448). Preprint de diciembre de 2026. [Resumen indexado](https://scixplorer.org/abs/2026arXiv261201448C/abstract?ads_compat=1&fromADS=true). Costes y límites de observación de un caso de producción.
- **[R23]** Open Policy Agent. [Policy Language](https://www.openpolicyagent.org/docs/policy-language). Rego y evaluación de políticas sobre datos estructurados.
- **[R24]** Stryker Mutator. [What is mutation testing?](https://stryker-mutator.io/docs/). Conceptos y uso de pruebas de mutación.

**Material de partida del proyecto.** [L1] Roadmap · Construir un harness de agente; [L2] Roadmap · Construir un harness de repositorio; [L3] Roadmap · Proyecto práctico con los dos harness. Documentos del proyecto, 1 de diciembre de 2026. Sus propuestas sobre comandos, guardas, fixtures y validación se han ampliado y adaptado a GitHub, manteniendo GitLab como alternativa. Los objetivos y umbrales de esos documentos son recomendaciones para el laboratorio, no requisitos universales ni observaciones verificadas del repositorio actual.

**Siguiente volumen:** Advanced Harness Engineering. Seguridad, agentes de larga duración, Evaluation Harness, observabilidad, optimización de coste y evolución de los controles mediante experimentos.
