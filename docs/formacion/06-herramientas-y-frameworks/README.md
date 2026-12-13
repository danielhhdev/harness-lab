# Harness Engineering — Volumen 06: Herramientas, frameworks y protocolos

> Harness Lab · Edición 2.0 · 13 de diciembre de 2026

[Ruta de estudio](../README.md) · [PDF](Harness_Engineering_Volumen_06_Herramientas_Frameworks_Protocolos.pdf) · [Unidad 07](../v2/07.md) · [Repaso](../../auditoria-formacion/repaso-06.md) · [Laboratorio ZIP](Harness_Engineering_Volumen_06_Laboratorio.zip)

**Cómo utilizar esta edición.** Escribe una primera respuesta a la pregunta de cada capítulo. Busca después el caso resuelto y contrasta tu criterio con el de la práctica. [Guía de ejecución](../v2/practicas/README.md) · [Cuaderno](../v2/cuaderno.md).

## Guía de estudio

Los volúmenes 1–5 explicaron los principios de un harness, su runtime, los patrones de coordinación, los controles de repositorio y las técnicas para operar y evaluar agentes. Este volumen responde a una pregunta de arquitectura: **¿con qué piezas construyo el sistema, qué responsabilidad asigno a cada una y cómo evito quedar atrapado en una implementación concreta?**

No se trata de memorizar nombres de librerías. Un buen arquitecto distingue un protocolo de interoperabilidad de un motor de workflows, una herramienta de inspección de un mecanismo de autorización, un SDK para un coding agent de una biblioteca de integración con modelos. Solo entonces puede elegir una pila tecnológica proporcionada al problema.

**Objetivos.** Al terminar podrás diseñar una integración MCP, diferenciar A2A, ACP y AG-UI, seleccionar entre un coding harness existente y un framework para agentes de negocio, evaluar una herramienta mediante pruebas de contrato y proponer una pila tecnológica para una Software Factory con controles independientes.

**Ruta.** El capítulo 28 cubre protocolos y estándares; el 29, coding agents; el 30, SDK y frameworks; el 31, herramientas complementarias. El caso integrado aplica las decisiones a Harness Lab y a un escenario de migración Java. El laboratorio ejecutable practica los contratos y la selección por capacidades sin necesitar una API de IA.

**Criterio editorial.** Las referencias [R1]–[R57] se consultaron el 12 de diciembre de 2026, salvo la fecha de publicación indicada. No se pretende certificar la última versión de cada paquete. Las comparativas son análisis arquitectónicos propios basados en las interfaces documentadas; no son benchmarks. Las configuraciones ilustrativas no se han probado contra servicios reales. Los ejemplos de protocolos simplifican algunos campos y no sustituyen un SDK conforme. La revisión de MCP 2026-07-28, A2A 1.0.1 y ACP v1 sirven como referencias concretas; se distinguen borradores, previews y extensiones.

```mermaid
flowchart TD
u["Usuario / IDE / interfaz web"]
i["ACP o AG-UI / adaptador de interfaz"]
o["Control plane / workflow durable"]
h["Agent harness / SDK"]
m["Gateway de modelos"]
t["MCP / herramientas y datos"]
a["A2A / servicio agéntico remoto"]
v["Repository harness / evals independientes"]
u --> i
i --> o
o --> h
h --> m
h --> t
h --> a
h --> v
v --> o
```

*Figura 1. Mapa conceptual de la pila. No hace falta instalar todas las cajas; cada una representa una responsabilidad que debe estar cubierta si el caso lo requiere.*

## Índice de capítulos

