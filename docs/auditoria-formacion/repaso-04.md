# Repaso sin pistas · Volumen 04

[Volver al itinerario](10-estudio.md) · [Informe del volumen](04.md)

Estas 24 fichas reorganizan el cuestionario original. La numeración es continua dentro del volumen. Antes de desplegar una respuesta, contesta en voz alta o por escrito y aporta un caso propio. Puntúa 0 si no puedes explicarlo, 1 si necesitas una pista y 2 si puedes justificarlo con evidencia. Repite al día siguiente las fichas de 0 o 1. Para las de 2 cambia el caso la próxima semana.

### 04 · 01

¿Qué diferencia un Repository Harness de un Agent Harness?

<details>
<summary>Contrastar con el manual</summary>

El Agent Harness gobierna acciones dentro de una ejecución concreta: tools, contexto, permisos, sandbox y loop. El Repository Harness orienta el trabajo y evalúa un cambio candidato con independencia del ejecutor; la política de servidor determina si puede integrarse. Un hook puede formar parte de ambos flujos, pero no adquiere autoridad externa por estar versionado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2143) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2170)

</details>

### 04 · 02

¿Por qué un pre-commit no es un control de integración?

<details>
<summary>Contrastar con el manual</summary>

El hook depende del entorno local y de que se invoque por un camino compatible. Puede no estar instalado o no ejecutarse en operaciones por API. Es útil para feedback temprano; el servidor debe exigir evidencia independiente del hook. La prueba es demostrar que un cambio inválido sigue bloqueado aun cuando no se ejecutó el hook.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2144) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2172)

</details>

### 04 · 03

¿Qué significa que el repositorio sea legible para agentes?

<details>
<summary>Contrastar con el manual</summary>

Que el agente pueda localizar requisitos, rutas, ejemplos y comandos relevantes y obtener diagnósticos accionables. Un mapa breve con descubrimiento progresivo puede ser mejor que un documento enorme siempre cargado. Se evalúa con tareas desde sesiones limpias y se mide coste de exploración y errores.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2145) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2174)

</details>

### 04 · 04

¿Por qué una rama protegida no garantiza calidad funcional?

<details>
<summary>Contrastar con el manual</summary>

La protección solo aplica condiciones configuradas. Si falta un test de autorización, un cambio que borra datos incorrectamente puede pasar lint y guardas. Necesitas contratos, pruebas, revisión y controles de integración coherentes. Ninguno prueba corrección universal por sí solo.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2146) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2176)

</details>

### 04 · 05

¿Qué estados debería distinguir una guarda y por qué?

<details>
<summary>Contrastar con el manual</summary>

PASS para entrada analizada sin violaciones; VIOLATION para propiedad incumplida; ERROR cuando no se puede evaluar. Una excepción autorizada debe conservarse como estado diferenciado o evidencia adicional. Error de infraestructura y violación bloquean el gate crítico, pero tienen vías de resolución diferentes.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2147) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2178)

</details>

### 04 · 06

¿Qué evidencia necesita una regla de dependencias transitivas?

<details>
<summary>Contrastar con el manual</summary>

Un grafo suficientemente completo y resuelto; debe contemplar rutas, alias y la semántica de dependencia definida. A partir de él, una búsqueda de alcance detecta un camino entre módulos prohibidos. La prueba del extractor es tan importante como la función de recorrido. Dependencias dinámicas pueden quedar fuera de cobertura.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2148) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2180)

</details>

### 04 · 07

¿Cómo separar una función pura de un adaptador?

<details>
<summary>Contrastar con el manual</summary>

El adaptador lee Git, archivos o un reporte y los valida. La función recibe datos explícitos, no depende de reloj, red ni filesystem y devuelve violaciones. Esto permite reproducir fixtures. Se prueban separadamente y juntos; un adaptador que entrega vacío por error puede invalidar una buena función.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2149) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2182)

</details>

### 04 · 08

¿Por qué una guarda G-SIZE no demuestra mantenibilidad?

<details>
<summary>Contrastar con el manual</summary>

Mide una característica parcial: longitud. Un archivo corto puede contener código incohesivo o difícil de entender, y uno largo puede representar un esquema generado. Usa un umbral justificado, scope y excepciones, y complementa con dependencias, complejidad y revisión.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2150) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2184)

</details>

### 04 · 09

¿Qué diferencia un fixture negativo de un canario de revisión IA?

<details>
<summary>Contrastar con el manual</summary>

Un fixture negativo exige una salida determinista de la regla para una entrada conocida. Un canario de IA mide la capacidad de un revisor probabilístico de identificar un defecto conocido, con repetición y casos válidos. El canario no acredita cada PR que el modelo revisa.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2151) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2186)

</details>

### 04 · 10

¿Cómo detectar una guarda que siempre falla?

<details>
<summary>Contrastar con el manual</summary>

El selftest exige que el caso bueno pase con cero hallazgos y el malo devuelva el código exacto. Si la guarda lanza una excepción, se clasifica como fallo del mecanismo, no como detección correcta. Una mutación que siempre retorna violaciones también falla el fixture bueno.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2152) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2188)

</details>

### 04 · 11

¿Por qué hay que proteger fixtures y no solo las reglas?

<details>
<summary>Contrastar con el manual</summary>

El fixture define el criterio de verificación. Un cambio podría modificar regla y fixture conjuntamente, o retirar el caso negativo. Registra pruebas esperadas, revisa cambios críticos y establece una raíz de confianza externa cuando sea necesario.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2153) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2190)

</details>

### 04 · 12

¿Qué diferencia cobertura de líneas y mutation testing?

<details>
<summary>Contrastar con el manual</summary>

Cobertura de líneas mide ejecución; mutation testing mide si ciertos cambios introducidos de manera controlada son detectados por los tests. Ninguno garantiza cobertura semántica total. Ambos deben interpretarse según alcance, mutantes equivalentes y requisitos críticos.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2154) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2192)

</details>

### 04 · 13

¿Qué harías si un scanner termina sin producir informe?

<details>
<summary>Contrastar con el manual</summary>

Clasificaría como ERROR si el reporte es obligatorio y no existe evidencia de ejecución completa. No interpretaría el resultado como cero hallazgos. Repararía la infraestructura o repetiría un fallo transitorio bajo política, sin rebajar la exigencia de admisión.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2155) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2194)

</details>

### 04 · 14

¿Cómo limitar una excepción de seguridad o arquitectura?

<details>
<summary>Contrastar con el manual</summary>

Identificaría regla, código, ámbito exacto, motivo, ticket, propietario, aprobación verificable y vencimiento. Limitaría qué reglas son excepcionables. Una excepción escrita por el candidato no acredita autorización, y una caducada no debe renovarse silenciosamente.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2156) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2196)

</details>

### 04 · 15

¿Por qué un check requerido puede ser insuficiente frente a CI editable?

<details>
<summary>Contrastar con el manual</summary>

Porque la rama candidata puede modificar el workflow o los scripts que producen el mismo check. El servidor podría ver un resultado exitoso sin haber ejecutado la regla prevista. Protege la cadena de verificación y su fuente, usa revisión de cambios críticos y, para mayor criticidad, política externa confiable.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2157) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2198)

</details>

### 04 · 16

¿Qué riesgo tiene ejecutar código de PR con credenciales privilegiadas?

<details>
<summary>Contrastar con el manual</summary>

Los tests, instalación de dependencias y scripts pueden ejecutar código de la PR. Si el job tiene un token de escritura o secretos, ese código puede acceder a capacidades que no debería tener. Separa ejecución no confiable y publicación privilegiada, utiliza mínimo privilegio y evita checkout no confiable en triggers privilegiados.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2158) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2200)

</details>

### 04 · 17

¿Qué problema resuelven merge queues y merge trains?

<details>
<summary>Contrastar con el manual</summary>

Evitan aceptar únicamente resultados calculados contra una base antigua cuando varias PR se integran juntas. Verifican candidatos de integración según su mecanismo. Requieren configurar los eventos y checks correspondientes; la cola no elimina la necesidad de pruebas de contrato.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2159) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2202)

</details>

### 04 · 18

¿CODEOWNERS por sí solo exige aprobación?

<details>
<summary>Contrastar con el manual</summary>

No. Asigna responsables y solicitudes de revisión, pero requiere reglas de aprobación efectivas para condicionar el merge. La disponibilidad, precedencia y número de aprobaciones dependen de la plataforma. Protege el propio archivo y comprueba su aplicación.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2160) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2204)

</details>

### 04 · 19

¿Qué debe comprobar una sonda del servidor?

<details>
<summary>Contrastar con el manual</summary>

Que una identidad ordinaria no pueda integrar un cambio que viola la política, y que un cambio permitido pueda seguir el flujo. Registra revisión, política, actor y evidencia, en un repo o rama de pruebas. Si el mecanismo no está disponible, marca el límite como no verificado.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2161) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2206)

</details>

### 04 · 20

¿Qué diferencia una attestation y una prueba de corrección funcional?

<details>
<summary>Contrastar con el manual</summary>

La attestation acredita información sobre el origen de un artefacto cuando se verifica su firma e identidad; no demuestra que su comportamiento sea correcto. Los tests comprueban propiedades seleccionadas. La política de release puede exigir ambos tipos de evidencia.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2162) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2208)

</details>

### 04 · 21

¿Qué es un testigo de contrato y por qué ligarlo a la base?

<details>
<summary>Contrastar con el manual</summary>

Es una comprobación ejecutable de una propiedad del contrato, como que devolver 403 no borre un gasto. Ligarlo a una versión confiable evita que cambiar el código y relajar el requisito en el mismo diff oculte el defecto. Si el contrato cambia de forma legítima, debe revisarse su evolución.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2163) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2210)

</details>

### 04 · 22

¿Cuándo conviene introducir un revisor IA?

<details>
<summary>Contrastar con el manual</summary>

Cuando existen comprobaciones básicas y hay valor en descubrir defectos que todavía requieren juicio. Dale acceso de lectura, salida estructurada y evals con canarios. Mide precisión, coste y omisiones; no lo conviertas automáticamente en aprobador ni sustituto de tests.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2164) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2212)

</details>

### 04 · 23

¿Qué datos medirías en un experimento de mejora de harness?

<details>
<summary>Contrastar con el manual</summary>

Éxito funcional independiente, tiempo hasta feedback, tasa de PR aceptada a la primera, reintentos, falsos positivos, defectos escapados, coste de implementación y revisión. Compara tareas equivalentes desde estados limpios y repite. No uses número de bloqueos como única métrica de valor.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2165) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2214)

</details>

### 04 · 24

¿Qué huecos tiene el laboratorio ejecutable de este volumen?

<details>
<summary>Contrastar con el manual</summary>

Trabaja con snapshots, grafo y scanner simulados; no verifica Git, autenticidad del reporte, aislamiento, identidad, permisos de servidor ni seguridad real. Los selftests prueban el núcleo de decisión y casos definidos. Adaptadores confiables y sondas del servidor son necesarios antes de considerarlo control de producción.

[Pregunta original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2166) · [Solución original](https://github.com/danielhhdev/harness-lab/blob/95f4e854e4dbdc15d06c70aa0de56ee1c195f121/docs/formacion/04-repository-harness/README.md?plain=1#L2216)

</details>