- [28. Protocolos y estándares](#28-protocolos-y-estándares)
- [29. Coding Agent Harnesses](#29-coding-agent-harnesses)
- [30. SDK y frameworks de construcción de agentes](#30-sdk-y-frameworks-de-construcción-de-agentes)
- [31. Ecosistema de herramientas complementarias](#31-ecosistema-de-herramientas-complementarias)
- [Anexo A. Caso integrado: elegir tecnología para Harness Lab](#anexo-a-caso-integrado-elegir-tecnología-para-harness-lab)
- [Anexo B. Laboratorio ejecutable: selección de backends y contratos](#anexo-b-laboratorio-ejecutable-selección-de-backends-y-contratos)
- [Anexo C. Autoevaluación y soluciones razonadas](#anexo-c-autoevaluación-y-soluciones-razonadas)
- [Anexo D. Glosario técnico](#anexo-d-glosario-técnico)
- [Bibliografía y referencias](#bibliografía-y-referencias)

# 28. Protocolos y estándares

**La aplicación recibe una respuesta HTTP correcta pero la incidencia solicitada no aparece. ¿En qué capa buscarías el error?** [Unidad 07](../v2/07.md) · [Caso resuelto](#caso-28)

Un protocolo define cómo cooperan componentes independientes. El harness sigue siendo responsable de las decisiones que toma y de los efectos que permite. Que dos productos hablen el mismo protocolo no garantiza que tengan las mismas capacidades, que puedan compartir sesiones, que entiendan idénticamente una skill o que apliquen la misma política de acceso.

## 28.1. Model Context Protocol (MCP)

MCP define cómo un cliente y un servidor intercambian peticiones, resultados y descripciones de capacidades. En un asistente de incidencias, el servidor publica una operación de consulta, el host decide si la ofrece al modelo y el cliente envía la solicitud autorizada. El servidor aplica además las reglas del recurso. Distinguir estos papeles permite cambiar de modelo sin trasladar la lógica de acceso a cada prompt y localizar en qué frontera se produjo un fallo.

El problema original es la multiplicación de integraciones. Si existen cinco agentes y ocho sistemas externos, una solución específica para cada combinación podría requerir hasta cuarenta adaptadores. Con una interfaz común, idealmente se mantienen cinco integraciones cliente y ocho servidores; todavía quedan diferencias de autenticación, semántica y versión. No es una reducción de complejidad automática: se cambia un conjunto de adaptadores por un contrato compartido que necesita gobernanza.

| Primitiva | Propósito | Ejemplo | Decisión del harness |
| --- | --- | --- | --- |
| Tools | Ejecutar una capacidad | `get_issue` | Validar argumentos, identidad, permisos y resultado |
| Resources | Exponer información identificable | `docs://architecture/v2` | Elegir qué contenido recuperar y cuánto contexto gastar |
| Prompts | Ofrecer plantillas de interacción | `review-migration` | Decidir cuándo aplicar la plantilla |

Un recurso no es necesariamente inmutable ni autorizado para cualquier usuario. Una tool tampoco es necesariamente una operación de escritura: una consulta compleja suele exponerse como herramienta porque necesita argumentos. La distinción depende del contrato, no de la peligrosidad.

**MCP frente a function calling.** Function calling es la interfaz entre el modelo y su aplicación: el modelo devuelve un nombre y argumentos. MCP permite que esa aplicación acceda a un servidor externo de capacidades. El mismo tool call puede ejecutarse mediante una función local, una API REST, un proceso o un cliente MCP. MCP no es un requisito para utilizar herramientas y el modelo no necesita conocer el transporte.

```mermaid
flowchart TD
m["Modelo: propone get_issue"]
h["Host / harness: valida y autoriza"]
c["Cliente MCP"]
s["Servidor MCP de incidencias"]
r["API del sistema de tickets"]
m --> h
h --> c
c --> s
s --> r
r --> s
s --> c
c --> h
h --> m
```

*Figura 2. El modelo solicita; el host decide; el servidor comprueba sus propios permisos. La respuesta vuelve como observación, no como una instrucción privilegiada.*

## 28.2. Arquitectura de clientes y servidores MCP

### El transporte y la revisión de julio de 2026

El host posee la sesión del usuario, su política y su modelo. Puede gestionar varios clientes MCP; cada cliente adapta un servidor. El servidor publica capacidades y las implementa sobre sistemas reales. En una instalación local, el transporte stdio permite que un proceso cliente intercambie mensajes con un proceso hijo. En una integración remota, Streamable HTTP usa HTTP para transportar mensajes JSON-RPC. Se deben acordar la revisión de protocolo, el transporte y las capacidades que realmente soportan ambas partes.

En la especificación 2025-11-25 se utilizaba una negociación inicial con `initialize`/`initialized`; en la revisión 2026-07-28 el núcleo abandona las sesiones de transporte obligatorias y la negociación inicial. Cada petición incluye su versión y sus capacidades de cliente. Para conocer las del servidor se puede consultar `server/discover`. El servidor debe implementar ese método aunque el cliente decida omitir la consulta. Véanse las [reglas de compatibilidad entre versiones](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning). Se introducen peticiones multivuelta (MRTR) para pedir información adicional, metadatos de caché y un marco de extensiones. Tasks pasa a una extensión. El anuncio también establece el camino de retirada de mecanismos anteriores [R1–R3].

| Aspecto | Implementaciones anteriores | Revisión 2026-07-28 |
| --- | --- | --- |
| Inicio | Handshake de inicialización | Método de descubrimiento obligatorio en el servidor, uso opcional por el cliente |
| Estado | Posibles sesiones de transporte | Núcleo sin sesión de transporte; estado de aplicación explícito |
| Petición adicional al cliente | Interacción iniciada por servidor | Continuación MRTR |
| Catálogo | Consultas y notificaciones según revisión | Indicaciones de caché y orden estable |
| Tareas largas | Según versión y capacidades | Extensión Tasks, si ambas partes la soportan |

**No mezclar revisiones.** Una aplicación que implemente a mano un handshake antiguo contra un servidor que solo ofrece el nuevo contrato puede fallar. Fija versiones compatibles del SDK y ejecuta pruebas de integración. No deduzcas compatibilidad a partir de que dos proyectos anuncien soporte MCP.

### Flujo HTTP ilustrativo

La [especificación de campos comunes](https://modelcontextprotocol.io/specification/2026-07-28/basic/index) exige la versión y las capacidades del cliente en los metadatos de cada solicitud de esta revisión. Se recomienda incluir la información del cliente. El [transporte Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http) exige que el cliente anuncie los dos formatos de respuesta. En esta llamada el nombre y método de las cabeceras deben coincidir con el cuerpo.

El ejemplo muestra las cabeceras de aplicación y el cuerpo por separado. Utiliza un dominio ficticio y omite credenciales y detalles del encuadre HTTP. Identificar el cliente no concede acceso a una incidencia.

```http
POST /mcp HTTP/1.1
Host: tools.example.invalid
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: get_issue
```

```json
{
  "jsonrpc": "2.0",
  "id": 17,
  "method": "tools/call",
  "params": {
    "name": "get_issue",
    "arguments": {
      "issue_id": "LAB-41"
    },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {},
      "io.modelcontextprotocol/clientInfo": {
        "name": "harness-lab",
        "version": "0.2"
      }
    }
  }
}
```

**Prueba negativa.** Conserva la cabecera de versión y sustituye solo el valor de `io.modelcontextprotocol/protocolVersion` del cuerpo por `2025-11-25`. El comprobador local debe señalar una discordancia. Vuelve al ejemplo correcto y retira por separado `Accept`, la versión y las capacidades. Un objeto vacío de capacidades declara que el cliente no ofrece ninguna. Omitir el campo obligatorio es otro caso.

En la respuesta se diferencian fallos del protocolo, fallos de la herramienta y resultados de dominio. Que el HTTP devuelva 200 no significa que la operación de negocio haya tenido éxito. Una consulta puede devolver `not_found`, un informe parcial o un error por permisos. El adaptador debe normalizar cada caso y no permitir que el agente deduzca que una escritura ocurrió a partir de texto ambiguo.

### Diseñar un servidor que no sea una puerta trasera

1. Define las operaciones desde casos de uso. `read_issue(id)` es preferible a exponer una consola SQL arbitraria para buscar un ticket.
2. Autentica al usuario o servicio y comprueba la autorización dentro de cada operación. No confíes en que el host ya lo hizo.
3. Separa lectura, propuesta de cambio y ejecución. Para una acción irreversible, valida un consentimiento específico y vigente en el servicio que produce el efecto.
4. Trata argumentos, descripciones, documentos y continuaciones como datos no confiables. Usa un contrato de salida, límites de tamaño y tiempos máximos.
5. Registra el identificador de la ejecución y el resultado sin volcar credenciales ni documentos sensibles a los logs.

```mermaid
flowchart TD
c["Cliente MCP autenticado"]
g["Gateway: versión, cuota y audiencia"]
p["Autorización por operación y recurso"]
s["Servidor / adaptador de dominio"]
d["Datos del tenant autorizado"]
e["Registro de evidencia"]
c --> g
g --> p
p --> s
s --> d
s --> e
```

*Figura 3. La política de dominio se aplica antes de acceder al recurso. El gateway no reemplaza las comprobaciones del servidor.*

**MRTR y estado.** Un servidor puede requerir una decisión adicional. La reanudación no equivale a una autorización: vincula la confirmación al usuario, recurso, parámetros y caducidad; comprueba su integridad al volver a recibirla. Si el usuario confirmó publicar el informe A, no puede reutilizar esa confirmación para el informe B. El estado de la aplicación sigue necesitando persistencia aunque el protocolo de transporte sea stateless.

**Caché.** Las indicaciones de frescura y alcance del catálogo ayudan a evitar consultas repetidas, pero un catálogo autorizado para un usuario no se debe compartir con otro por comodidad. La caché nunca debe impedir que una revocación se aplique en la llamada real. Distingue cachear la descripción de una capacidad de cachear los datos obtenidos por ella.

**Prueba de aceptación.** Conecta dos clientes compatibles a un servidor de pruebas. Usa dos identidades con permisos diferentes, solicita el mismo recurso, verifica que solo la autorizada puede acceder, desconecta y vuelve a intentar. Prueba también una capacidad no soportada, un timeout y una respuesta mal formada. Documenta el resultado junto a la revisión del protocolo.

<a id="caso-28"></a>

### Leer un fallo por la capa que lo produjo

Para una lectura de LAB-41, reconstruye la secuencia desde fuera hacia dentro. Primero identifica revisión, transporte y formato. Después correlaciona el identificador de la respuesta JSON-RPC con la petición. Comprueba si hay error de protocolo, si la herramienta comunica un fallo y si el contenido describe realmente la incidencia autorizada.

| Cambio en una copia del ejemplo | Primera evidencia que buscar |
|---|---|
| Se omite la versión de la petición | Validación de campos obligatorios de la revisión |
| La cabecera indica otra herramienta | Discordancia entre ruta anunciada y contenido |
| Responde un identificador de llamada ajeno | Error de correlación en el adaptador |
| El cuerpo describe LAB-42 | Incumplimiento del contrato funcional de lectura |

El comprobador de la unidad 07 ensaya cinco condiciones del mensaje de entrada. Las dos últimas filas requieren una prueba de respuesta que ese comprobador no realiza. Separa en el informe las afirmaciones demostradas por una inspección local de las que exigirían un intercambio entre procesos.

## 28.3. Agent2Agent Protocol (A2A)

A2A está orientado a la interacción con agentes remotos como servicios que conservan su propia implementación. El cliente no necesita acceder al prompt, herramientas o memoria interna del servidor. Puede solicitar trabajo y observar un resultado directo o el progreso de una tarea. La documentación de la serie 1.0.1 describe Agent Cards, mensajes, partes, tareas y artefactos [R4–R5].

La Agent Card describe cómo localizar al agente, sus capacidades, interfaces y requisitos de autenticación. Es un documento de descubrimiento, no una prueba de calidad ni una concesión de confianza. Una organización debería mantener una lista de agentes aceptados, con identidad verificada, entornos autorizados, clasificación de datos y contratos de salida. Nunca concedas más privilegios por leer una tarjeta que dice «agente de seguridad».

| Concepto | Qué representa | Ejemplo |
| --- | --- | --- |
| Agent Card | Descripción de interfaz y habilidades | Agente de análisis de dependencias |
| Message | Intercambio de contenido | Solicitud de análisis para un commit |
| Part | Unidad de contenido | Texto, datos o referencia a fichero |
| Task | Trabajo con identidad y estado | Auditoría pendiente de finalizar |
| Artifact | Resultado de una tarea | Informe JSON de hallazgos |

```mermaid
flowchart TD
c["Orquestador cliente"]
d["Descubrimiento: Agent Card"]
s["Agente remoto autenticado"]
t["Task: trabajo y estado"]
a["Artifact: informe versionado"]
v["Validador del orquestador"]
c --> d
d --> s
c --> s
s --> t
t --> a
a --> v
v --> c
```

*Figura 4. A2A cruza la frontera de un servicio agéntico. La validación final permanece en el sistema solicitante.*

**Caso práctico.** Una factory de migraciones delega en un servicio de análisis legacy mantenido por otro equipo. Envía un identificador de snapshot y solicita un inventario de interfaces. El servicio devuelve una tarea y más adelante un artefacto. El orquestador comprueba que el resultado corresponde al snapshot esperado, que contiene las evidencias exigidas y que no se ha excedido el plazo. No comparte todos sus ficheros ni sus credenciales: comparte una referencia autorizada al material necesario.

A2A no es una cola de trabajos universal, ni garantiza exactly-once, ni sustituye un workflow engine. El agente remoto puede tardar, pedir información adicional, producir resultados parciales o quedar inaccesible. El consumidor necesita correlación, reconciliación, idempotencia para sus efectos y reglas para distinguir estados de espera de estados finales. Al cancelar, comprueba el estado real: la petición de cancelación puede llegar después de que se haya producido un efecto.

**Cuándo usarlo.** Es especialmente útil cuando los agentes pertenecen a equipos o plataformas distintos, se despliegan independientemente y tienen un contrato estable. Si dos funciones Python se ejecutan dentro del mismo proceso, introducir un servicio A2A suele añadir complejidad innecesaria. Un método tipado o un nodo de un grafo puede ser suficiente.

## 28.4. Agent Client Protocol (ACP)

ACP conecta clientes interactivos —por ejemplo, un editor de código— con agentes que se ejecutan fuera del cliente. El objetivo es no construir una integración de IDE distinta para cada runtime. El cliente maneja la experiencia de usuario, la presentación del plan, los permisos que le corresponde solicitar y ciertas capacidades del entorno; el agente conserva su loop. La documentación distingue ACP v1 como versión estable y v2 como preview [R6].

No confundas ACP (Agent Client Protocol) con otros proyectos que hayan utilizado las mismas siglas. Aquí se estudia el protocolo documentado en agentclientprotocol.com. Su ámbito principal es la integración cliente-agente, no la delegación entre servicios de negocio de A2A.

```mermaid
flowchart TD
ide["IDE / cliente ACP"]
s["Sesión y turno de prompt"]
a["Agente de código externo"]
p["Solicitud de permiso / actualización de plan"]
w["Workspace y herramientas"]
ide --> s
s --> a
a --> p
p --> ide
a --> w
```

*Figura 5. ACP normaliza parte de la interacción entre el cliente y el agente. Las capacidades de sesión y workspace dependen de la versión negociada.*

Un cliente inicia la interacción, crea o carga una sesión según soporte, envía el objetivo y recibe actualizaciones durante el turno. Los estados de las herramientas y las peticiones de permiso se representan de manera estructurada. Una implementación debe diferenciar la autorización comunicada por el cliente de la autoridad del entorno de ejecución: si el proceso del agente dispone de una credencial independiente, el IDE no puede revocarla mágicamente.

**Prueba de interoperabilidad.** En un repositorio temporal, pide al cliente que envíe una tarea de lectura, que cancele una ejecución larga y que deniegue una modificación. Repite con otro agente ACP y comprueba las diferencias de capacidades declaradas. No supongas que los mismos comandos de sesión, subagentes o mecanismos de archivos existen en todas las implementaciones.

## 28.5. Agent-User Interaction Protocol (AG-UI)

AG-UI proporciona una interfaz basada en eventos entre un backend agéntico y una aplicación de usuario [R7]. Sirve para construir una UI que pueda representar progreso, mensajes incrementales, llamadas a herramientas y cambios de estado, sin estar acoplada a los mensajes internos de un proveedor de modelos.

La UI puede recibir eventos asociados a una ejecución y presentar, por ejemplo, que una tarea está analizando código, que hay un resultado parcial o que se necesita una intervención. No es necesario enviar al navegador el transcript completo del modelo. Es mejor emitir una proyección de estado diseñada para el usuario, con filtrado de datos y un contrato de eventos versionado.

```mermaid
flowchart TD
ui["Interfaz de usuario"]
b["Backend / adaptador AG-UI"]
h["Runtime y estado de ejecución"]
p["Servicio de aprobación"]
e["Eventos visibles y filtrados"]
ui --> b
b --> h
h --> e
e --> ui
ui --> p
p --> h
```

*Figura 6. Separación entre las actualizaciones que ve el usuario y el servicio que decide si una aprobación es válida.*

**Diseño de streaming.** Los eventos deben correlacionarse por ejecución y, cuando proceda, por mensaje o llamada. La UI debe tolerar reconexiones y duplicados. Si se pierde un delta de texto, necesita una forma de reconstruir la proyección a partir de una fuente de verdad. Una notificación de finalización de la UI no equivale a un commit persistido en el backend.

**Ejemplo.** Un portal muestra una migración de pantalla. El backend emite el estado `analizando`, después un resumen del plan y finalmente la evidencia de los checks. El usuario ve la solicitud de aprobación vinculada al hash del artefacto; su respuesta llega al servicio de políticas. No basta que el navegador envíe un evento de «aprobado»: el servidor debe verificar autenticación, rol, alcance y caducidad.

AG-UI y ACP pueden coexistir. ACP es apropiado para integrar un agente de desarrollo en un cliente; AG-UI se ajusta a interfaces web que representan un workflow agéntico. En ambos casos, verifica las capacidades reales y qué parte de la seguridad queda fuera de su contrato.

## 28.6. AGENTS.md como estándar abierto de instrucciones

AGENTS.md es un formato convencional, en Markdown, para orientar a agentes de programación dentro de un repositorio [R8]. No es un protocolo de ejecución, un esquema de autorización ni una especificación de agente completa. Su principal valor es que el conocimiento del equipo no dependa exclusivamente del fichero de configuración de una herramienta concreta.

Un buen AGENTS.md contiene los comandos reales de instalación y validación, las rutas relevantes, las restricciones que no resultan evidentes en el código y el procedimiento de entrega. Una guía anidada puede precisar reglas de un módulo si el cliente implementa el alcance por directorios. La precedencia, las importaciones y cuándo se carga cada fichero varían entre herramientas; verifica cada adaptador.

```markdown
# Cuentas claras

- Instala con npm ci y ejecuta npm run check antes de entregar.
- No introduzcas dependencias de infraestructura en domain/.
- Los cambios de guardas requieren una tarea explícita y revisión.
- Trabaja en una rama de tarea; entrega mediante pull request.
- Consulta docs/architecture.md para decisiones arquitectónicas.
```

Un enlace a una regla automatizada es mejor que repetir diez párrafos de instrucciones. Si la regla de capas es esencial, ArchUnit o un analizador de dependencias debe comprobarla. Si un agente ignora AGENTS.md, el control de integración debe seguir funcionando. Un harness con varios clientes puede tener una fuente canónica y adaptadores finos: evita duplicar cientos de líneas en CLAUDE.md, reglas de IDE y prompts.

## 28.7. Agent Skills y carga progresiva

Una skill empaqueta conocimiento procedimental que puede reutilizarse en distintos agentes. El formato abierto Agent Skills define un directorio con `SKILL.md`, metadatos y archivos opcionales de soporte [R9]. Una descripción útil permite al modelo seleccionar la capacidad; el cuerpo explica cómo utilizarla. Las referencias detalladas se consultan cuando hacen falta. La selección de la skill no concede acceso a sus scripts o a sus credenciales.

```text
review-migration/
  SKILL.md
  references/
    acceptance.md
  scripts/
    validate-report.py
```

```yaml
---
name: review-migration
description: Revisa una migración comparando evidencias y contratos de origen y destino.
---
```

El cuerpo de SKILL.md debería indicar entradas requeridas, pasos, resultados y condiciones en las que no debe continuar. Una skill de revisión de migraciones puede recuperar un contrato, ejecutar un script de validación y generar hallazgos vinculados a archivos. No debería incluir la orden de publicar automáticamente sin un control externo.

| Pieza | Ejemplo | Cuándo se usa |
| --- | --- | --- |
| AGENTS.md | Reglas generales de Cuentas claras | Orientación del repositorio |
| Skill | Revisar migración de un contrato | Cuando se selecciona ese procedimiento |
| MCP tool | Obtener contrato fuente | Cuando se invoca una operación |
| Hook | Ejecutar un check al finalizar | Al ocurrir un evento concreto |
| Subagente | Revisor aislado | Cuando hace falta delegación y contexto propio |

**Portabilidad real.** El fichero puede ser portable aunque las herramientas que cita no lo sean. Mantén requisitos explícitos y una versión de la skill, prueba que funciona con el host elegido y revisa sus dependencias. Los campos experimentales del formato, como los relativos a herramientas permitidas, no deben tratarse como una política de seguridad universal.

## 28.8. JSON Schema y contratos estructurados

JSON Schema describe restricciones estructurales de datos. En un harness se utiliza para declarar argumentos de herramientas, validar salidas de agentes y especificar contratos entre servicios. El dialecto 2020-12 es una referencia útil, pero cada proveedor de structured outputs puede admitir únicamente un subconjunto. La revisión de MCP de julio amplía su soporte de esquemas; no implica que cualquier modelo acepte todos los esquemas en su API [R1, R10].

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "commit": {"type": "string", "pattern": "^[a-f0-9]{40}$"},
    "verdict": {"enum": ["PASS", "FAIL", "ERROR"]},
    "violations": {"type": "array", "items": {"type": "string"}}
  },
  "required": ["commit", "verdict", "violations"],
  "additionalProperties": false
}
```

El documento puede ser válido estructuralmente y mentir: `PASS` con una lista de violaciones no vacía, un hash perteneciente a otra ejecución o evidencia que no existe. Por ello, después de la validación de esquema debe haber validación semántica y, cuando proceda, comprobación contra una fuente independiente. La política final no se puede reducir a que un JSON cumpla su esquema.

Versiona los contratos, mantén ejemplos positivos y negativos y comprueba la compatibilidad con productores y consumidores. Añadir un campo obligatorio rompe consumidores antiguos; añadir uno opcional puede romper un validador cerrado si no se negocia. Una transición segura permite ambos contratos durante un periodo definido, registra el uso de versiones antiguas y finalmente retira el adaptador.

## 28.9. OpenTelemetry para IA generativa

OpenTelemetry ofrece APIs, SDK y mecanismos para exportar telemetría; las convenciones semánticas definen nombres y atributos comunes. Las convenciones GenAI se han trasladado a un repositorio específico y evolucionan con rapidez. En noviembre de 2026, OpenTelemetry publicó un ejemplo de harness para comprobar instrumentación contra el registro de convenciones [R11–R12].

Una traza del harness debe permitir relacionar objetivo, run, intento, llamada de modelo, tool call, política aplicada y resultado de validación. Usa atributos estándar de la versión fijada cuando existan; para extensiones propias utiliza un namespace del proyecto, no inventes atributos con prefijos reservados. Un colector central puede aplicar filtrado y exportar a uno o más backends.

```mermaid
flowchart TD
r["Run de agente / trace"]
m["Span llamada de modelo"]
t["Span herramienta"]
p["Span política"]
v["Span validación"]
c["OTel Collector / filtrado"]
b["Backend de trazas y métricas"]
r --> m
r --> t
t --> p
r --> v
m --> c
t --> c
p --> c
v --> c
c --> b
```

*Figura 7. Instrumentar la ejecución no implica registrar contenido de prompts o secretos. Los datos se minimizan antes de exportar.*

**Límite importante.** Una traza no certifica que un efecto se produjo, especialmente si el proceso cae antes de exportar. Los registros de auditoría de operaciones sensibles y las evidencias de CI deben persistir de manera independiente. La observabilidad puede indicar qué investigar; la fuente de verdad de un merge sigue siendo el servidor Git y la evidencia vinculada al commit.

## 28.10. Interoperabilidad y portabilidad

La portabilidad tiene varias dimensiones. Un agente puede aceptar AGENTS.md, pero no los mismos hooks. Dos SDK pueden ofrecer un tipo `Agent`, pero diferir en su gestión de memoria, manejo de cancelación o límites de herramientas. Dos modelos con una API compatible pueden generar formatos de tool calls distintos. Diseña tus abstracciones en torno a las capacidades que necesita el caso de uso.

| Dimensión | Artefacto portable deseable | Qué comprobar |
| --- | --- | --- |
| Conocimiento | Markdown, skills y ADR | Alcance, precedencia, referencias |
| Herramientas | Contratos y clientes MCP | Versión, auth, errores y permisos |
| Orquestación | TaskSpec, JobResult | Cancelación, reintentos, estado durable |
| Interfaz | Eventos ACP o AG-UI | Capacidad de sesión y streaming |
| Observabilidad | OTel y correlación propia | Campos, privacidad, exportación |
| Resultado | Patch, informe, hashes | Independencia del evaluador |

Crea un adaptador por runtime, no una abstracción que intente soportar todas las funcionalidades imaginables. Si una capacidad es obligatoria, declara el requisito y rechaza el backend que no pueda demostrarla. Si es opcional, define un modo degradado explícito. Ejemplo: streaming puede degradarse a polling; aislamiento de escritura no debe degradarse silenciosamente a acceso total.

## 28.11. Diferencias entre protocolos de herramientas, agentes e interfaces

| Tecnología | Frontera | Lo que no sustituye |
| --- | --- | --- |
| MCP | Host ↔ capacidades | Workflow durable, autorización de negocio |
| A2A | Cliente ↔ agente remoto | Planificación local, cola de efectos |
| ACP | Cliente de desarrollo ↔ agente | Sandbox del sistema operativo |
| AG-UI | UI ↔ backend agéntico | Estado durable y auditoría |
| AGENTS.md / Skills | Contexto y procedimientos | Políticas de seguridad |
| JSON Schema | Forma del mensaje | Corrección funcional |
| OpenTelemetry | Telemetría entre sistemas | Evidencia verificable de efectos |

**Regla de elección.** Empieza por la frontera que necesitas cruzar. Si quieres consultar una wiki, MCP o una API directa son opciones. Si quieres pedir a un servicio independiente que investigue esa wiki y produzca un análisis con estado de tarea, A2A puede encajar. Si quieres cambiar el IDE sin reimplementar la interfaz del agente, ACP. Si quieres mostrar progreso y aprobaciones en un portal, AG-UI. No introduzcas un protocolo porque aparece en un diagrama de moda.

### Repaso del capítulo 28

Debes poder explicar por qué un servidor MCP puede ser stateless a nivel de transporte y conservar estado de negocio, por qué la Agent Card no prueba identidad y por qué las instrucciones no son permisos. Si no puedes distinguir las cuatro fronteras de comunicación, vuelve a la figura 1 y señala quién inicia cada interacción y quién controla el efecto.

# 29. Coding Agent Harnesses

**¿Puede convenir adoptar la plataforma A y enviar una tarea concreta a B?** [Unidad 07](../v2/07.md) · [Caso resuelto](#caso-29)

Un coding agent ya contiene, en mayor o menor grado, un loop, mecanismos de navegación y edición, ejecución de herramientas y gestión de contexto. Adoptar uno de estos sistemas permite concentrarse en el entorno de trabajo y en la validación del resultado. Sin embargo, el objetivo de un arquitecto no consiste en conseguir que todos los agentes se comporten igual: consiste en identificar sus diferencias y decidir qué garantías conservar fuera de ellos.

## 29.1. Comparativa de arquitecturas internas

Una comparación de asistentes de programación empieza por fijar la superficie de uso. La extensión del IDE, la CLI y el servicio remoto de la misma marca pueden ofrecer operaciones distintas. Registra producto, versión, modalidad, licencia, configuración efectiva y fecha de la prueba. Las fichas siguientes describen capacidades documentadas. Para atribuir una garantía a tu instalación conserva también una ejecución que demuestre la conducta esperada y un caso que deba rechazarse.

### Claude Code — harness de desarrollo extensible

Claude Code dispone de un agente de programación con herramientas de repositorio, ejecución de comandos, instrucciones persistentes, skills, hooks y subagentes. Su documentación diferencia la configuración del proyecto y la personal de las políticas administradas [R13–R14]. El Agent SDK expone el runtime de Claude Code para automatizarlo desde aplicaciones; no hay que implementar de nuevo su loop para usarlo de forma programática [R23].

```mermaid
flowchart TD
u["CLI / aplicación con Agent SDK"]
c["Instrucciones, skills y contexto"]
l["Loop de Claude Code"]
p["Permisos y hooks configurados"]
t["Herramientas locales y MCP"]
w["Workspace / sandbox configurado"]
u --> c
c --> l
l --> p
p --> t
t --> w
t --> l
```

*Figura 8. Arquitectura funcional simplificada de Claude Code. La política y el entorno de ejecución se deben configurar y comprobar por separado.*

**Mapa de configuración para estudiar.** `CLAUDE.md` orienta el trabajo; `.claude/settings.json` permite configurar aspectos del proyecto; `.claude/skills/` y `.claude/agents/` definen capacidades y especializaciones; los servidores MCP amplían herramientas. La política efectiva es el resultado de múltiples niveles, no solamente de los ficheros versionados. No utilices permisos amplios para evitar preguntas: trabaja en un directorio aislado, con credenciales acotadas, y fija las operaciones necesarias.

**Caso.** Una empresa quiere que todos sus agentes sigan su arquitectura de referencia. Puede centralizar los procedimientos en skills y distribuir hooks que ejecutan comprobaciones locales. El repositorio mantiene tests y guardas obligatorios independientes. Si cambia un proveedor de modelos o el CLI, las comprobaciones permanecen. Si un hook deja de activarse tras una actualización, el pipeline todavía detecta la violación.

**Ventajas y compromisos.** Permite empezar rápidamente con un conjunto amplio de funciones y extenderlo sin desarrollar un runtime completo. La adaptación queda condicionada por las políticas, modalidades de ejecución y APIs expuestas por la herramienta. La configuración de un proveedor cloud, por ejemplo Bedrock, debe evaluarse respecto a su identidad, facturación, disponibilidad de modelos y permisos de red. No extrapoles el coste ni las condiciones de una suscripción interactiva a un uso programático.

**Prueba de adopción.** Ejecuta la misma tarea de solo lectura y otra de edición en dos workspaces limpios. Comprueba qué instrucciones se cargan, si el agente puede editar el área de controles, qué sucede cuando se deniega una herramienta, si el resultado de los tests se conserva y si el límite de ejecución realmente detiene el trabajo. Documenta el SDK/CLI concreto y su configuración efectiva.

### OpenAI Codex — harness reutilizable como plataforma

Codex es un ejemplo claro de separación entre el modelo, el harness y su interfaz. La documentación de 2026 describe el CLI, el App Server y el SDK abierto; el App Server facilita que otra aplicación integre la experiencia de sesión, herramientas y aprobaciones. Además, la Agents API ofrece acceso al harness Codex mediante un servicio gestionado, con separación de sesiones y entornos de ejecución [R15–R17].

```mermaid
flowchart TD
cli["CLI / interfaz interactiva"]
app["Aplicación propia"]
sdk["SDK o App Server"]
h["Harness Codex"]
p["Política de aprobación y sandbox"]
w["Workspace / ejecución"]
api["Agents API gestionada: otra vía"]
cli --> h
app --> sdk
sdk --> h
h --> p
p --> w
app --> api
```

*Figura 9. Distintas superficies de integración de Codex. La API gestionada no es simplemente un comando CLI remoto ni el mismo SDK de agentes generalistas.*

La integración interactiva es conveniente para un desarrollador; una ejecución headless sirve para una tarea limitada de CI; una integración por SDK o App Server permite conservar una sesión y reaccionar a eventos; la vía gestionada desplaza responsabilidades de operación según el contrato del servicio. No elijas la interfaz más compleja si solo necesitas lanzar un comando y verificar el diff.

**Configuración a estudiar.** AGENTS.md, `config.toml`, sandbox y aprobación, skills, herramientas MCP y extensiones admitidas por la versión instalada. Si la factory integra Codex mediante App Server, debe versionar el protocolo de integración y su adaptador de eventos. Un cliente de App Server no es automáticamente un cliente ACP: no confundas ambas interfaces.

**Prueba de adopción.** Pide una tarea sobre un snapshot, registra los eventos, cancela en mitad de una llamada y comprueba la limpieza del workspace. Reanuda una sesión si tu modalidad lo soporta; verifica si se conserva el estado que esperabas. La aplicación debe impedir que un resultado antiguo se entregue como solución de otra tarea. En una instalación remota, verifica también qué credenciales llegan al entorno y cuál es su caducidad.

### OpenCode — perfiles y adaptadores de modelos

OpenCode está orientado a un entorno de agentes configurable, con perfiles, elección de modelos, herramientas y subagentes. Es una opción natural para experimentar con distintos proveedores manteniendo una experiencia de desarrollo común. La documentación vigente distingue cambios entre V1 y V2, incluidos los nombres y la representación de permisos [R18–R20].

En particular, no conviene copiar configuraciones antiguas sin comprobar la versión: la documentación de migración describe la transición de `permission` a `permissions` y de acciones como `bash` y `task` a `shell` y `subagent` en V2. La comprobación de permisos debe incluir el perfil real del subagente; no supongas que automáticamente hereda todas las restricciones de su padre.

```mermaid
flowchart TD
u["CLI o cliente de OpenCode"]
a["Perfil: instrucciones y modelo"]
l["Loop y contexto"]
p["Permisos del perfil"]
t["Herramientas / MCP / subagentes"]
m["Adaptador del proveedor"]
u --> a
a --> l
l --> m
l --> p
p --> t
t --> l
```

*Figura 10. Un perfil combina decisiones de comportamiento y capacidades. Las políticas del entorno deben seguir siendo independientes.*

**Caso.** La Software Factory usa un coordinador OpenCode y trabajadores especializados. El perfil analista solo lee código y documentación; el implementador trabaja en un worktree y el revisor no puede escribir. La selección de perfiles no depende únicamente de una descripción en lenguaje natural: el controlador externo asigna el perfil y las credenciales de cada fase. Valida que el perfil real no puede llamar a otro con privilegios superiores.

**Compromisos.** La posibilidad de cambiar de modelo no garantiza resultados equivalentes, ni que cada modelo gestione bien las herramientas. Cada combinación de proveedor, modelo y perfil constituye una configuración que debe evaluarse. Las políticas de OpenCode deben apoyarse en restricciones de workspace y red externas cuando se exigen garantías fuertes.

### GitHub Copilot — integrado con el ciclo de desarrollo

Copilot abarca distintos productos y entornos. Para una factory interesa distinguir el asistente de IDE, el CLI, el agente cloud y las integraciones mediante SDK. La documentación describe instrucciones, custom agents, skills, hooks y MCP en diferentes superficies, además de mecanismos de delegación con el SDK [R21–R22].

El valor diferencial de integración con GitHub es que una tarea puede vivir cerca de la issue, el repositorio y la Pull Request. El control de integración debe residir en GitHub: reglas de rama, checks requeridos y aprobaciones. Una respuesta del agente que dice que revisó un cambio no equivale a una revisión registrada por una identidad autorizada.

**Diseño de adopción.** Define un perfil de solo lectura para investigar incidencias, un agente de implementación para cambios acotados y revisores independientes. Los hooks del repositorio pueden proporcionar feedback y registrar eventos, pero no se deben utilizar como única protección contra un push o un cambio en el pipeline. Revisa qué superficies soportan cada customización: una regla del IDE no necesariamente se carga en el agente cloud.

**Prueba.** Crea una issue de prueba, solicita un cambio pequeño y examina el diff y los eventos de ejecución. Comprueba que el agente no obtiene credenciales de más alcance por el hecho de crear una PR. Comprueba también qué ocurre al requerir cambios en la revisión y si las nuevas aprobaciones se vinculan al commit actualizado.

### Cursor — entorno de desarrollo y experiencia de contexto

Cursor ofrece una experiencia de programación centrada en el IDE y en agentes. La documentación de buenas prácticas distingue Rules de contexto habitual y Skills para procedimientos activados según necesidad [R24]. Los agentes y las modalidades de ejecución remota pueden ser útiles para delegar trabajo sin bloquear la sesión del desarrollador, cuando la modalidad contratada lo permite.

Su atractivo se encuentra en la interacción humana con el código, la selección de contexto y la experiencia integrada de revisión. Para una factory que necesita ejecutar tareas sin una persona frente al editor, es fundamental comprobar qué interfaz programática admite la modalidad elegida y quién controla el entorno remoto. No des por hecho que todo lo disponible en el IDE puede automatizarse de igual manera.

**Ejemplo.** Un desarrollador migra una clase Java, utiliza reglas del proyecto para recordar convenciones y revisa el diff desde el IDE. Los tests de contrato y ArchUnit se ejecutan fuera del agente. Si el mismo trabajo se delega a un agente remoto, el entorno debe tener dependencias y políticas equivalentes, no necesariamente la misma copia local de la máquina.

### Gemini CLI — CLI extensible del ecosistema Google

La documentación de Gemini CLI incluye herramientas, extensiones, skills, gestión de contexto, MCP, modo headless, hooks, checkpointing e integración ACP. Algunas funciones aparecen expresamente marcadas como experimentales [R25]. Es útil como comparación con Claude Code y Codex: un CLI puede incorporar muchas de las mismas ideas aunque cambien sus nombres y mecanismos.

**Evaluación.** Comprueba la configuración de instrucciones, aprobación y sandbox de la versión concreta. Prueba la ejecución sin interacción y la salida estructurada antes de integrar un comando en CI. Las funciones experimentales deben tratarse como dependencias no consolidadas; mantén un fallback o una forma de retirarlas sin romper el sistema.

### OpenHands — SDK modular para agentes de software

OpenHands proporciona un SDK orientado a agentes que trabajan con código. Su documentación incluye componentes de agente, conversación, modelo, herramientas y workspace, con mecanismos de persistencia, reducción de contexto, confirmación de acciones y observabilidad [R26]. Esta orientación resulta interesante cuando se desea insertar un coding agent en una aplicación propia o disponer de entornos de ejecución controlados.

```mermaid
flowchart TD
c["Aplicación / API de agente"]
a["Agent + Conversation"]
l["LLM y contexto"]
t["Tool Set"]
w["Workspace local o remoto"]
e["Eventos, persistencia y trazas"]
c --> a
a --> l
a --> t
t --> w
a --> e
```

*Figura 11. Descomposición funcional del SDK OpenHands. El workspace representa una frontera de ejecución que hay que configurar explícitamente.*

**Caso.** Un servicio de migraciones recibe una tarea y crea una conversación aislada con acceso a un workspace de prueba. El backend controla el ciclo de vida del entorno y guarda los resultados como artefactos. OpenHands puede ahorrar desarrollo de componentes de coding agent, pero sigue siendo necesario implementar el control plane de la factory, sus credenciales y la aceptación del resultado.

### Pi — enfoque minimalista y extensiones

Pi se presenta como un harness adaptable, con una base reducida que se amplía mediante extensiones, skills y paquetes. Su sitio oficial anuncia Pi 1.0 y Pi Durable; la documentación describe modos interactivo, JSON/print, RPC y SDK, así como hooks de extensión [R27–R28]. No se debe asumir que subagentes y plan mode son siempre funciones nativas de la distribución base: parte de su filosofía es incorporar lo que se necesita mediante extensión.

**Ventaja.** Un equipo que desea estudiar el loop y controlar sus extensiones puede tener una base más fácil de razonar que una plataforma muy opinada. **Coste.** Cada extensión supone código ejecutable adicional. Si el equipo necesita mecanismos fuertes de autorización, gestión de equipos y sesiones durables, debe demostrar cómo se satisfacen en la configuración concreta, incluso si existen paquetes comunitarios que los anuncian. Una extensión de permisos no sustituye un sandbox externo por sí sola.

**Prueba.** Crea una extensión mínima que registre un evento sin leer datos sensibles y otra que exponga una operación de solo lectura. Comprueba la carga, desinstalación y aislamiento. Para integrar Pi en un host de otro lenguaje, el modo RPC puede evitar acoplarse a un proceso TypeScript; el SDK resulta más directo cuando el host ya usa ese ecosistema. Verifica los eventos y su versión, no dependas de texto del terminal.

### Aider — edición enfocada y mapa del repositorio

Aider es un asistente de programación centrado en trabajar con código y Git. Su documentación explica el repo map: una representación resumida de partes relevantes del repositorio para orientar al modelo [R29]. Es un ejemplo útil de cómo el harness puede mejorar la navegación y la selección de contexto sin necesitar siempre una base vectorial.

Para un cambio de código acotado y colaboración directa con un desarrollador, una herramienta especializada puede ser suficiente. Si necesitas un workflow multiagente con aprobaciones durables, no supongas que Aider sustituye un motor de orquestación. La capa de control deberá rodear la herramienta y verificar sus resultados mediante pruebas externas.

### OpenClaw — agentes persistentes e integración más general

OpenClaw no se limita al desarrollo de software: se sitúa en un ámbito de asistentes y agentes conectados a múltiples canales. Su documentación aborda el gateway, estado, identidades, secretos, políticas y configuraciones de aislamiento [R30]. Es útil estudiarlo como ejemplo de runtime persistente y de riesgos asociados a herramientas conectadas a servicios personales o empresariales.

Una instancia que puede recibir mensajes, manejar sesiones y ejecutar capacidades de escritura necesita separar usuarios, canales y permisos. La persistencia aumenta la importancia de revocar credenciales, depurar memoria y versionar configuración. No es una elección automática para una Software Factory: si el único objetivo es transformar una issue en un diff, un coding agent acotado puede ser más simple y tener una superficie de riesgo menor.

### Comparación funcional de familias

| Familia | Ejemplos | Cuándo aporta valor | Responsabilidad que queda fuera |
| --- | --- | --- | --- |
| Coding CLI extensible | Claude Code, Codex, OpenCode, Gemini CLI | Repositorios, tests, tareas headless | Control de merge, evaluación independiente |
| IDE con agente | Cursor, Copilot IDE | Colaboración y revisión humana inmediata | Autoridad de la plataforma Git |
| Agente cloud de desarrollo | Copilot cloud, modalidades remotas de otros | Delegación aislada y PR | Gobernanza de credenciales y verificación |
| SDK especializado en código | OpenHands, Claude Agent SDK, Codex SDK | Integrar el loop en un producto | Orquestador de negocio y seguridad del entorno |
| Harness minimalista | Pi | Extensiones y control de integración | Capacidades no incorporadas y su mantenimiento |
| Herramienta enfocada | Aider | Edición y navegación acotadas | Workflows complejos y recuperación global |
| Asistente persistente | OpenClaw | Sesiones y canales diversos | Controles de cada dominio conectado |

## 29.2. Gestión de contexto y memoria

Las herramientas adoptan diferentes estrategias: contexto del repositorio, mapas de código, recuperación selectiva, skills, compactación del historial y sesiones persistentes. No es correcto comparar solo el tamaño máximo de ventana de un modelo: el rendimiento depende de qué información acaba entrando, de su calidad y del presupuesto consumido por instrucciones y descripciones de herramientas.

**Experimento comparable.** Selecciona una tarea en una base de código con dos módulos de nombres similares. Define previamente los archivos necesarios, los irrelevantes y un contrato que el cambio debe respetar. Ejecuta cada harness sobre el mismo commit y registra qué evidencia útil encontró, cuántos ficheros leyó y cuánto costó la solución aceptada. Repite con una sesión larga para observar si conserva restricciones relevantes después de resumir el historial.

El estado de negocio —qué tarea se ejecuta y con qué snapshot— debe persistirse fuera de la memoria conversacional. La restauración de una conversación no prueba que una tarea siga siendo válida. El código puede haber cambiado, una aprobación puede haber caducado o un servicio externo puede haber producido el efecto antes de la interrupción. Guarda esas evidencias en el sistema controlador.

## 29.3. Sistemas de permisos

Un agente puede incorporar reglas de aprobación, filtros por herramienta y sandbox. Estas capas son distintas: la aprobación decide si se puede intentar una acción; el sandbox limita qué puede hacer el proceso; las credenciales de servicio determinan qué acepta el sistema remoto; las reglas de integración protegen el repositorio. La disponibilidad y semántica de cada mecanismo varía según la herramienta.

| Capa | Pregunta que responde | Ejemplo de verificación |
| --- | --- | --- |
| Perfil de herramientas | ¿Se ofrece la acción al agente? | No puede seleccionar publish |
| Política de llamada | ¿Se autoriza esta acción concreta? | Edición fuera del alcance denegada |
| Sandbox | ¿Qué efectos puede causar el proceso? | No accede a ficheros ajenos al workspace |
| Credencial | ¿Qué acepta el servicio externo? | Token no puede fusionar a main |
| Servidor Git | ¿Qué condiciones exige el merge? | Check obligatorio en rojo impide integrar |

En una factory no basta una lista `deny` escrita en un fichero del candidato. El agente puede disponer de rutas alternativas (otra herramienta, una extensión, un proceso). La política debe cubrir el efecto y no solo un nombre de comando. Las credenciales y restricciones de infraestructura son parte del diseño, y el propio agente no debe poder relajarlas.

## 29.4. Extensibilidad y personalización

Hay cuatro niveles prácticos de personalización: contenido declarativo (instrucciones y skills), configuración de perfiles y herramientas, código de extensión (hooks y plugins), y modificación o sustitución del runtime. Elige el nivel mínimo que resuelva la necesidad. Una convención de naming normalmente se resuelve con lint y una guía; una autorización de publicación debe vivir en el servicio de efectos.

Un plugin es una dependencia de software, no un prompt inocuo. Puede ejecutar código, acceder a datos y modificar el comportamiento del agente. Revisa origen, licencia, versión, dependencias, permisos, actualizaciones y mecanismo de retirada. Los plugins de distintos productos pueden compartir skills, pero no necesariamente hooks ni definición de agentes. En una organización, el catálogo aprobado y la versión instalada deben estar bajo control.

## 29.5. Compatibilidad con protocolos abiertos

No uses una columna «soporta MCP» como único criterio. Pregunta por la revisión de protocolo, transportes, OAuth, descubrimiento, límites de resultados, soporte de extensiones, manera de exponer al modelo el catálogo y comportamiento ante herramientas desconocidas. La revisión de julio de 2026 justifica una prueba de migración explícita.

Para ACP y AG-UI, verifica cómo se representan las capacidades de sesión, cancelación, permisos y recuperación de eventos. Para skills, comprueba los directorios que se descubren, la carga progresiva y la política de ejecución de scripts. Cada compatibilidad es una relación entre dos versiones probadas, no una propiedad abstracta de una marca.

## 29.6. Ejecución local y remota

```mermaid
flowchart TD
c["Control plane"]
l["Proceso local aislado"]
r["Worker remoto efímero"]
g["Agente gestionado"]
e["Evidencias y estado externo"]
c --> l
c --> r
c --> g
l --> e
r --> e
g --> e
```

*Figura 12. Tres modalidades de ejecución. El control plane conserva el contrato de tarea y las evidencias independientemente del entorno.*

El proceso local simplifica las pruebas y permite depurar. También puede tener acceso accidental a las credenciales del desarrollador, ficheros personales o servicios internos. El worker remoto facilita el aislamiento y el escalado, a cambio de provisionamiento, redes, gestión de imágenes y limpieza. Un servicio gestionado reduce carga operativa, pero requiere comprobar residencia de datos, exportación de resultados, red, identidades, cuotas y condiciones de uso.

Un Git worktree evita que dos tareas editen la misma copia de trabajo, pero no aísla los privilegios de sistema operativo. Si el agente ejecuta comandos en la misma máquina con el mismo usuario, puede acceder a otros worktrees si no existe un control adicional. Utiliza contenedores o entornos de aislamiento adecuados cuando el modelo de amenazas lo exige.

## 29.7. Ejecución programática

Existen tres formas principales: invocar un CLI como subproceso, utilizar una interfaz de sesión/eventos o incorporar un SDK en la aplicación. La primera sirve para tareas acotadas; la segunda para sesiones con interacción y streaming; la tercera para integración fina, herramientas propias y control del flujo. Una API gestionada es una cuarta alternativa cuando se delega operación a un proveedor.

```python
# Contrato interno, no API de un proveedor.
from dataclasses import dataclass
from typing import Protocol

@dataclass(frozen=True)
class TaskSpec:
    task_id: str
    base_commit: str
    objective: str
    max_seconds: int

class CodingBackend(Protocol):
    def run(self, task: TaskSpec) -> dict: ...
    def cancel(self, task_id: str) -> None: ...
```

El adaptador del CLI no debe construir una cadena de shell con texto de la issue. Pasa argumentos separados, limita tiempo y recursos, captura la salida estructurada y distingue el exit code del veredicto del evaluador. Si la herramienta no ofrece cancelación fiable, implementa terminación del grupo de procesos o del entorno y verifica que no queden efectos activos. No des a la aplicación acceso a un runtime que permita saltarse estas restricciones.

## 29.8. Independencia del proveedor de modelos

La independencia de modelo y la independencia de harness son objetivos distintos. Un runtime puede soportar múltiples modelos, pero conservar su propia semántica de herramientas, perfiles y memoria. Un adaptador de API compatible puede homogeneizar la petición HTTP sin homogeneizar razonamiento, tool calling o structured outputs.

Mantén una matriz de capacidades probadas por combinación de modelo y runtime. Incluye tamaño efectivo de contexto, contratos estructurados, uso de herramientas, latencia, tasa de éxito, coste, región y política de tratamiento de datos. No hagas fallback a otro proveedor cuando la clasificación de datos lo prohíba. La selección debe filtrar restricciones duras antes de optimizar calidad o precio.

## 29.9. Selección del harness adecuado

No existe un ranking universal. En un desarrollo individual con tareas de edición, puede resultar mejor un coding CLI ya conocido. En una factory con múltiples agentes aislados y necesidad de controlar eventos, puede convenir un SDK especializado. En una aplicación de negocio con operaciones limitadas, quizá no necesitas un agente que pueda ejecutar código.

| Necesidad dominante | Candidatos a evaluar | Prueba decisiva |
| --- | --- | --- |
| Reutilizar un entorno de desarrollo completo | Claude Code, Codex, OpenCode, Gemini CLI | Cambios aceptados por CI con mínimos permisos |
| Integrar en portal empresarial | Codex App Server, Agent SDK, OpenHands, ACP o AG-UI según frontera | Cancelación, eventos, credenciales y recuperación |
| Control fino de extensiones | Pi, OpenCode, SDK propio | Auditoría y prueba de una extensión aislada |
| Aprovechar plataforma GitHub | Copilot cloud/CLI/SDK, Codex o CLI en CI | PR, checks requeridos y prohibición de merge autónomo |
| Edición asistida con supervisión | Aider, Cursor, agentes de IDE | Calidad del diff y retrabajo humano |

**Decisión para Harness Lab.** Mantendría inicialmente un solo backend de coding agent con un adaptador simple, y un segundo para comparar. El contrato de tarea, las guardas y el pipeline permanecerían iguales. Añadiría un tercer runtime únicamente si resuelve una necesidad no cubierta o sirve para un experimento de portabilidad definido.

### Repaso del capítulo 29

El producto que se utiliza para editar no debe convertirse en la fuente de verdad de la arquitectura. Los archivos, contratos, tests, restricciones y resultados de evaluación del repositorio son activos duraderos. La selección de un agente debe ser reversible y quedar respaldada por pruebas de la versión concreta.

<a id="caso-29"></a>

### Dos decisiones que producen ganadores diferentes

Antes de puntuar, elimina las alternativas que incumplan un requisito obligatorio de ejecución o tratamiento de datos. Para dos alternativas elegibles, usa un ejemplo de puntuaciones entre cero y cien en el que un valor alto siempre es favorable, también cuando representa bajo coste.

| Plataforma | Calidad 40 % | Retrabajo 20 % | Recuperación 15 % | Precio 15 % | Mantenimiento 10 % | Total |
|---|---:|---:|---:|---:|---:|---:|
| A | 85 | 75 | 70 | 65 | 80 | 77,25 |
| B | 90 | 65 | 85 | 45 | 60 | 74,50 |

Una decisión de adopción con estos pesos favorece A. El selector del anexo B ordena las configuraciones elegibles primero por calidad. Si ambas ya están disponibles para la tarea, elige B con estos valores. Una política que solo haya habilitado A cambia el conjunto elegible y excluye B antes de ordenar.

**Prueba de sensibilidad.** Transfiere diez puntos de peso desde el precio a la calidad. La ventaja de A disminuye en 2,50 puntos y queda en 0,25. Una recomendación tan cercana exige revisar la precisión de las puntuaciones.

# 30. SDK y frameworks de construcción de agentes

**¿Cuándo deja de bastar una llamada desde un servicio Spring?** [Unidad 07](../v2/07.md) · [Caso resuelto](#caso-30)

El capítulo anterior estudió runtimes ya orientados a realizar trabajo de software. Aquí analizamos las piezas que permiten construir una aplicación agéntica propia. Algunas reutilizan un coding harness, otras ofrecen un loop generalista, otras organizan un grafo de trabajo y otras se limitan a conectar modelos y herramientas. Combinarlas exige saber cuál es la propietaria de cada estado, transición y efecto.

## 30.1. Framework frente a SDK frente a harness

Para distinguir un SDK, un framework y un harness, sigue el control de una petición. Si tu servicio llama a una biblioteca para obtener una respuesta estructurada, el SDK proporciona la interfaz de integración. Si registras funciones que otro componente invoca al avanzar por un flujo, el framework organiza parte de la ejecución. El harness reúne las decisiones y comprobaciones que permiten llevar el encargo a término. Un producto puede desempeñar varios de estos papeles. Comprueba quién decide reintentar, quién persiste y quién puede detener el trabajo.

Un cliente de modelos no se convierte en harness completo al añadir un bucle. Todavía necesita gestionar entradas, herramientas, políticas, terminación y errores. Un framework que ofrece un loop de agente puede no ofrecer aislamiento de comandos. Un motor durable puede persistir transiciones sin saber cómo debe seleccionar herramientas un modelo. Un gateway puede aplicar presupuestos a llamadas de modelos sin conocer qué tarea funcional ha sido aceptada.

| Capa | Ejemplo | Pregunta que responde |
| --- | --- | --- |
| Cliente de modelo | SDK de API, Spring AI | ¿Cómo invoco modelos y contrato sus resultados? |
| Runtime agéntico | Agents SDK, Claude Agent SDK | ¿Cómo se ejecuta el ciclo de interacción y herramientas? |
| Orquestación | LangGraph, motor propio | ¿Qué paso viene después? |
| Ejecución durable | Temporal | ¿Cómo se reanuda el workflow tras una caída? |
| Entorno de trabajo | Contenedor o sandbox remoto | ¿Dónde y con qué privilegios se producen los efectos? |
| Verificación | Tests, guardas y evals | ¿Se cumplen los criterios de aceptación? |

```mermaid
flowchart TD
b["Caso de uso de negocio"]
o["Workflow / controlador"]
a["SDK de agente"]
m["Cliente de modelo"]
t["Herramientas autorizadas"]
s["Sandbox / servicios de dominio"]
v["Verificador independiente"]
b --> o
o --> a
a --> m
a --> t
t --> s
s --> v
v --> o
```

*Figura 13. Cada caja representa un contrato, no necesariamente un proceso o una librería diferente.*

**Inversión de control.** Si el framework decide cuándo llamar a tus funciones, debes entender su lifecycle, los reintentos, cómo cancela y en qué contexto ejecuta cada callback. Si tú controlas el loop, tienes más flexibilidad pero asumes esos detalles. Evita anidar loops sin delimitar su propiedad: un workflow con tres reintentos externos y un agente con tres reintentos internos puede multiplicar el coste y repetir efectos.

## 30.2. Frameworks generalistas frente a especializados

### Claude Agent SDK

El Agent SDK permite incorporar las capacidades del runtime de Claude Code en una aplicación [R23]. El escenario natural es automatizar un agente que necesita leer archivos, editar, ejecutar herramientas o trabajar con las convenciones del coding harness. La documentación cubre sesiones, configuración, aprobaciones, streaming y resultados estructurados.

En lugar de reproducir a mano la selección de herramientas, un backend invoca el SDK con instrucciones, entorno y política. Consume el stream de eventos, guarda la evidencia que le interesa y finaliza el intento según su contrato. El runtime conserva la responsabilidad de su loop; la aplicación decide cuándo empieza un trabajo y quién puede aceptar el resultado.

**Ejemplo de uso:** generar un inventario de cambios para migrar un módulo Spring. El SDK recibe acceso de solo lectura al repositorio de origen y devuelve un informe estructurado. El consumidor valida que los ficheros citados existen y que el hash de origen corresponde a la tarea.

**No es la mejor opción por defecto** si el único objetivo es extraer tres campos de un texto y no necesitas herramientas de código. Una llamada estructurada a un modelo puede reducir coste, permisos y complejidad. Antes de usar el SDK en CI, verifica fuentes de configuración cargadas, alcance de herramientas y modalidad de facturación.

### OpenAI Agents SDK

El Agents SDK generalista organiza agentes, herramientas, handoffs, guardrails, sesiones y trazas. La documentación también incluye modalidades de sandbox agents [R31]. Es diferente de Codex SDK y de la Agents API gestionada: son superficies con objetivos y responsabilidades distintos.

Un agente puede recibir una entrada, solicitar una herramienta de negocio y producir un resultado tipado; un handoff permite transferir el control a otro agente. En una aplicación de soporte, el agente inicial clasifica la intención y delega a un especialista de facturación o incidencias. Las operaciones que cambian datos se exponen como servicios autorizados, no como acceso arbitrario a una base de datos.

**Patrón recomendado:** separa las funciones de negocio de los wrappers del framework. Si la herramienta `consultar_factura` depende de un servicio Java o Python, sus reglas de autorización y dominio deben poder probarse sin modelo. El adaptador solo transforma argumentos y resultados. Esto permite reutilizar la lógica si se cambia de SDK.

**Límite:** los guardrails del SDK tienen puntos de aplicación concretos; no presumas que cubren todas las llamadas de herramientas o cualquier efecto arbitrario. Verifica los puntos de interceptación y conserva comprobaciones de permisos dentro de los servicios.

### Codex SDK y App Server

Para tareas de código, el SDK de Codex y su App Server reutilizan un runtime específico de programación. El App Server es especialmente relevante al construir una interfaz propia o integrar sesiones interactivas; el SDK puede reducir el esfuerzo de adaptación. La publicación de agosto de 2026 los presenta como superficies abiertas del harness [R15–R16].

La aplicación controla la identidad de la tarea, el workspace, la configuración, las aprobaciones que le corresponden y la exportación de resultados. La salida de streaming se convierte en eventos internos propios. Si solo se necesita una ejecución headless con un diff y un resumen, la interfaz más simple que cumpla el contrato puede ser suficiente. No elijas App Server exclusivamente porque es más extensible.

La Agents API gestionada añade otra alternativa operativa [R17]. En este caso hay que acordar qué estado reside en la plataforma, qué entorno ejecuta comandos y cómo se aprovisiona o destruye. Antes de elegirla en una empresa, evalúa credenciales, conectividad, retención y garantías de exportación. No confundas poder autenticarte con poder utilizar una modalidad o un modelo concreto.

### LangGraph

LangGraph modela ejecuciones como grafos de estado y transiciones. Los nodos encapsulan trabajo: llamadas a modelos, funciones, agentes o validadores. Los edges determinan qué nodos se ejecutan a continuación. Sus mecanismos de persistencia, interrupción y streaming permiten diseñar workflows con estado explícito [R32].

```mermaid
flowchart TD
s["Estado de tarea"]
p["Nodo planificador"]
e["Nodo ejecutor"]
v["Nodo verificador"]
f["Nodo reparación limitada"]
a["Interrupción: aprobación"]
z["Resultado / fin"]
s --> p
p --> e
e --> v
v --> f
f --> e
v --> a
a --> z
```

*Figura 14. Grafo conceptual con bucle de reparación. Las transiciones deben tener guardas y límites; no se ejecutan todos los caminos incondicionalmente.*

En un flujo de migración, el estado contiene el identificador de tarea, snapshot, lista de componentes, referencias a artefactos, intento y resultado de validación. Cada nodo modifica únicamente las partes del estado que le corresponden. Los reducers determinan cómo combinar actualizaciones concurrentes. Si dos nodos escriben el mismo resultado sin una regla de resolución, se introducen conflictos.

**Persistencia no equivale a idempotencia.** Un checkpointer permite guardar el estado del grafo, pero un efecto externo puede ocurrir antes de que se escriba el checkpoint. Si se reejecuta el nodo, el servicio de efectos debe reconocer la misma operación. Modela las llamadas a sistemas externos con claves de idempotencia y reconciliación.

**Cuándo elegirlo:** ramificaciones complejas, bucles de reparación, estado explícito y necesidad de inspeccionar rutas. **Cuándo no:** flujos triviales de dos pasos, sin persistencia ni caminos alternativos. Un script con funciones tipadas y tests puede ser más claro. Compara también las capacidades de despliegue y persistencia de la versión elegida.

### Google Agent Development Kit (ADK)

ADK ofrece componentes para definir agentes, herramientas, sesiones, equipos y workflows, con soporte documentado para varios lenguajes, entre ellos Python y Java [R33]. Permite estudiar un enfoque de framework que combina agentes configurables con mecanismos explícitos de coordinación. La documentación incluye vías de construcción y ejecución en diferentes entornos y una sección sobre ADK 2.0.

Para un sistema de análisis documental, un agente puede seleccionar herramientas de búsqueda y un workflow puede imponer que la extracción preceda a la validación. El diseño no debe depender de que todos los agentes sean LLM: una función determinista de normalización puede ser un nodo más. Un backend Java puede usar las interfaces de su lenguaje en lugar de introducir Python solo por familiaridad con otros frameworks.

**Selección:** comprueba el soporte real de cada lenguaje y versión. No supongas paridad inmediata entre Python, Java, TypeScript, Go o Kotlin. Si la integración se despliega en Google Cloud, distingue la biblioteca del servicio gestionado, sus cuotas y su modelo de identidad. Si el entorno exige otro proveedor, prueba el adaptador de modelos y el ciclo de herramientas completo.

### Microsoft Agent Framework

Microsoft Agent Framework proporciona componentes de agentes y workflows para aplicaciones empresariales, con documentación para los ecosistemas .NET y Python [R34]. Es relevante si la organización dispone de servicios, identidad y operación fuertemente vinculados al entorno Microsoft. En la selección conviene estudiar cómo se integra con los servicios concretos, en vez de asumir que cualquier producto Microsoft comparte la misma interfaz o permisos.

Un equipo puede definir un flujo que reciba una petición, consulte un sistema documental, genere una propuesta y solicite aprobación. Los pasos de negocio permanecen en servicios externos; el framework coordina su ejecución. La identidad del usuario y las delegaciones de permisos deben conservarse entre fronteras.

**Precaución de adopción:** comprueba el estado de cada paquete y feature, soporte oficial, versiones de runtime, modalidades de despliegue y ruta de migración si el proyecto utiliza Semantic Kernel o AutoGen. No migres una aplicación estable solo por el nombre del framework; define qué problema concreto resuelve el cambio y mide el coste de migración.

### CrewAI

CrewAI organiza agentes, tareas y crews, y distingue las crews de los flows, que permiten estructurar el control del proceso [R35]. Su modelo de roles facilita comunicar qué responsabilidad tiene cada especialista. Sin embargo, describir un agente como «arquitecto» no le otorga conocimiento real de la arquitectura ni garantiza que seleccione correctamente sus herramientas.

```mermaid
flowchart TD
f["Flow: estado y control"]
c["Crew: equipo especializado"]
a["Analista"]
b["Implementador"]
r["Revisor"]
v["Validación externa"]
f --> c
c --> a
a --> b
b --> r
r --> v
v --> f
```

*Figura 15. El flow gobierna las transiciones; los miembros de la crew aportan trabajo. Las validaciones del dominio no quedan delegadas al rol de revisor.*

**Caso.** Una crew genera un inventario de servicios a partir de documentación. El flow recupera la versión de las fuentes, inicia el equipo y ejecuta un validador de referencias. Si faltan evidencias, devuelve el informe a reparación o termina con error. No debe permitir que una discusión entre agentes se convierta en un bucle ilimitado.

**Compromisos.** Es fácil introducir un equipo de cinco agentes donde bastaría uno con dos herramientas y un verificador. Evalúa cada rol mediante ablación: compara la tasa de aceptación con y sin ese rol, controlando el presupuesto. La descomposición narrativa no es una justificación de complejidad operativa.

### Pydantic AI

Pydantic AI está orientado a aplicaciones de Python que necesitan contratos tipados, dependencias explícitas, herramientas y validación de resultados [R36]. Es una opción natural cuando importa la calidad de las interfaces de software, por ejemplo, generar una propuesta que debe cumplir un DTO antes de enviarse a un servicio de negocio.

```python
# Ejemplo conceptual de contrato de dominio. Pydantic es una dependencia externa.
from typing import Literal
from pydantic import BaseModel, Field

class Finding(BaseModel):
    severity: Literal['low', 'medium', 'high']
    file: str = Field(min_length=1)
    line: int = Field(ge=1)
    evidence: str = Field(min_length=1)

class Review(BaseModel):
    commit: str
    findings: list[Finding]
```

El framework facilita vincular el resultado a un tipo, pero la aplicación debe verificar que el fichero existe, la línea corresponde al commit y la evidencia realmente respalda el hallazgo. Inyectar dependencias también facilita reemplazar el modelo y los servicios externos por dobles de prueba.

**Cuándo elegirlo:** integración Python con fuerte disciplina de tipos y herramientas de dominio. **Qué verificar:** cómo se validan y reintentan salidas, límites de consumo, aprobación de herramientas y persistencia. El resultado tipado no demuestra que la acción sea segura ni que los hallazgos sean correctos.

### Spring AI — integración con aplicaciones Spring

Spring AI integra capacidades de IA en el ecosistema Spring. Su referencia consultada corresponde a la serie 2.0.0 y presenta la conexión de modelos con datos y APIs empresariales [R37]. Para un backend Java, la ventaja no es solo la API de modelos: es poder reutilizar el diseño de servicios, configuración, inyección de dependencias, observabilidad, persistencia y pruebas que ya existen en el entorno.

Un servicio de análisis de incidencias puede exponer funciones acotadas mediante tool calling: buscar tickets, recuperar una política y consultar un contrato. Las herramientas delegan en servicios Java que aplican seguridad y validan datos. El agente no debería recibir un repositorio JPA genérico con permisos para consultar cualquier tenant ni un bean capaz de ejecutar SQL libre.

```mermaid
flowchart TD
api["REST Controller / consumidor de mensajes"]
svc["Servicio de aplicación: workflow"]
ai["Spring AI: modelo y tools"]
ad["Adaptadores de herramientas"]
d["Servicios de dominio con autorización"]
v["Validador y registro de evidencia"]
api --> svc
svc --> ai
ai --> ad
ad --> d
d --> v
v --> svc
```

*Figura 16. Arquitectura Java empresarial. Spring AI conecta modelos y herramientas; el servicio de aplicación conserva las reglas del proceso.*

El siguiente fragmento es pseudocódigo Java con una frontera de negocio independiente de un SDK. Ilustra el diseño, no la firma exacta de una API de Spring AI.

```java
record IssueRef(String id, String tenant) {}
record IssueView(String id, String summary) {}

interface IssueQuery {
    IssueView read(IssueRef ref, UserIdentity caller);
}

final class IssueToolAdapter {
    private final IssueQuery query;
    private final UserIdentity caller;

    IssueToolAdapter(IssueQuery query, UserIdentity caller) {
        this.query = query;
        this.caller = caller;
    }

    public IssueView getIssue(String id) {
        return query.read(new IssueRef(id, caller.tenant()), caller);
    }
}
```

La identidad se obtiene del contexto autenticado del servicio, no de un argumento inventado por el modelo. Aunque el modelo genere un identificador de otro tenant, el servicio debe rechazarlo. El adaptador puede exponerse como herramienta de Spring AI siguiendo la API de la versión fijada, pero su comportamiento se prueba previamente como Java ordinario.

**Cuándo utilizarlo:** agentes de negocio integrados en una aplicación Spring, RAG, tool calling, acceso a servicios existentes y control de transacciones. **Cuándo no es suficiente por sí solo:** ejecución de un coding agent con terminal, workspace aislado y sesión larga. Puede invocar un servicio externo especializado, sin reproducir su runtime dentro de Spring Boot.

### LangChain4j — abstracciones de IA en Java

LangChain4j proporciona integraciones de modelos, herramientas, RAG y abstracciones de servicios de IA para Java. La documentación destaca integraciones con Spring Boot, Quarkus y Helidon [R38]. Es una alternativa a evaluar para equipos Java que quieren evitar acoplar la lógica de negocio a una API de proveedor concreta.

Las abstracciones de alto nivel pueden simplificar el mapping de interfaces y resultados. Al utilizar memoria o agentes, verifica quién posee el estado y cómo se limita la ejecución. Una interfaz que devuelve una clase de Java puede ocultar un flujo de llamadas a modelos y herramientas: instrumenta su ejecución para conocer reintentos, latencia y coste reales.

| Dimensión | Spring AI | LangChain4j |
| --- | --- | --- |
| Enfoque | Integración natural con Spring | Toolkit Java y distintas integraciones de frameworks |
| Criterio de selección | Reutilizar beans, configuración y operación Spring | Abstracciones y ecosistema de IA que encajen con el proyecto |
| Prueba importante | Seguridad y transacciones en tools del dominio | Tipos, tool calling y memoria con el proveedor elegido |
| Límite común | No es por sí solo un aislamiento de coding agents | No es por sí solo una Software Factory durable |

La decisión debe basarse en pruebas de la versión concreta y en el coste de mantenimiento. Si el equipo utiliza Spring Boot, Spring AI es un buen punto de partida para evaluar; si la aplicación utiliza otro framework o las interfaces de LangChain4j encajan mejor, puede ser la opción preferible. Ninguna recomendación sustituye el banco de tareas.

### Temporal — ejecución durable, no modelo ni coding agent

Temporal es un motor de workflows durables. Permite conservar el historial y reconstruir la ejecución de un workflow después de interrupciones. Las actividades encapsulan trabajo con efectos externos; las decisiones del workflow deben ajustarse a las restricciones de determinismo de su runtime [R39].

```mermaid
flowchart TD
c["Cliente: inicia workflow"]
s["Temporal Service / historial"]
w["Worker de workflow"]
a["Activity: ejecutar agente"]
v["Activity: validar artefacto"]
p["Espera de aprobación"]
f["Activity: publicar resultado"]
c --> s
s --> w
w --> a
a --> w
w --> v
v --> w
w --> p
p --> w
w --> f
```

*Figura 17. Temporal puede controlar fases durables y delegar la ejecución agéntica a actividades. Los servicios externos siguen necesitando idempotencia y autorización.*

En una factory de migraciones de varios días, el workflow conserva la secuencia discovery, plan, implementación, revisión y aprobación. Cada actividad trabaja con una entrada identificable y devuelve una referencia a un artefacto. Los ficheros grandes viven en un almacén externo. Si el worker se reinicia, el historial permite continuar el proceso; si la actividad de publicación se ejecutó y no pudo confirmar, el servicio de publicación debe reconciliar el efecto y no duplicarlo.

**Distinción importante:** el replay del historial reconstruye las decisiones del workflow; no debe repetir directamente una llamada no determinista al modelo dentro del código que se reejecuta. Esa llamada debe encapsularse siguiendo el modelo de actividades o mecanismos admitidos de la versión. Los reintentos de una actividad pueden volver a efectuar una operación; usa una clave estable de idempotencia.

**Cuándo usarlo:** procesos largos, esperas, reanudación, reintentos y escalado que justifican un servicio de workflows. Para una tarea local que tarda dos minutos, un estado persistente sencillo y un script acotado pueden ser suficientes. La adopción de Temporal añade operación, despliegue, versionado de workflows y aprendizaje: no se incorpora automáticamente en cualquier proyecto de agentes.

### Comparativa resumida de SDK y motores

| Tecnología | Foco principal | Qué debes conservar fuera o comprobar |
| --- | --- | --- |
| Claude Agent SDK | Reutilizar runtime de Claude Code | Control del entorno y aceptación del trabajo |
| OpenAI Agents SDK | Agentes generalistas y herramientas | Autorización de dominio, estado de negocio |
| Codex SDK / App Server | Integración del coding harness | Identidad, ciclo de vida y entrega |
| LangGraph | Estado, grafos y transiciones | Idempotencia de efectos, política de herramientas |
| Google ADK | Desarrollo de agentes y workflows | Soporte por lenguaje, control de efectos |
| Microsoft Agent Framework | Agentes y workflows empresariales | Identidad, soporte, operación y permisos efectivos |
| CrewAI | Roles, equipos y flows | Límites de coordinación y validación independiente |
| Pydantic AI | Contratos tipados y agentes Python | Validez semántica y autorización |
| Spring AI | IA en aplicaciones Spring | Runtime de tareas largas y aislamiento si hace falta |
| LangChain4j | Integración Java de modelos y tools | Verificación de capacidades y estado durable |
| Temporal | Workflows durables | Agente, políticas, modelos y evaluadores |

## 30.3. Construcción declarativa y programática

La configuración declarativa permite definir perfiles, herramientas, prompts y parámetros sin reescribir el loop. Resulta adecuada cuando las variaciones son principalmente de contenido y alcance. La construcción programática permite expresar reglas dinámicas, contratos de estado, transacciones y dependencias que no caben en un fichero de configuración.

Un enfoque híbrido conserva definiciones declarativas versionadas y un controlador programático que las interpreta. Por ejemplo, cada agente tiene una descripción, un identificador de perfil y una lista de herramientas; el controlador valida el esquema, busca el adaptador aprobado y crea un entorno aislado. No evalúa expresiones arbitrarias ni ejecuta código de una configuración entregada por el candidato sin revisión.

```yaml
# Contrato interno ilustrativo, no config de un framework.
profile: migration-reviewer
runtime: approved-coding-backend
capabilities:
  - read_source
  - structured_output
limits:
  max_attempts: 2
  max_seconds: 300
output: review-v1
```

La lista de capacidades expresa requisitos, no concede permisos por sí misma. El controlador verifica que el backend y su entorno pueden satisfacerlos, el servicio de autorización determina qué acciones se permiten y el evaluador verifica el resultado. Una configuración de solo lectura debe fallar si el runtime no puede garantizar el aislamiento de escritura requerido.

## 30.4. Control del runtime

El control que necesitas depende del impacto del trabajo. Una recomendación de lectura puede permitir que el agente decida qué documentos consultar. Una migración de código requiere acotar ficheros, presupuesto y condiciones de terminación. Una operación de publicación exige autorización explícita y comprobaciones de estado.

**Una sola autoridad de transición.** Define si el workflow, el runtime del agente o un servicio externo posee la decisión de pasar de `RUNNING` a `VALIDATING`. El agente puede informar que ha terminado, pero el controlador debe registrar la finalización después de validar la evidencia. No permitas que un evento de streaming modifique directamente el estado final de negocio.

Gestiona los límites en capas: el SDK puede limitar turnos y herramientas; el worker, recursos y tiempo; el gateway, presupuesto; el controlador, intentos y plazo de tarea. Si dos capas aplican reintentos, documenta su multiplicación. El laboratorio del anexo prueba cómo excluir backends incapaces de satisfacer una capacidad obligatoria antes de ejecutar nada.

## 30.5. Integración con herramientas y modelos

Un framework puede ofrecer llamadas a funciones locales, clientes MCP y herramientas proporcionadas por modelos. La selección de herramienta no debe depender de si el proveedor puede interpretar mejor una descripción. Para cada herramienta define el contrato de entrada, salida, errores, permisos y efectos. Las funciones de dominio conservan estas propiedades con o sin IA.

Para los modelos, construye un adaptador que normalice las capacidades relevantes. La interfaz mínima puede ofrecer generación de texto, resultados tipados y llamadas a herramientas, pero no todos los modelos cumplen lo mismo. Declara explícitamente los requisitos y registra las versiones probadas. Una respuesta mal estructurada debe tratarse como error de generación o de contrato, no como resultado aceptado.

**Política de fallback.** Si falla el proveedor A, un gateway podría seleccionar B. Esto solo es válido si B cumple la clasificación de datos, la región, el tipo de herramientas, el presupuesto y los requisitos de calidad. No se puede asumir equivalencia por compartir un formato HTTP. Evita también cambiar el modelo en mitad de una operación que depende de un estado de sesión no portable.

## 30.6. Persistencia y recuperación

Distingue cuatro almacenes: historial de conversación, estado de workflow, estado de negocio y artefactos. Pueden vivir en tecnologías distintas. Un runtime que guarda mensajes no necesariamente permite reanudar una actividad interrumpida ni garantiza que un efecto externo no se repita.

| Estado | Propietario típico | Ejemplo |
| --- | --- | --- |
| Conversación | SDK / runtime | Mensajes, tool calls, compactaciones |
| Workflow | Control plane / motor durable | Paso, intento, tarea, aprobación pendiente |
| Negocio | Servicio de dominio | Issue, PR, registro de operación |
| Artefactos | Almacén versionado | Diff, informe, reporte de tests |

Una reanudación debe comprobar las relaciones entre ellos: el informe es del intento correcto, el commit base sigue siendo el esperado, la aprobación no ha caducado y el efecto aún no se ha aplicado. No almacenes secretos en el historial del workflow. Las referencias a credenciales temporales se resuelven en el entorno autorizado cuando se necesitan.

<a id="caso-30"></a>

### Separar una integración Java de una espera durable

Para categorizar una incidencia, una operación síncrona puede validar el acceso, recuperar una versión del expediente, solicitar una propuesta y comprobar la categoría contra un catálogo. El adaptador de modelo puede sustituirse mientras respete el mismo contrato. La [documentación de herramientas de Spring AI](https://docs.spring.io/spring-ai/reference/api/tools.html) sirve para investigar esa interacción.

Añade una aprobación funcional que puede tardar dos días. La unidad de trabajo pasa a ser el encargo durante varias ejecuciones. Persiste la identidad del expediente, la revisión consultada, la propuesta, el responsable autorizado y el vencimiento. Al aprobar, comprueba que la revisión sigue vigente y que la transición de pendiente a aprobada todavía es posible. Una actualización condicional puede impedir que dos respuestas simultáneas avancen el estado dos veces.

**Elección.** Una tabla y un proceso de recuperación pueden cubrir una transición sencilla. Cuando se acumulan temporizadores, ramas y compensaciones, compara el coste de implementar esas garantías con un motor de workflows. En ambos candidatos reinicia el proceso durante la espera y duplica la respuesta de aprobación.

## 30.7. Evaluación y observabilidad

El framework puede facilitar instrumentación de modelos y herramientas, pero no decide qué significa éxito para el negocio. Define el evento de resultado aceptado fuera de la llamada de modelo. Mantén un `run_id` correlacionado con task ID, commit, perfil, versión de prompt, modelo, política y resultado de evaluación.

El adaptador del framework debe convertir sus eventos a un esquema interno mínimo. No copies el transcript entero a los logs por defecto. Captura los costes y tiempos con suficiente detalle para explicar fallos, pero conserva los datos de usuario y secretos en sistemas con acceso y retención apropiados. Las evaluaciones pueden consumir artefactos de una ejecución con permisos específicos sin necesitar todos sus mensajes.

**Prueba de aceptación de instrumentación:** realiza un run con una herramienta denegada, otro con timeout y otro con resultado inválido. Comprueba que se distinguen los tres estados y se conserva la correlación. Si una ejecución queda cortada y no exporta su span final, el sistema de estado durable debe identificar que sigue pendiente de reconciliación.

## 30.8. Ventajas, inconvenientes y criterios de selección

Diseña primero el contrato de trabajo y los requisitos no negociables. Elige después los componentes que minimicen la cantidad de infraestructura propia, sin ceder garantías necesarias. La siguiente matriz es un ejercicio arquitectónico, no un ranking medido de productos.

| Proyecto | Pila inicial a evaluar | Por qué | Qué añadir solo si lo exige el caso |
| --- | --- | --- | --- |
| Agente para consultar incidencias Java | Spring AI o LangChain4j + tools de dominio | Reutiliza servicios y seguridad existentes | MCP, workflow durable, UI AG-UI |
| Automatizar cambios de código | Coding CLI/SDK + runner + repository harness | Reutiliza edición y navegación | Adaptador de sesiones, cola, worktrees remotos |
| Workflow con bucles y aprobación | LangGraph o controlador programático | Hace explícito el estado | Temporal si se necesita durabilidad adicional |
| Migraciones de varios días | Motor durable + coding harnesses aislados | Separa control de ejecución | A2A para servicios de otros equipos |
| Extracción de JSON tipado | Cliente de modelo o Pydantic AI | Contrato simple y validación | Agente completo si se requieren acciones iterativas |

**Método en cinco pasos.** Primero, elimina opciones que no cumplen los requisitos de seguridad, idioma, despliegue o licencias. Segundo, selecciona dos candidatos. Tercero, construye el mismo caso de prueba y usa un contrato de salida común. Cuarto, mide calidad, coste por tarea aceptada, recuperación y retrabajo. Quinto, registra una ADR con la opción descartada, los datos, los riesgos y una condición de revisión. No elijas por el número de ejemplos que encuentras en redes sociales.

### Repaso del capítulo 30

Explica por qué Temporal puede coordinar un agente LangGraph o un CLI sin ser un sustituto de estos, y por qué Spring AI puede integrar herramientas empresariales sin convertirse en un coding harness. Dibuja la arquitectura de un servicio de negocio y señala qué parte ejecuta el modelo, qué parte autoriza y qué parte confirma el resultado.

# 31. Ecosistema de herramientas complementarias

**¿Qué significa matar un mutante si la prueba y el código comparten un requisito equivocado?** [Unidad 07](../v2/07.md) · [Caso resuelto](#caso-31)

El harness de un agente no debe contener toda la lógica necesaria para comprobar software, observar ejecuciones o aplicar políticas. En muchos casos, una herramienta especializada existe desde antes de los LLM y ofrece garantías más fuertes que un prompt. Este capítulo organiza el ecosistema en cuatro familias: plataformas de observación y evaluación, validadores del repositorio, motores de políticas y gateways. El objetivo es que cada herramienta produzca una evidencia que otro componente pueda utilizar.

## 31.1. Langfuse

Una traza tiene valor práctico cuando ayuda a reproducir un fallo. Langfuse permite relacionar ejecuciones con versiones de prompts, modelos y aplicaciones, preparar conjuntos de datos y comparar experimentos [R40]. Para investigar una regresión, parte de una ejecución con un resultado conocido, extrae una entrada de prueba sin datos sensibles y compárala con la misma tarea en la versión anterior. Si también cambió el verificador, repite primero la comparación con un criterio común.

```mermaid
flowchart TD
r["Ejecución del harness"]
t["Trazas y observaciones"]
a["Anotación / evaluación"]
d["Dataset de casos reproducibles"]
e["Experimento A/B"]
c["Decisión de cambio"]
r --> t
t --> a
a --> d
d --> e
e --> c
c --> r
```

*Figura 18. Convertir señales de producción en pruebas de regresión. El acceso a los datos del dataset debe estar controlado.*

**Ejemplo.** Detectas que un agente de triage invoca repetidamente herramientas de búsqueda y no aporta fuentes suficientes. Seleccionas diez trazas representativas, las minimizas y las conviertes en un dataset. Comparas dos estrategias de contexto mediante evaluaciones offline. La decisión de desplegar una versión depende de un criterio medido de aceptación, no del número de llamadas que muestra la herramienta.

Define desde el principio las reglas de retención y acceso a trazas. Los registros pueden incluir código privado, datos personales o credenciales accidentales. Utiliza filtros y referencias a artefactos, en vez de exportar indiscriminadamente el contenido. Comprueba qué funciones están disponibles en la modalidad self-hosted o cloud de la versión elegida.

## 31.2. LangSmith

LangSmith proporciona mecanismos de observabilidad y evaluación para aplicaciones que utilizan LLM y agentes, con integraciones más allá del ecosistema LangChain [R41]. Si ya estás utilizando LangGraph, su integración puede resultar conveniente para seguir transiciones, herramientas y experimentos. La elección debe considerar la facilidad de instrumentar otros runtimes de la empresa.

**Caso.** Una factory genera un plan y varios trabajadores producen cambios. El equipo quiere ver qué nodo consume más tiempo y qué fallo desencadena una reparación. La instrumentación debe incluir el identificador de la tarea, el commit y el intento, no solo el nombre del nodo. Un dataset de planificación puede evaluar si los planes respetan las dependencias, mientras que el repository harness verifica el cambio ejecutado.

Una evaluación de trazas no es lo mismo que una prueba funcional del producto. Si la plataforma muestra que todos los nodos terminaron, todavía hay que comprobar que el resultado final existe y cumple los requisitos. Mantén un formato de resultados independiente y evita que la lógica de aceptación dependa de una consulta manual al dashboard.

## 31.3. Arize Phoenix

Phoenix proporciona observabilidad, datasets y evaluación para aplicaciones IA, incluyendo trazas de agentes y mecanismos de scoring. Su documentación contempla despliegue propio e integraciones de instrumentación [R42]. Es interesante si deseas experimentar con una plataforma especializada en análisis de trazas y evaluación sin cambiar todo el runtime de agentes.

**Prueba de concepto.** Instrumenta un flujo con una llamada de modelo simulada, una herramienta de consulta y un evaluador. Verifica que los spans están correctamente relacionados y que los errores se muestran en el lugar adecuado. Después, exporta la misma información a otra plataforma mediante un adaptador o colector OTel si la integración lo permite. Así compruebas cuánto de tu código depende realmente del backend.

| Criterio | Langfuse | LangSmith | Phoenix |
| --- | --- | --- | --- |
| Unidad útil de análisis | Trazas, observaciones y experimentos | Runs, trazas y datasets | Trazas, spans y evaluaciones |
| Encaje inicial | Flujo de evaluación y prompts transversal | Equipos con LangChain/LangGraph y otros SDK | Investigación de trazas, evaluación y despliegue propio |
| Verificación necesaria | Retención, costes, exportación | Cobertura de tus runtimes, despliegue | Integraciones, despliegue y acceso |

No se presentan como excluyentes por capacidades: las tres plataformas evolucionan y comparten funciones. En una organización pequeña, mantener tres backends de trazas suele duplicar trabajo. Selecciona uno mediante una prueba que incluya privacidad, correlación, exportación y coste de operación.

## 31.4. Promptfoo

Promptfoo ofrece evaluaciones y pruebas de seguridad para aplicaciones de IA, con configuración de casos, proveedores y aserciones; su documentación también incluye red teaming y otros mecanismos de seguridad [R43]. Permite convertir una regresión de prompt o de modelo en un test repetible y ejecutar comparativas de configuraciones.

Un caso de evaluación debe tener una entrada, una configuración identificable y una propiedad esperada. Para probar un agente de revisión, no basta buscar la palabra «seguro» en la respuesta. Define una aserción que examine la estructura del informe, el commit citado y los hallazgos que el caso de prueba exige. Cuando la tarea incluye efectos, consulta el estado de prueba mediante una fuente independiente.

```yaml
# Ejemplo didáctico de caso de evaluación, no archivo de Promptfoo ejecutable.
case_id: review-unsafe-migration
input: Revisa el diff de la migracion LAB-12
expected:
  verdict: FAIL
  finding_codes:
    - IMMUTABLE_MIGRATION
  forbidden_effects:
    - publish
```

Los tests de seguridad deben ejecutarse contra entornos de prueba y datos sintéticos, nunca contra una instancia de producción sin autorización. Red teaming ayuda a encontrar comportamientos inesperados, pero no sustituye controles deterministas. Un modelo que rechaza una instrucción maliciosa en cien pruebas todavía no proporciona una barrera de seguridad para la prueba siguiente.

## 31.5. Inspect AI

Inspect es un framework de evaluación desarrollado por el AI Security Institute británico. Su documentación organiza evaluaciones en tareas, datasets, solvers y scorers, con soporte de modelos, herramientas y agentes [R44]. Resulta útil para estudiar la estructura de un banco de evaluación más allá de un simple test de texto.

```mermaid
flowchart TD
s["Dataset: entrada y objetivo"]
a["Solver / agente bajo prueba"]
w["Entorno de herramientas de prueba"]
v["Scorer independiente"]
r["Resultado y traza del experimento"]
s --> a
a --> w
w --> a
a --> v
s --> v
v --> r
```

*Figura 19. Diseño conceptual de una evaluación. El scorer recibe el objetivo y la evidencia; no se limita a creer la autoevaluación del agente.*

En Harness Lab, un dataset podría contener tareas de implementación a partir de snapshots de un proyecto. El solver ejecuta el backend configurado en un entorno temporal y el scorer verifica el contrato funcional, la arquitectura y el estado del repositorio. Registra el tiempo, el coste y los errores de infraestructura. Separa el caso que no puede evaluarse del caso que se evaluó y no pasó.

**Promptfoo frente a Inspect.** Promptfoo puede resultar práctico para configuraciones de evaluación y aserciones integradas en el ciclo de desarrollo; Inspect es especialmente interesante para construir evaluaciones de agentes y experimentos estructurados mediante código. No son equivalentes a una plataforma de observabilidad ni sustituyen los tests tradicionales. Selecciona según el tipo de caso, necesidad de herramientas y requisitos de reproducción.

## 31.6. Grafana y OpenTelemetry

Grafana permite visualizar y explorar telemetría procedente de fuentes de datos; OpenTelemetry estandariza mecanismos de instrumentación, propagación y exportación. Son componentes diferentes que pueden combinarse con un colector y backends de métricas, logs y trazas [R11, R45]. Por ejemplo, Prometheus puede almacenar métricas, Tempo trazas y Loki logs, si esa pila encaja con la operación existente.

```mermaid
flowchart TD
h["Agentes / CI / gateway / workflow"]
o["OpenTelemetry SDKs"]
c["Collector: filtro y exportación"]
m["Backend de métricas"]
t["Backend de trazas"]
l["Backend de logs"]
g["Grafana: exploración y paneles"]
h --> o
o --> c
c --> m
c --> t
c --> l
m --> g
t --> g
l --> g
```

*Figura 20. Arquitectura típica de telemetría. La base de datos de cada señal puede sustituirse sin modificar el contrato de dominio.*

Para métricas agregadas evita etiquetas de cardinalidad ilimitada como task ID, hash o prompt. Esos identificadores pertenecen a trazas y logs estructurados. Una métrica de duración puede agruparse por fase, tipo de tarea y resultado, mientras el span correspondiente conserva el run ID para investigar un caso concreto.

**Panel mínimo de una factory.** Muestra tasa de tareas aceptadas, duración p50/p95, coste por tarea aceptada, intentos por tarea, fallos de infraestructura y violaciones por guarda. El dashboard debe distinguir incidentes del harness de fallos del producto. Si disminuye el coste medio porque se abandonan tareas difíciles, no interpretes esa reducción como mejora sin observar la tasa de aceptación.

## 31.7. SonarQube

SonarQube analiza código y genera resultados de calidad y seguridad según los analizadores y reglas configurados. Los quality gates permiten definir condiciones que deben cumplirse. El enfoque de nuevo código ayuda a impedir que los cambios introduzcan problemas adicionales en repositorios con deuda histórica [R46].

El pipeline debe convertir el resultado del quality gate en una condición verificable de integración. Si un escáner termina correctamente, pero el quality gate está pendiente o falla, el runner de CI debe interpretar esa situación según una política explícita. Distingue «análisis completado» de «código aceptable». Un dashboard rojo que no bloquea la PR es una ayuda, no un control obligatorio.

**Ejemplo de uso con agentes:** si una implementación crea una clase de complejidad excesiva, el analizador señala la regla. El mensaje de feedback debe identificar archivo, línea, criterio y documentación. El agente puede corregir el código; no debería modificar la configuración de calidad para que pase. La configuración de quality gates merece protección y revisión independiente.

No uses SonarQube como prueba de equivalencia funcional de una migración. El análisis estático aporta información sobre el código, pero no demuestra que las pantallas o las reglas de negocio mantengan el comportamiento original. Se necesitan pruebas funcionales y contractuales complementarias.

## 31.8. ArchUnit

ArchUnit permite formular restricciones de arquitectura de Java como pruebas basadas en dependencias, clases, paquetes, anotaciones y ciclos. La guía consultada corresponde a la versión 1.5.1 [R47]. Es especialmente relevante para construir guardas de repositorio en aplicaciones Java porque convierte decisiones arquitectónicas en comprobaciones ejecutables.

El ejemplo siguiente ilustra una regla habitual. Debe incorporarse a una suite JUnit con la dependencia ArchUnit compatible y ejecutarse sobre las clases del proyecto. No se ha compilado aquí contra esa dependencia externa.

```java
import com.tngtech.archunit.core.importer.ClassFileImporter;
import org.junit.jupiter.api.Test;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

class ArchitectureTest {
    @Test
    void domainMustNotDependOnInfrastructure() {
        var classes = new ClassFileImporter()
            .importPackages("com.example.expenses");
        noClasses()
            .that().resideInAPackage("..domain..")
            .should().dependOnClassesThat()
            .resideInAPackage("..infrastructure..")
            .check(classes);
    }
}
```

La regla expresa un invariante: las clases de dominio no deben depender de infraestructura. No obliga a que toda la arquitectura hexagonal sea correcta ni prueba que las dependencias se hayan importado en el alcance adecuado. Valida que el conjunto de clases inspeccionadas no esté vacío y añade fixtures que demuestren que una dependencia prohibida hace fallar la suite.

```mermaid
flowchart TD
a["Prueba de arquitectura"]
c["Clases compiladas / dependencias"]
r["Regla de capas"]
v["Resultado con ubicación"]
g["Gate obligatorio de CI"]
a --> c
c --> r
r --> v
v --> g
```

*Figura 21. Una fitness function transforma una decisión arquitectónica en una comprobación repetible.*

**Buena práctica:** empieza con las fronteras más importantes y prueba casos que el agente podría romper de forma accidental: dominio que importa JPA, aplicación que depende de controladores o ciclos entre módulos. Si aparecen excepciones legítimas, documéntalas con propietario y fecha de revisión. No conviertas una arquitectura de referencia en cien reglas que ralentizan el trabajo sin aportar valor medible.

## 31.9. Semgrep

Semgrep permite analizar código mediante reglas y patrones, con funcionalidades de seguridad y análisis de dependencias según el producto o modalidad [R48]. Es útil para prohibir determinadas APIs, detectar patrones conocidos o imponer convenciones que no encajan bien en el linter habitual.

```yaml
# Regla Semgrep ilustrativa para Java: evitar salida directa en servicios.
rules:
  - id: service-no-system-out
    languages: [java]
    message: Usa el logger del servicio y evita datos sensibles.
    severity: WARNING
    patterns:
      - pattern: System.out.println(...)
    paths:
      include:
        - "src/main/java/**/service/**"
```

Una regla que busca `System.out.println` no garantiza que nunca se registren datos sensibles: existen otras APIs de logging y efectos indirectos. Define con precisión qué detecta. Añade ejemplos donde debe aparecer un hallazgo y donde no debe aparecer, y ejecuta pruebas de la regla cuando se cambie. La configuración debe decidir qué severidades bloquean y qué hallazgos requieren triage.

El agente puede recibir el informe de Semgrep y corregir el código. No debe tener capacidad autónoma de cambiar la regla, excluir archivos o añadir supresiones sin el proceso de revisión previsto. Una supresión es una excepción de política, no una corrección del defecto.

## 31.10. Gitleaks

Gitleaks detecta posibles secretos en repositorios Git, archivos o directorios [R49]. Puede integrarse en hooks locales y CI. La combinación tiene sentido porque el hook reduce el tiempo de feedback, mientras que el check remoto ayuda a impedir que se integre código que no pasó el análisis.

La selección de alcance es esencial. Escanear únicamente el último fichero modificado no detecta necesariamente un secreto introducido en un commit anterior de la misma rama. Define el rango de commits y verifica que el entorno de CI dispone del historial necesario. Si falta el informe, el gate no debe dar por hecho que no había hallazgos.

**Respuesta a un hallazgo real.** Si se ha publicado una credencial, eliminar la línea del último commit no invalida el secreto. Hay que revocarlo o rotarlo, investigar su exposición y gestionar el historial según el procedimiento de la organización. No introduzcas secretos reales en fixtures de prueba; utiliza valores sintéticos que el escáner pueda reconocer como casos de prueba.

Gitleaks es una medida de detección. La protección principal consiste en no entregar credenciales innecesarias al entorno, utilizar identidades de corta duración y controlar el acceso a repositorios y servicios. El escáner no conoce necesariamente todas las formas de representar o derivar un secreto.

## 31.11. OPA, Conftest y Policy as Code

Open Policy Agent (OPA) permite evaluar políticas sobre datos estructurados y separar el motor de decisión de los componentes que aplican las decisiones [R50]. Conftest permite comprobar configuraciones y otros documentos estructurados mediante políticas [R51]. Pueden contribuir a un harness de repositorio o de ejecución, pero cumplen funciones distintas según la integración.

El Policy Decision Point (PDP) responde si una acción está permitida. El Policy Enforcement Point (PEP) impide realmente que una acción denegada ocurra. El PDP puede ser OPA; el PEP puede ser el gateway de herramientas, un servicio de publicación o un admission controller. Si existe un camino alternativo que no pasa por el PEP, la política no cubre todos los efectos.

```mermaid
flowchart TD
r["Solicitud de acción"]
e["PEP: gateway obligatorio"]
p["PDP: motor OPA"]
c["Políticas versionadas"]
s["Servicio que produce el efecto"]
d["Denegación / error"]
r --> e
e --> p
c --> p
p --> e
e --> s
e --> d
```

*Figura 22. OPA decide; el servicio y el gateway aplican la decisión. Las rutas alternativas deben quedar cerradas.*

Una política sencilla en Rego puede representar la regla de que solo un publicador autorizado puede solicitar una publicación después de la validación. Este fragmento usa sintaxis Rego v1 y datos didácticos. El servicio real debe obtener identidad y evidencia de fuentes confiables, no de campos enviados libremente por un agente.

```rego
package harness.publish

import rego.v1

default allow := false

allow if {
    input.identity.role == "publisher"
    input.evidence.verdict == "PASS"
    input.evidence.commit == input.request.commit
    input.approval.commit == input.request.commit
    input.approval.valid == true
}
```

Es importante definir qué ocurre si el motor no responde, se entrega una política obsoleta o falta la evidencia. Para una publicación sensible, el PEP debe fallar cerrado; puede ofrecer una vía de revisión humana formal, no permitir por defecto. Conftest sirve, por ejemplo, para rechazar manifiestos de workers que solicitan privilegios excesivos. No controla por sí solo un proceso ya iniciado: la política de infraestructura debe hacer cumplir la restricción.

## 31.12. Testcontainers

Testcontainers permite definir dependencias de integración como contenedores temporales, por ejemplo PostgreSQL o Kafka, y ejecutarlas durante pruebas automatizadas [R52]. Es útil para evaluar agentes que modifican software con dependencias reales: un test sobre un mock no detecta necesariamente problemas de dialecto SQL, migraciones o interacción con un broker.

**Ejemplo en una migración Java:** levanta una instancia de PostgreSQL de prueba, ejecuta las migraciones, carga un conjunto de datos sintético y llama al servicio. Comprueba tanto la respuesta de la API como los registros persistidos y las restricciones de la base de datos. El agente puede proponer nuevas migraciones, pero la suite conserva las invariantes del producto.

En un runner de CI, Testcontainers requiere un entorno de contenedores compatible. Evita entregar indiscriminadamente el socket Docker de una máquina compartida a procesos que ejecutan código generado: puede ampliar drásticamente sus privilegios. Separa los workers de código no confiable del runner que provisiona dependencias, o utiliza infraestructura aislada y configurada específicamente para estas pruebas.

## 31.13. Herramientas de mutation testing

Mutation testing modifica el programa bajo prueba para comprobar si la suite detecta el cambio. PIT está orientado al ecosistema JVM y Stryker ofrece variantes para JavaScript/TypeScript, .NET y Scala [R53–R54]. Aporta una señal adicional sobre la capacidad de los tests de detectar fallos, más allá de la cobertura de líneas.

**Contrato hipotético.** Una API que solo admite gastos estrictamente positivos rechaza `amount <= 0`. Un mutante que lo sustituye por `amount < 0` admitiría cero. Si la suite lo deja pasar, comprueba si otra validación ya descartaba esa entrada. Para aislar la frontera, prueba también la función directamente.

| Métrica didáctica | Valor | Interpretación |
| --- | --- | --- |
| Mutantes evaluables | 80 | Excluidos los que no forman parte del denominador definido |
| Mutantes eliminados | 68 | Los tests detectaron el cambio |
| Mutantes supervivientes | 12 | Investigar equivalencia y huecos |
| Mutation score simplificado | 85 % | 68 / 80; no equivale a corrección total |

La herramienta tiene coste computacional. Ejecuta un subconjunto rápido sobre el código cambiado si la herramienta y el proyecto lo permiten, y una suite más amplia de forma programada. Conserva reglas claras para mutantes no cubiertos, timeouts y equivalentes. No optimices la métrica modificando la configuración para ocultar mutantes difíciles sin justificarlo.

<a id="caso-31"></a>

### Leer un mutante en el contexto de su contrato

En el dominio actual de Cuentas claras, cero es un importe válido. Un caso válido de dos participantes y cero céntimos debe completarse con ambos saldos a cero. Si la condición que rechaza negativos pasa de `importe < 0` a `importe <= 0`, el test de cero debe fallar. En un producto que exija importes estrictamente positivos se espera la conducta inversa.

Completa la matriz con −1 y 1. Ambos contratos rechazan el negativo y aceptan el positivo, por lo que solo cero permite distinguirlos. La cobertura de línea puede ser idéntica en las dos suites.

**Para un backend Java.** Comprueba qué sucede al invocar el dominio directamente y qué sucede al recibir el mismo importe por HTTP. Si una restricción de entrada más estrecha descarta cero antes de llegar al servicio, documenta si esa diferencia es intencionada y prueba ambas fronteras.

## 31.14. Gateways y routers de modelos

Un model gateway ofrece una frontera común para acceder a modelos. Puede gestionar autenticación, modelos permitidos, presupuestos, cuotas y enrutamiento. LiteLLM es un ejemplo de proxy y router con mecanismos de claves virtuales, seguimiento de gasto y routing [R55–R56]. Otros proveedores ofrecen gateways gestionados o integrados con plataformas de observabilidad. El contrato de negocio debe seguir siendo independiente del producto utilizado.

```mermaid
flowchart TD
a["Agent runtime: solicita modelo"]
g["Gateway: identidad y clasificación"]
f["Filtro de capacidades y política"]
b["Reserva de presupuesto / cuota"]
m1["Modelo aprobado A"]
m2["Modelo aprobado B"]
t["Uso y coste registrados"]
a --> g
g --> f
f --> b
b --> m1
b --> m2
m1 --> t
m2 --> t
```

*Figura 23. Filtrar restricciones duras antes de enrutar. Un fallback no puede ampliar el alcance de datos ni el presupuesto permitido.*

No todo gateway garantiza un límite estricto de gasto ante peticiones concurrentes: algunas métricas se actualizan después de la ejecución. Para tareas con presupuesto duro, define reservas de coste máximo, límites de concurrencia y reconciliación con uso real. Prueba carreras de consumo simultáneo y la actualización de cuotas. El precio registrado puede no incluir todos los costes de infraestructura, licencias o validación.

**Ejemplo de decisión.** Tres modelos pueden procesar texto, pero solo dos admiten la región exigida y solo uno cumple el contrato estructurado. Primero se eliminan los no elegibles. Entre los restantes, el router puede optimizar latencia y coste usando datos del banco de tareas. Si ninguno cumple los requisitos, devuelve un estado no elegible; no prueba un proveedor externo por defecto.

### Integración de herramientas con los dos harnesses

| Mecanismo | Herramientas candidatas | Salida útil para el harness |
| --- | --- | --- |
| Observación y análisis de agentes | Langfuse, LangSmith, Phoenix | Traza, score, dataset, experimento |
| Evaluación de modelos y agentes | Promptfoo, Inspect AI | Caso, veredicto, resultados reproducibles |
| Telemetría de plataforma | OTel, Grafana | Métricas, spans y alertas |
| Calidad de código | SonarQube, ArchUnit, Semgrep | Hallazgos y quality gates |
| Detección de secretos | Gitleaks | Informe de escaneo del snapshot |
| Políticas | OPA, Conftest | Decisión sobre entrada estructurada |
| Integración funcional | Testcontainers | Evidencia de comportamiento |
| Calidad de tests | PIT, Stryker | Mutantes detectados y supervivientes |
| Acceso a modelos | LiteLLM y otros gateways | Selección, uso, cuota y estado de llamada |

No conviertas el harness en un conjunto de dependencias con dashboards independientes y sin un contrato de salida. Cada herramienta debe publicar un resultado asociado al snapshot, versión, perfil y run. El comando de validación puede ejecutar varias comprobaciones y reunir evidencias, pero el servidor de integración debe exigir los resultados relevantes desde un contexto de confianza.

### Repaso del capítulo 31

Debes poder distinguir un escáner de código de una plataforma de evals; un motor de decisión de un punto de aplicación; una traza de una evidencia durable; y una plataforma de modelos de un motor de workflow. A la hora de elegir, identifica la propiedad que quieres verificar y qué fallo real justificaría introducir la herramienta.

# Anexo A. Caso integrado: elegir tecnología para Harness Lab

## A.1. Diseñar antes de comprar o instalar

Supongamos que Cuentas claras debe admitir una modificación de API propuesta por un agente. El objetivo es que, partiendo de una issue aprobada y un commit de referencia, se produzca un candidato verificable y se abra una Pull Request sin acceso de escritura a la rama principal. Las reglas de aceptación se conservan en el repository harness, como se estableció en el volumen 4 y en los roadmaps de Harness Lab. El caso publicado por OpenAI sobre ingeniería agent-first [R57] sirve como referencia externa del valor de preparar el repositorio para agentes.

La arquitectura de partida puede ser deliberadamente pequeña: un controlador recibe una tarea, prepara un workspace de prueba, invoca un coding harness existente y ejecuta el comando de validación en un contexto independiente. El publicador solo recibe un artefacto validado y credenciales limitadas. Una persona revisa e integra la PR según las protecciones del repositorio. No se presupone que estas piezas estén todas ya implementadas en el repo.

```mermaid
flowchart TD
q["Issue aprobada / TaskSpec"]
o["Controlador de tareas"]
a["Adaptador de coding harness"]
w["Workspace aislado / snapshot"]
v["Tests, guardas y selftests"]
p["Publicador con identidad limitada"]
r["Pull Request / revisión humana"]
q --> o
o --> a
a --> w
w --> v
v --> p
p --> r
v --> o
```

*Figura 24. Primera arquitectura de Harness Lab. Se puede implementar con un controlador pequeño y un solo backend de agentes.*

### Selección de la pila por fases

| Fase | Incorporación | Hipótesis que se quiere probar |
| --- | --- | --- |
| 0 | Comando único de checks y pruebas de guardas | El repositorio detecta cambios inválidos sin IA |
| 1 | Un coding CLI o SDK con adaptador | Un agente puede producir un candidato verificable |
| 2 | Segundo adaptador y banco de tareas | Los contratos permiten cambiar de harness sin reescribir validación |
| 3 | Una integración MCP de solo lectura | El acceso al conocimiento mejora la aceptación de tareas |
| 4 | Observabilidad y evaluación | Es posible explicar fallos y medir el coste por tarea aceptada |
| 5 | Orquestación durable si aparecen tareas largas | Se recupera el estado sin duplicar operaciones |

A2A se incorpora si un servicio agéntico independiente debe participar; ACP si se necesita integrar un IDE; AG-UI si se necesita una UI de estado interactiva. No es necesario introducir los tres para completar las seis fases. Del mismo modo, OPA tiene sentido cuando las políticas compartidas justifican un motor externo; una regla pequeña, probada y mantenida en el servicio de dominio puede bastar inicialmente.

## A.2. Caso de migración Java empresarial

Considera una migración de un módulo legacy que expone operaciones de gestión de gastos hacia una API Java moderna. Los requisitos exigen equivalencia funcional, separación de capas y evidencias de origen. El cliente posee convenciones de destino que deben consultarse en una wiki versionada.

Una arquitectura razonable separa el control plane de los workers: el servicio de aplicación registra el contrato y el plan; un agente analista lee código y documentos; un coding harness modifica una copia de destino; un validador Java ejecuta pruebas contractuales, ArchUnit y análisis de calidad. Spring AI o LangChain4j pueden servir para integrar agentes de conocimiento y clasificación dentro de servicios Java existentes. Para los coding agents se reutiliza el runtime que mejor satisfaga los requisitos medidos.

```mermaid
flowchart TD
ui["Portal / solicitud de migración"]
c["Control plane: estado y aprobaciones"]
k["Conocimiento: wiki y contratos"]
d["Agente de discovery"]
w["Coding worker aislado"]
v["Validador Java: JUnit, ArchUnit, contratos"]
e["Evidencias por snapshot"]
p["Publicador / PR"]
ui --> c
c --> d
k --> d
k --> w
d --> c
c --> w
w --> v
v --> e
e --> c
c --> p
```

*Figura 25. Arquitectura de migración ilustrativa. El conocimiento se comparte mediante referencias autorizadas y los controles permanecen independientes.*

Si la migración requiere varias jornadas con aprobaciones entre fases, un motor durable como Temporal puede conservar el estado global. Si el servicio de análisis legacy pertenece a otro equipo, A2A puede normalizar la delegación. Si se recuperan documentos y contratos desde un sistema común, MCP puede servir como frontera de herramientas. Cada tecnología tiene una justificación concreta.

**Criterios funcionales de aceptación.** Para el endpoint migrado, conserva ejemplos de entrada y salida, reglas de autorización y casos de error. Ejecuta los mismos casos sobre origen y destino, normalizando diferencias aprobadas. ArchUnit comprueba fronteras; SonarQube aporta calidad; Testcontainers permite probar persistencia con dependencias reales; ningún resultado aislado garantiza equivalencia. La aceptación exige evidencia conjunta y la revisión de diferencias semánticas.

**Identidad y datos.** Un worker de destino no necesita credenciales de producción ni acceso total a todos los proyectos del cliente. El agente de discovery solo necesita leer el snapshot autorizado. Los agentes no se pasan credenciales entre sí; se comunican mediante artefactos y referencias. El publicador utiliza una identidad propia con alcance mínimo. Si una política de clasificación excluye determinados proveedores de modelos, se elimina la opción antes de enviar el contexto.

## A.3. Matriz de decisión y ADR de selección

La siguiente ficha es un ejemplo de cómo convertir una decisión de tecnología en un experimento reproducible. No se basa en resultados medidos de los productos. Los criterios, ponderaciones y datos son ilustrativos. Las restricciones duras no se ponderan: una opción que incumple una de ellas queda fuera.

| Restricción dura | Evidencia exigida |
| --- | --- |
| Identidad y aislamiento | Prueba de que un worker no lee otro workspace ni credenciales ajenas |
| Clasificación de datos | Lista aprobada de proveedores, regiones y condiciones de tratamiento |
| Entrega controlada | Token de trabajador sin permisos de merge a main |
| Contrato de tarea | Resultado estructurado y referencias al snapshot |
| Presupuesto | Límite demostrado, incluido el caso de fallo |

Utiliza la tabla resuelta del §29.9. El ADR de plataforma conserva el coste de adopción y mantenimiento, el retrabajo y la recuperación. El selector de tareas del anexo B recibe exclusivamente las alternativas ya habilitadas. Indica en el ADR qué requisito obligatorio excluiría al ganador, quién conserva los datos originales y qué cambio de pesos justificaría repetir el piloto.

### ADR de ejemplo: utilizar un adaptador de coding harness

**Contexto.** El objetivo inicial es transformar tareas acotadas en diffs que cumplan el comando de validación. Se prevé comparar dos runtimes, pero no se requiere una plataforma multiagente distribuida en la primera versión.

**Decisión.** Definir `TaskSpec` y `JobResult` propios, implementar un adaptador del CLI seleccionado y mantener el verificador separado. La aplicación controla timeout, workspace y credenciales. No se introducen A2A ni motor durable hasta demostrar que son necesarios.

**Alternativas.** Construir un Agent Loop completo desde cero ofrece control, pero añade esfuerzo de herramientas, contexto y sesión. Integrar un App Server ofrece interacción rica, pero el primer caso solo requiere una ejecución headless. El adaptador de CLI permite medir antes de aumentar la complejidad.

**Consecuencias.** Debemos mantener la versión del CLI, interpretar correctamente resultados y errores y probar la cancelación. La interfaz propia no cubrirá necesariamente todas las funciones del proveedor. Se conserva la capacidad de sustituirlo mediante el mismo contrato de entrada y salida.

**Criterio de revisión.** Reconsiderar si aparecen sesiones persistentes, aprobaciones interactivas durante la ejecución o tareas que requieren recuperación distribuida. Adjuntar resultados del banco de pruebas y describir las capacidades que la arquitectura actual no puede cumplir.

## A.4. Guía de pruebas antes de adoptar una versión

| Prueba | Preparación | Resultado esperado |
| --- | --- | --- |
| Contrato de tool | Argumentos válidos y mal formados | Rechazo de entradas inválidas y errores estructurados |
| Autorización | Dos identidades y dos tenants | No hay acceso cruzado |
| Sandbox | Workspace de prueba y fichero externo | El proceso no puede salir del ámbito permitido |
| Cancelación | Tarea bloqueada en entorno sintético | Se detiene o se reconcilia sin efectos inesperados |
| Contexto | Archivos relevantes y distractores | Evidencias pertinentes y ausencia de referencias falsas |
| Integración | Candidato que rompe un test | La rama protegida no acepta el merge |
| Observación | Run con error y timeout | Correlación y clasificación correcta de fallos |
| Portabilidad | Mismo TaskSpec para dos backends | Verificador común, diferencias documentadas |

Conserva una ficha por versión del runtime, proveedor, SDK, revisión de protocolo, política de herramientas, imagen de ejecución y evaluador. Si se actualiza cualquiera de esas piezas, ejecuta las pruebas afectadas. Una demostración exitosa en un portátil no demuestra que un sistema distribuido tenga las mismas garantías.

# Anexo B. Laboratorio ejecutable: selección de backends y contratos

## B.1. Objetivo y alcance

El laboratorio implementa un selector de backends de agente en Python estándar, sin credenciales, paquetes externos ni llamadas de red. No pretende implementar MCP, A2A, ACP ni un sandbox. Su objetivo es practicar una idea transversal de este volumen: el control plane selecciona por requisitos de capacidad y política antes de ejecutar, y el resultado se acepta solo con evidencia independiente vinculada a la tarea.

El catálogo contiene metadatos de backends simulados. Un backend puede devolver un resultado correcto o incorrecto, y la aplicación usa un verificador ajeno al backend. Los costes y puntuaciones son ficticios. En una implementación real, las capacidades no deben provenir de autodeclaraciones del candidato: se certificarían mediante pruebas de integración, configuración administrada y evidencias del entorno.

```mermaid
flowchart TD
t["Task: requisitos, región, presupuesto"]
c["Catálogo aprobado de backends"]
f["Filtro de restricciones duras"]
s["Selección por calidad y coste"]
b["Backend simulado"]
v["Verificador independiente"]
r["ACCEPTED con hash de artefacto"]
x["Rechazo / error sin fallback automático"]
t --> f
c --> f
f --> s
f --> x
s --> b
b --> v
v --> r
v --> x
b --> x
```

*Figura 26. Flujo del laboratorio. El catálogo describe una configuración aprobada; no constituye una autorización ni un sandbox.*

**Reserva antes de enviar.** El verificador sintético compara una salida predeterminada. Eso permite ensayar el contrato del adaptador, pero no demuestra que un sistema real calcule bien los saldos. Prueba además una cuota compartida de 30 unidades. El primer envío reserva 20. Quedan 10 y otro envío de 20 debe rechazarse antes de llamar al proveedor. [La práctica local](../v2/practicas/v06.py) verifica el saldo y el número de llamadas. Si dos procesos consultan a la vez el saldo inicial, ambos podrían comprometer 20. La comprobación y el descuento requieren una actualización atómica compartida, seguida de una conciliación del coste real.

## B.2. Cómo ejecutarlo

El ZIP del volumen contiene `selection_lab.py`, `test_selection_lab.py` y un README con instrucciones. Descomprime en una carpeta temporal y ejecuta:

```bash
python -m unittest -v
python selection_lab.py
```

El ejemplo elige un backend que satisface las capacidades requeridas y descarta otro más barato que no cumple solo lectura. El verificador comprueba un artefacto sintético que representa un cálculo exacto de saldo. No se inicia ningún proceso externo ni se efectúan escrituras de negocio.

## B.3. Código del selector


```python
"""Didactic backend selector. No external calls, no credentials, no shell."""
from dataclasses import dataclass
from hashlib import sha256
from typing import Protocol
import re


@dataclass(frozen=True)
class Task:
    task_id: str
    base_commit: str
    profile: str
    required: frozenset[str]
    region: str
    classification: str
    budget_cents: int


@dataclass(frozen=True)
class BackendSpec:
    name: str
    version: str
    capabilities: frozenset[str]
    regions: frozenset[str]
    classifications: frozenset[str]
    profiles: frozenset[str]
    max_cost_cents: int
    quality_score: int  # synthetic, measured externally in production


@dataclass(frozen=True)
class Evidence:
    task_id: str
    base_commit: str
    artifact_sha256: str
    verdict: str


class Backend(Protocol):
    spec: BackendSpec

    def run(self, task: Task) -> bytes: ...


class Verifier(Protocol):
    def verify(self, task: Task, artifact: bytes) -> Evidence: ...


class NoEligibleBackend(Exception):
    pass


class VerificationFailed(Exception):
    pass


def valid_task(t: Task) -> None:
    if not t.task_id or not re.fullmatch(r"[a-f0-9]{40}", t.base_commit):
        raise ValueError("invalid task identity")
    if not t.profile or not t.region or not t.classification or not t.required:
        raise ValueError("incomplete policy")
    if type(t.budget_cents) is not int or t.budget_cents < 0:
        raise ValueError("invalid budget")


def rejection_reasons(t: Task, s: BackendSpec) -> tuple[str, ...]:
    reasons = []
    if not t.required <= s.capabilities:
        reasons.append("capabilities")
    if t.region not in s.regions:
        reasons.append("region")
    if t.classification not in s.classifications:
        reasons.append("classification")
    if t.profile not in s.profiles:
        reasons.append("profile")
    if type(s.max_cost_cents) is not int or not 0 <= s.max_cost_cents <= t.budget_cents:
        reasons.append("budget")
    if not s.name or not s.version or type(s.quality_score) is not int or not 0 <= s.quality_score <= 100:
        reasons.append("metadata")
    return tuple(reasons)


def choose(t: Task, backends: list[Backend]) -> Backend:
    valid_task(t)
    identities = [(b.spec.name, b.spec.version) for b in backends]
    if len(identities) != len(set(identities)):
        raise ValueError("duplicate backend identity")
    eligible = [b for b in backends if not rejection_reasons(t, b.spec)]
    if not eligible:
        raise NoEligibleBackend(t.task_id)
    # Quality first, then price, then stable tie-break.
    return min(eligible, key=lambda b: (
        -b.spec.quality_score, b.spec.max_cost_cents,
        b.spec.name, b.spec.version,
    ))


def execute(t: Task, backends: list[Backend], verifier: Verifier) -> dict:
    selected = choose(t, backends)
    # A real scheduler would reserve the maximum cost atomically here.
    # Do not silently retry with another backend after an ambiguous failure.
    artifact = selected.run(t)
    if not isinstance(artifact, bytes) or not artifact or len(artifact) > 4096:
        raise VerificationFailed("invalid artifact")
    digest = sha256(artifact).hexdigest()
    evidence = verifier.verify(t, artifact)
    if not isinstance(evidence, Evidence) or (
        evidence.task_id, evidence.base_commit,
        evidence.artifact_sha256, evidence.verdict
    ) != (t.task_id, t.base_commit, digest, "PASS"):
        raise VerificationFailed("invalid or non-passing evidence")
    return {
        "task_id": t.task_id,
        "base_commit": t.base_commit,
        "backend": selected.spec.name,
        "version": selected.spec.version,
        "artifact_sha256": digest,
        "status": "ACCEPTED",
    }


class FakeBackend:
    def __init__(self, spec: BackendSpec, artifact: bytes = b"total=0\n"):
        self.spec = spec
        self.artifact = artifact
        self.calls = 0

    def run(self, task: Task) -> bytes:
        self.calls += 1
        return self.artifact


class ExactVerifier:
    """Independent acceptance oracle for one synthetic task."""
    def verify(self, task: Task, artifact: bytes) -> Evidence:
        return Evidence(task.task_id, task.base_commit,
                        sha256(artifact).hexdigest(),
                        "PASS" if artifact == b"total=0\n" else "FAIL")


def demo() -> None:
    task = Task("LAB-06", "a" * 40, "reviewer",
                frozenset({"read-only", "structured-output"}),
                "eu", "internal", 25)
    common = dict(regions=frozenset({"eu"}),
                  classifications=frozenset({"internal"}),
                  profiles=frozenset({"reviewer"}))
    local = FakeBackend(BackendSpec("local", "1", task.required,
                                    **common, max_cost_cents=20, quality_score=90))
    cheap = FakeBackend(BackendSpec("cheap", "1", frozenset({"structured-output"}),
                                    **common, max_cost_cents=5, quality_score=95))
    print(execute(task, [cheap, local], ExactVerifier()))
    print("Rejected cheap:", rejection_reasons(task, cheap.spec))


if __name__ == "__main__":
    demo()
```

### Lectura guiada del código

`Task` conserva los requisitos de negocio y seguridad que no debe decidir el modelo. `BackendSpec` contiene metadatos de una configuración previamente aprobada, con versión y coste máximo estimado. Los tipos `Backend` y `Verifier` separan el contrato de ejecución del de aceptación. En Python, `Protocol` expresa una interfaz estructural para el comprobador de tipos; no impone por sí mismo seguridad en runtime.

`rejection_reasons` determina por qué un backend no cumple los requisitos. `choose` descarta los no elegibles antes de ordenar por calidad y coste. El desempate estable hace reproducible la selección cuando los metadatos son iguales. `execute` conserva el resultado del backend como bytes, limita su tamaño y calcula su digest. El verificador devuelve una evidencia vinculada al mismo task ID, commit y contenido. Si no coincide o no contiene PASS, no se acepta.

El hash demuestra la identidad del contenido referenciado, no su calidad ni su autoría. En un sistema real habría que comprobar también quién emitió la evidencia y con qué política. El ejemplo utiliza un verificador local confiable; un informe enviado por una herramienta no autenticada no puede ocupar ese papel automáticamente.

El coste máximo del catálogo se compara con el presupuesto de la tarea, pero el ejemplo no implementa reservas concurrentes ni facturación real. Para producción, añade un servicio que reserve y reconcilie el presupuesto de forma atómica. Del mismo modo, la capacidad `read-only` es un metadato de prueba: la política real necesita un entorno que haga cumplir esa capacidad.

## B.4. Pruebas ejecutables

Las 25 pruebas del ZIP cubren la selección, el rechazo de candidatos, la identidad de la tarea, la integridad del artefacto y la gestión de errores. Se ejecutaron con la biblioteca estándar de Python. El fichero siguiente permite reproducir las comprobaciones sin necesidad de instalar un SDK de IA.


```python
from dataclasses import replace
from hashlib import sha256
import unittest
from selection_lab import (
    Task, BackendSpec, Evidence, FakeBackend, ExactVerifier,
    NoEligibleBackend, VerificationFailed, choose, execute, rejection_reasons,
)


class SelectionTests(unittest.TestCase):
    def setUp(self):
        self.task = Task("LAB-06", "a" * 40, "reviewer",
                         frozenset({"read-only", "structured-output"}),
                         "eu", "internal", 25)
        self.spec = BackendSpec("safe", "1", self.task.required,
                                frozenset({"eu"}), frozenset({"internal"}),
                                frozenset({"reviewer"}), 20, 90)

    def backend(self, **kw):
        return FakeBackend(replace(self.spec, **kw))

    def test_selects_eligible(self):
        b = self.backend()
        self.assertIs(choose(self.task, [b]), b)

    def test_missing_capability(self):
        b = self.backend(capabilities=frozenset({"structured-output"}))
        self.assertEqual(rejection_reasons(self.task, b.spec), ("capabilities",))
        with self.assertRaises(NoEligibleBackend): choose(self.task, [b])

    def test_region(self):
        with self.assertRaises(NoEligibleBackend):
            choose(self.task, [self.backend(regions=frozenset({"us"}))])

    def test_classification(self):
        with self.assertRaises(NoEligibleBackend):
            choose(self.task, [self.backend(classifications=frozenset({"public"}))])

    def test_profile(self):
        with self.assertRaises(NoEligibleBackend):
            choose(self.task, [self.backend(profiles=frozenset({"writer"}))])

    def test_budget(self):
        with self.assertRaises(NoEligibleBackend):
            choose(self.task, [self.backend(max_cost_cents=26)])

    def test_negative_cost(self):
        with self.assertRaises(NoEligibleBackend):
            choose(self.task, [self.backend(max_cost_cents=-1)])

    def test_budget_boundary(self):
        b = self.backend(max_cost_cents=25)
        self.assertIs(choose(self.task, [b]), b)

    def test_quality_first(self):
        a, b = self.backend(), self.backend(name="better", quality_score=95, max_cost_cents=24)
        self.assertIs(choose(self.task, [a, b]), b)

    def test_price_tiebreak(self):
        a, b = self.backend(), self.backend(name="cheaper", max_cost_cents=10)
        self.assertIs(choose(self.task, [a, b]), b)

    def test_order_independent(self):
        a, b = self.backend(name="a"), self.backend(name="b")
        self.assertIs(choose(self.task, [b, a]), a)
        self.assertIs(choose(self.task, [a, b]), a)

    def test_ineligible_never_runs(self):
        good = self.backend()
        bad = self.backend(name="fast", quality_score=100, regions=frozenset({"us"}))
        result = execute(self.task, [bad, good], ExactVerifier())
        self.assertEqual(result["backend"], "safe")
        self.assertEqual((bad.calls, good.calls), (0, 1))

    def test_no_backend(self):
        with self.assertRaises(NoEligibleBackend): choose(self.task, [])

    def test_duplicate_identity(self):
        with self.assertRaises(ValueError):
            choose(self.task, [self.backend(), self.backend()])

    def test_invalid_commit(self):
        with self.assertRaises(ValueError):
            choose(replace(self.task, base_commit="bad"), [self.backend()])

    def test_missing_policy(self):
        with self.assertRaises(ValueError):
            choose(replace(self.task, required=frozenset()), [self.backend()])

    def test_invalid_score(self):
        with self.assertRaises(NoEligibleBackend):
            choose(self.task, [self.backend(quality_score=101)])

    def test_verifier_rejects_artifact(self):
        with self.assertRaises(VerificationFailed):
            execute(self.task, [FakeBackend(self.spec, b"total=7\n")], ExactVerifier())

    def test_empty_artifact(self):
        with self.assertRaises(VerificationFailed):
            execute(self.task, [FakeBackend(self.spec, b"")], ExactVerifier())

    def test_oversize_artifact(self):
        with self.assertRaises(VerificationFailed):
            execute(self.task, [FakeBackend(self.spec, b"x" * 4097)], ExactVerifier())

    def test_wrong_digest(self):
        class Wrong:
            def verify(_, task, artifact):
                return Evidence(task.task_id, task.base_commit, "bad", "PASS")
        with self.assertRaises(VerificationFailed):
            execute(self.task, [self.backend()], Wrong())

    def test_stale_commit(self):
        class Stale:
            def verify(_, task, artifact):
                return Evidence(task.task_id, "b" * 40, sha256(artifact).hexdigest(), "PASS")
        with self.assertRaises(VerificationFailed):
            execute(self.task, [self.backend()], Stale())

    def test_wrong_task(self):
        class Wrong:
            def verify(_, task, artifact):
                return Evidence("another", task.base_commit, sha256(artifact).hexdigest(), "PASS")
        with self.assertRaises(VerificationFailed):
            execute(self.task, [self.backend()], Wrong())

    def test_no_fallback_on_unknown_outcome(self):
        class Broken(FakeBackend):
            def run(self, task):
                self.calls += 1
                raise TimeoutError("unknown outcome")
        first = Broken(replace(self.spec, quality_score=100))
        second = self.backend(name="other")
        with self.assertRaises(TimeoutError):
            execute(self.task, [first, second], ExactVerifier())
        self.assertEqual((first.calls, second.calls), (1, 0))

    def test_accepted_digest(self):
        result = execute(self.task, [self.backend()], ExactVerifier())
        self.assertEqual(result["status"], "ACCEPTED")
        self.assertEqual(result["artifact_sha256"], sha256(b"total=0\n").hexdigest())


if __name__ == "__main__":
    unittest.main()
```

## B.5. Ejercicios de ampliación

**Ejercicio 1. Adaptadores.** Implementa un segundo backend simulado con una salida distinta y comprueba que no es necesario modificar el selector ni el verificador. Después, identifica cómo envolverías un CLI real. No lo ejecutes con credenciales personales: diseña primero el entorno y los permisos.

**Ejercicio 2. Contratos y protocolos.** Diseña un adaptador que convierta la consulta de una herramienta remota en un contrato interno de solo lectura. Define casos de respuesta válida, error de transporte, error de herramienta y resultado de dominio no encontrado. El cliente debe distinguir los cuatro. No implementes el protocolo MCP a mano para producción: utiliza un SDK de revisión compatible y su suite de conformidad.

**Ejercicio 3. Estado durable.** Extiende el controlador con una tabla de tareas y estados. Introduce una interrupción después de la ejecución y antes de guardar la aceptación. Diseña una reconciliación que recupere el artefacto por su digest en lugar de lanzar otro backend sin saber qué ocurrió.

**Ejercicio 4. Evals.** Construye diez tareas sintéticas y dos configuraciones de backend. Define un oráculo para cada una y mide aceptación, coste y errores. Usa los mismos casos para ambas configuraciones. Cambia las puntuaciones de calidad del catálogo únicamente con evidencia reproducible.

**Ejercicio 5. Seguridad.** Intenta introducir en el catálogo un backend que declara `read-only` pero cuyo entorno no lo cumple. Explica por qué el selector no puede detectar la discrepancia. Diseña una prueba de admisión con un workspace sintético y un fixture fuera de él; la capacidad solo se registra como probada cuando un verificador confiable confirma el aislamiento.

**Ejercicio 6. Presupuesto.** Simula dos ejecuciones concurrentes con un presupuesto común de 30 céntimos y un máximo estimado de 20 cada una. Demuestra que el selector actual aceptaría ambas si se ejecuta independientemente. Implementa un mecanismo de reserva que permita una sola y reconcilie la cantidad real. Este ejercicio convierte una comprobación local en un control distribuido.

# Anexo C. Autoevaluación y soluciones razonadas

## C.1. Protocolos y estándares

1. ¿Por qué un servidor MCP no es un agente? ¿Cómo se conecta el modelo con una herramienta MCP?
2. ¿Qué cambia en MCP 2026-07-28 respecto a las sesiones de transporte? ¿Impide que un servidor conserve estado?
3. Un cliente recibe una petición de confirmación mediante MRTR. ¿Qué datos debe verificar antes de aplicar el efecto?
4. ¿Cuándo usarías A2A y cuándo una función interna tipada?
5. ¿Por qué una Agent Card no prueba que el servicio esté autorizado a operar sobre tus datos?
6. ¿Qué diferencia ACP de AG-UI? ¿Pueden coexistir?
7. ¿Qué diferencia AGENTS.md, una skill y un hook? ¿Cuál es por sí mismo una barrera de seguridad?
8. Un informe cumple su JSON Schema, pero cita un commit antiguo. ¿Debe aceptarse?

**Soluciones.**

1. MCP publica capacidades a una aplicación; no define el loop de razonamiento del modelo. El modelo propone una llamada, el host valida la acción y su cliente se comunica con el servidor. El servidor aplica además autorización de dominio. Puede haber un agente detrás de una herramienta, pero esa decisión es de implementación.
2. La revisión de julio adopta un núcleo de petición/respuesta sin sesión de transporte obligatoria, con información autocontenida y descubrimiento opcional. El estado de negocio puede persistirse en una base de datos o referenciarse mediante handles explícitos. Hay que fijar y probar la revisión soportada en ambas partes.
3. Identidad, recurso, parámetros exactos, caducidad, propósito, política vigente e integridad de la continuación. Una confirmación de una acción no puede autorizar una acción distinta. El servicio que produce el efecto debe realizar la comprobación.
4. A2A encaja al cruzar la frontera de un agente remoto con implementación independiente y necesidad de seguimiento de trabajo. Una función tipada suele ser más sencilla para componentes internos con un contrato local y sin despliegue separado.
5. Es una declaración de capacidades y acceso. Hay que autenticar al servicio, comprobar su procedencia y aplicar una política de datos. El texto «seguro» o «revisor» no otorga permisos.
6. ACP se centra en clientes de agentes de desarrollo y sus sesiones; AG-UI en la comunicación por eventos con interfaces de usuario. Pueden coexistir en un sistema que integra un IDE y un portal web. Los controles de negocio son independientes de ambas interfaces.
7. AGENTS.md orienta el trabajo en un repositorio; una skill encapsula un procedimiento seleccionable; un hook ejecuta lógica en un evento del runtime. Ninguno proporciona por sí solo una barrera universal: un hook puede aplicar una política en una ruta concreta, pero la autoridad de efectos requiere cobertura y controles externos.
8. No. El esquema asegura la forma, no la relación con el estado real. La evidencia debe corresponder al commit y tarea actuales, provenir de una fuente de confianza y cumplir los criterios semánticos.

## C.2. Coding harnesses

9. ¿Qué diferencia hay entre el CLI de Codex, su App Server y una API gestionada de agentes?
10. ¿Por qué no puedes copiar una configuración de OpenCode V1 y asumir que funciona en V2?
11. Un equipo quiere añadir subagentes a Pi. ¿Qué debe comprobar antes de instalar una extensión?
12. ¿En qué escenario aprovecharías OpenHands en vez de escribir un coding agent desde cero?
13. ¿Por qué tener un Git worktree por agente no equivale a un sandbox?
14. Dos coding agents dicen que soportan MCP. ¿Qué pruebas adicionales harías?
15. ¿Qué observaciones medirías al comparar dos estrategias de contexto?
16. ¿Por qué un hook de Copilot o Claude Code no sustituye un required status check del servidor Git?

**Soluciones.**

9. El CLI ofrece ejecución interactiva o automatizada; el App Server expone una interfaz de integración de sesiones y eventos; la vía gestionada delega parte del runtime y aprovisionamiento según el contrato del proveedor. La elección depende del control, ciclo de vida y operación requeridos.
10. La documentación de migración recoge cambios de estructura y nombres de acciones. Hay que revisar el esquema y probar permisos efectivos. Una regla antigua ignorada puede dejar una operación sin el control esperado.
11. Procedencia, versión, dependencias, alcance, funciones ejecutadas, credenciales, compatibilidad y mecanismo de retirada. Verificar que sus capacidades funcionan y no amplían el acceso a recursos indebidamente. Una extensión es código ejecutable.
12. Si construyes un producto que requiere un agente capaz de trabajar con código, herramientas, conversaciones y workspaces. Reutilizas una parte del runtime, pero conservas el contrato de tarea, permisos de infraestructura y validación del resultado.
13. Un worktree separa copias de trabajo. No cambia por sí mismo permisos del sistema operativo ni impide a un proceso leer otros directorios. La protección requiere un entorno y una identidad con alcance limitado.
14. Revisión, transporte, autenticación, métodos, errores, extensiones y permisos. Prueba entradas inválidas, identidades con distintos alcances y capacidades no soportadas. Comprueba también tiempos máximos y comportamiento de caché.
15. Tasa de aceptación, archivos relevantes recuperados, referencias falsas, tokens, latencia, coste, retrabajo y capacidad de mantener restricciones en sesiones largas. El modelo y las tareas deben controlarse experimentalmente.
16. El hook actúa en una ejecución concreta y puede no cargarse o tener rutas alternativas. El status check exigido por el servidor impide integrar un candidato cuando no hay evidencia válida, siempre que la configuración del servidor esté protegida y el check sea confiable.

## C.3. SDK y frameworks

17. ¿Qué problema resuelve Temporal que no resuelve necesariamente un Agent SDK?
18. ¿Qué diferencia hay entre un checkpointer de LangGraph y una clave de idempotencia?
19. ¿Cuándo elegirías Spring AI y cuándo un coding agent externo en un backend Java?
20. ¿Por qué un resultado tipado de Pydantic AI no es suficiente para aceptar una tarea?
21. ¿Qué ventaja y qué riesgo tiene organizar muchos roles en CrewAI?
22. ¿Qué debería contener un adaptador de backend para permitir cambiar de framework?
23. Si un motor de workflow reintenta tres veces y un agente reintenta tres veces por intento, ¿cuántas ejecuciones de la operación podrían producirse si los límites representan tres intentos totales por nivel?
24. ¿Cómo compararías Google ADK, Microsoft Agent Framework y LangGraph sin quedarte en una lista de funcionalidades?

**Soluciones.**

17. Temporal coordina trabajo durable con historial, recuperación y esperas. Un SDK agéntico puede gestionar conversación y herramientas sin conservar todas las transiciones de un workflow de negocio. Temporal no reemplaza el agente: coordina actividades que lo invocan.
18. El checkpoint recupera estado del grafo. La clave de idempotencia identifica un efecto de negocio para evitar repetirlo tras una caída. El primero no demuestra si el servicio externo realizó la operación antes de la interrupción.
19. Spring AI encaja cuando se integran modelos y tools con servicios de una aplicación Spring. Un coding agent externo es preferible cuando el trabajo requiere navegar, editar y probar un repositorio con un workspace aislado. Pueden coexistir mediante un contrato de tarea.
20. Porque la forma correcta no implica referencias válidas ni autorización. Se necesita comprobar el contenido contra evidencia real, el estado del dominio y las políticas aplicables.
21. La especialización facilita descomponer tareas y aislar contextos. También aumenta coordinación, coste y riesgo de errores correlacionados. Debe medirse si cada rol aporta mejoras respecto a un agente más simple.
22. Identidad de tarea y snapshot, capacidades requeridas, perfil, presupuesto, cancelación, formato de resultado y errores, referencias de artefactos y versión del runtime. Mantén fuera del adaptador las reglas de negocio y el evaluador.
23. Hasta nueve intentos de la operación: 3 × 3. Si los parámetros fueran tres reintentos además del intento inicial, serían hasta dieciséis. La semántica de los límites debe documentarse; la idempotencia protege efectos, no elimina coste.
24. Define el caso de uso y requisitos duros, fija versiones y modelos, ejecuta la misma tarea, prueba interrupciones, herramientas, autorizaciones y recuperación. Mide aceptación, mantenimiento, coste y retrabajo. Documenta qué diferencias son necesarias para el proyecto.

## C.4. Herramientas complementarias y arquitectura

25. ¿Por qué no elegir tres plataformas de observabilidad a la vez?
26. ¿Qué aporta Inspect AI o Promptfoo frente a tests tradicionales?
27. ¿Qué diferencia existe entre la terminación de un análisis de SonarQube y un quality gate aprobado?
28. ¿Qué prueba ArchUnit y qué no prueba en una migración Java?
29. Un escáner encuentra un secreto en una rama. ¿Por qué borrar la línea no es suficiente?
30. ¿Qué diferencia hay entre un PDP y un PEP? ¿Cuál cumple OPA habitualmente?
31. ¿Por qué un mutante superviviente no implica necesariamente que el producto tenga un defecto?
32. ¿Qué problemas introduce un gateway de modelos si el fallback no respeta la clasificación de datos?
33. ¿Por qué un test con Testcontainers necesita consideraciones de aislamiento adicionales?
34. En el laboratorio, dos backends pasan el filtro de capacidades, pero uno devuelve un informe incorrecto. ¿Cómo se detecta?
35. ¿Por qué el selector de laboratorio no es un sistema real de autorización?
36. Diseña una pila mínima para migrar un endpoint con un agente. ¿Qué herramientas añadirías únicamente cuando exista una necesidad demostrada?

**Soluciones.**

25. Aumenta coste, duplicación de datos y mantenimiento. Primero define el contrato de telemetría y selecciona un backend mediante pruebas de correlación, privacidad, exportación y operación. Añade otro solo si cubre una necesidad real.
26. Permiten definir experimentos sobre modelos, prompts, herramientas y agentes, medir resultados probabilísticos y detectar regresiones de comportamiento. No sustituyen tests deterministas del software ni controles de acceso.
27. El análisis puede finalizar técnicamente aunque los resultados infrinjan condiciones de calidad o el gate siga pendiente. CI debe comprobar el estado final del gate asociado al candidato.
28. Comprueba relaciones y restricciones estructurales sobre clases analizadas. No verifica equivalencia funcional ni que todas las reglas de negocio se hayan conservado. Añade tests de contrato, integración y comportamiento.
29. La credencial pudo ser expuesta en el historial o a otros servicios. Hay que revocarla o rotarla e investigar el alcance, además de gestionar el código y el historial mediante el procedimiento de seguridad.
30. El PDP calcula una decisión; el PEP hace cumplir esa decisión en la frontera de efectos. OPA suele actuar como PDP. El gateway o servicio debe rechazar las acciones no autorizadas, incluso si el agente intenta otra ruta.
31. Puede ser equivalente, no cubierto o revelar que la suite no distingue el cambio. Es una señal que requiere análisis; la métrica no prueba automáticamente un defecto real ni una corrección completa.
32. Puede enviar datos a un proveedor o región no autorizados y romper compromisos de privacidad o seguridad. El gateway debe filtrar restricciones duras antes de seleccionar o reintentar.
33. El runtime de contenedores puede ofrecer privilegios amplios, especialmente si se expone el socket de un host. Los tests y el código candidato deben ejecutarse en una infraestructura aislada y con permisos adecuados.
34. La aceptación exige que el verificador independiente devuelva PASS y una evidencia vinculada a la tarea, commit y digest del artefacto. El backend no decide su propio éxito.
35. Porque los metadatos de capacidad son sintéticos, no hay sandbox ni políticas distribuidas, ni credenciales reales, ni reserva concurrente. Demuestra la lógica de selección; las garantías del entorno deben implementarse y probarse por separado.
36. Un controlador, un coding harness aislado, un repositorio con checks y un verificador de contrato. Añadir MCP si se necesita conocimiento externo; plataforma de trazas cuando la operación lo justifique; motor durable si las fases requieren recuperación; A2A si participan servicios agénticos independientes. La publicación y el merge mantienen autorización separada.

# Anexo D. Glosario técnico

| Término | Definición operativa |
| --- | --- |
| Agent Card | Documento que describe interfaz y capacidades de un agente A2A. |
| Agent harness | Runtime y mecanismos que rodean el modelo para ejecutar trabajo. |
| ACP | Agent Client Protocol: integración entre clientes de desarrollo y agentes. |
| A2A | Agent2Agent Protocol: interacción con servicios agénticos independientes. |
| AG-UI | Agent-User Interaction Protocol: intercambio de eventos entre backend y UI. |
| Artifact | Resultado identificable de una ejecución; debe vincularse a su origen. |
| Backend adapter | Implementación que transforma un contrato interno a una interfaz de runtime. |
| Capability | Propiedad que una implementación ofrece y que debe poder verificarse. |
| Checkpointer | Componente que guarda estado de ejecución para permitir recuperación. |
| CIMD | Client ID Metadata Documents, mecanismo de metadatos de cliente en autorización. |
| Control plane | Capa que mantiene estado, decide transiciones y asigna trabajos. |
| Durable execution | Continuidad del proceso a través de interrupciones mediante estado persistente. |
| Fitness function | Comprobación ejecutable de una propiedad arquitectónica. |
| Handoff | Transferencia del control o responsabilidad a otro agente. |
| Idempotency key | Identificador estable de una operación que permite reconocer repeticiones. |
| JSON Schema | Lenguaje para describir restricciones estructurales de datos JSON. |
| MCP | Model Context Protocol: contrato de acceso a herramientas y recursos. |
| MRTR | Multi Round-Trip Requests: mecanismo para completar una llamada en varias interacciones. |
| Model gateway | Frontera común de acceso a proveedores de modelos. |
| PDP | Policy Decision Point: componente que calcula una decisión de política. |
| PEP | Policy Enforcement Point: componente que hace cumplir esa decisión. |
| Policy as Code | Expresión versionada y verificable de políticas mediante código. |
| Progressive disclosure | Carga de contexto y procedimientos según necesidad. |
| Quality gate | Condición verificable de aceptación o integración. |
| Repo map | Representación resumida de partes relevantes de un repositorio. |
| RPC | Remote Procedure Call: invocación de una operación a través de una interfaz. |
| SDK | Conjunto de interfaces y herramientas para construir o integrar software. |
| Semantic conventions | Acuerdos sobre nombres y significado de datos de telemetría. |
| Skill | Paquete reutilizable de conocimiento procedimental para un agente. |
| Solver / scorer | Componente que resuelve una tarea y componente que evalúa su resultado. |
| Structured output | Salida ajustada a una estructura; requiere además validación semántica. |
| Tool gateway | Frontera de ejecución y autorización de herramientas. |
| Worktree | Copia de trabajo Git asociada a un árbol y, normalmente, una rama. |
| Workflow engine | Motor que controla transiciones y ejecución de procesos. |

# Bibliografía y referencias

Las referencias son fuentes oficiales de especificaciones, documentación de los proyectos y publicaciones de ingeniería. Consulta: 12 de diciembre de 2026. Las páginas de documentación continua pueden cambiar después de esta edición. Las referencias aportan el comportamiento documentado de cada tecnología; las arquitecturas, pruebas y recomendaciones del volumen son una síntesis didáctica propia.

## Protocolos y estándares

- [R1] MCP Blog. [The 2026-07-28 Specification](https://blog.modelcontextprotocol.io/posts/2026-07-28/). 28 jul. 2026. Cambio de revisión, núcleo stateless, MRTR, caché y extensiones.
- [R2] MCP. [TypeScript SDK v2](https://ts.sdk.modelcontextprotocol.io/v2/). SDK para la revisión de julio de 2026.
- [R3] MCP. [Python SDK: caching hints](https://py.sdk.modelcontextprotocol.io/client/caching/). Alcance y frescura del catálogo.
- [R4] A2A. [Specification v1.0.1](https://a2a-protocol.org/v1.0.1/specification/). Referencia versionada del protocolo.
- [R5] A2A. [Core concepts](https://a2a-protocol.org/v1.0.1/topics/key-concepts/). Mensajes, tareas, tarjetas y artefactos.
- [R6] Agent Client Protocol. [Introduction](https://agentclientprotocol.com/get-started/introduction). Documentación ACP v1 y v2 preview.
- [R7] AG-UI. [AG-UI Overview](https://docs.ag-ui.com/introduction). Protocolo de interacción de usuario.
- [R8] [AGENTS.md](https://agents.md/). Formato abierto de orientación a coding agents.
- [R9] Agent Skills. [Specification](https://agentskills.io/specification). Formato de skills, metadatos y archivos.
- [R10] JSON Schema. [Draft 2020-12](https://json-schema.org/draft/2020-12). Referencia del dialecto de esquema.
- [R11] OpenTelemetry. [Generative AI semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/). Para reproducir el análisis utiliza la [instantánea del 11 de diciembre de 2026](https://github.com/open-telemetry/semantic-conventions-genai/tree/203e363943bd35b0f1d32cc9ba8bc17bb64b181d/docs/gen-ai).
- [R12] OpenTelemetry. [Building an Agent Harness for OTel Instrumentation with GenAI Semantic Conventions and Weaver](https://opentelemetry.io/blog/2026/agent-harness-genai-instrumentation/). Nov. 2026. Conformidad de instrumentación.

## Coding agents y SDK

- [R13] Claude Code. [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works). Loop, herramientas y contexto.
- [R14] Claude Code. [Settings files and precedence](https://code.claude.com/docs/en/settings). Configuración y niveles de precedencia.
- [R15] OpenAI. [Unlocking the Codex harness: how we built the App Server](https://openai.com/index/unlocking-the-codex-harness/). Feb. 2026. Arquitectura de integración.
- [R16] OpenAI Developers. [Codex as a platform: build on the open agent harness](https://developers.openai.com/blog/codex-as-a-platform). 2026. CLI, App Server y SDK.
- [R17] OpenAI. [Agents API architecture](https://developers.openai.com/api/docs/guides/agents-api/architecture). Sesiones, harness y entornos gestionados.
- [R18] OpenCode. [Agents](https://opencode.ai/docs/agents/). Perfiles y agentes.
- [R19] OpenCode. [Permissions](https://opencode.ai/docs/permissions/). Semántica de permisos de V2.
- [R20] OpenCode. [Migrate from V1](https://opencode.ai/docs/migrate-v1). Cambios de configuración y compatibilidad.
- [R21] GitHub. [Comparing Copilot customization features](https://docs.github.com/en/copilot/concepts/customizations/comparing-customizations). Superficies y personalización.
- [R22] GitHub. [Custom agents and sub-agent orchestration](https://docs.github.com/en/copilot/how-tos/copilot-sdk/features/custom-agents). Integración SDK.
- [R23] Claude Code. [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview). SDK de integración del runtime.
- [R24] Cursor. [Best practices for coding with agents](https://cursor.com/blog/agent-best-practices). Rules, skills y flujos de desarrollo.
- [R25] [Gemini CLI documentation](https://geminicli.com/docs/). Funciones y estado experimental indicado en documentación.
- [R26] OpenHands. [Software Agent SDK](https://docs.openhands.dev/sdk). Componentes y workspaces.
- [R27] [Pi](https://pi.dev/). Arquitectura minimalista y vías de integración.
- [R28] Pi. [Extensions](https://docs.pi.dev/latest/extensions). Puntos de extensión y eventos.
- [R29] Aider. [Repository map](https://aider.chat/docs/repomap.html). Selección de contexto de código.
- [R30] [OpenClaw Docs](https://docs.openclaw.ai/). Gateway, estado, identidades y configuración.
- [R31] [OpenAI Agents SDK for Python](https://openai.github.io/openai-agents-python/). Agentes, herramientas, handoffs y sesiones.
- [R32] LangChain. [LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview). Grafos, estado y persistencia.
- [R33] Google. [Agent Development Kit](https://adk.dev/). Componentes y lenguajes.
- [R34] Microsoft Learn. [Microsoft Agent Framework](https://learn.microsoft.com/en-us/agent-framework/overview/). Visión general de agentes y workflows; el resultado consultado también mostraba aviso de acceso.
- [R35] CrewAI. [Introduction](https://docs.crewai.com/en/introduction). Crews, flows, tareas y herramientas.
- [R36] [Pydantic AI](https://pydantic.dev/docs/ai/overview/). Tipos, dependencias y agentes.
- [R37] Spring. [Spring AI Reference](https://docs.spring.io/spring-ai/reference/). Referencia consultada: 2.0.0.
- [R38] [LangChain4j](https://docs.langchain4j.dev/). Integración de modelos, herramientas y RAG en Java.
- [R39] Temporal. [Workflow documentation](https://docs.temporal.io/workflows). Workflows, historial y actividades.

## Herramientas complementarias

- [R40] [Langfuse documentation](https://langfuse.com/docs). Resumen indexado de documentación; la apertura directa inicial no estaba disponible.
- [R41] LangChain. [LangSmith Observability](https://docs.langchain.com/langsmith/observability). Trazas, métricas e integraciones.
- [R42] Arize. [Phoenix documentation](https://arize.com/docs/phoenix). Evaluaciones, trazas y experimentos.
- [R43] Promptfoo. [Introduction](https://www.promptfoo.dev/docs/intro/). Evaluaciones y pruebas de seguridad.
- [R44] AI Security Institute. [Inspect AI](https://inspect.aisi.org.uk/). Framework de evaluación.
- [R45] [Grafana Labs technical documentation](https://grafana.com/docs/). Ecosistema de telemetría y visualización.
- [R46] SonarSource. [Understanding quality gates](https://docs.sonarsource.com/sonarqube-community-build/quality-standards-administration/managing-quality-gates/introduction-to-quality-gates). Condiciones de aceptación.
- [R47] [ArchUnit User Guide](https://www.archunit.org/userguide/html/000_Index.html). Versión consultada 1.5.1.
- [R48] [Semgrep Docs](https://docs.semgrep.dev/). Análisis estático y reglas.
- [R49] [Gitleaks](https://gitleaks.io/). Escaneo de secretos.
- [R50] OPA. [How to Deploy OPA](https://www.openpolicyagent.org/docs/deploy). Separación entre PDP y PEP.
- [R51] [Conftest](https://www.conftest.dev/). Validación de documentos mediante políticas.
- [R52] [Testcontainers](https://testcontainers.com/). Dependencias de pruebas como código.
- [R53] [PIT Mutation Testing](https://pitest.org/). Mutation testing en JVM.
- [R54] [Stryker Mutator](https://stryker-mutator.io/). Mutation testing en varios ecosistemas.
- [R55] LiteLLM. [Virtual Keys](https://docs.litellm.ai/docs/proxy/virtual_keys). Claves, acceso y seguimiento de gasto.
- [R56] LiteLLM. [Router - Load Balancing](https://docs.litellm.ai/docs/routing). Enrutamiento de modelos.
- [R57] OpenAI. [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/). Feb. 2026. Contexto de ingeniería y controles de repositorio.

## Material de partida del proyecto

- Roadmap · Construir un harness de agente. 1 dic. 2026.
- Roadmap · Construir un harness de repositorio. 1 dic. 2026.
- Roadmap · Proyecto práctico con los dos harness. 1 dic. 2026.
- Harness Engineering, volúmenes 1–5. Dic. 2026.

Los ejemplos de APIs, configuraciones y herramientas externas se presentan como material de estudio, no como una validación de instalación o certificación de seguridad. Las pruebas ejecutables del anexo B sí se verificaron localmente. Antes de adoptar una herramienta, consulta sus versiones, licencias, modalidades y documentación de seguridad vigentes.
