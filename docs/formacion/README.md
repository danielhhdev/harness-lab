# Harness Engineering · Aprender con Cuentas claras

**[Empezar por el reto del céntimo](v2/01.md)** · [Cómo ejecutar las prácticas](v2/practicas/README.md) · [Cuaderno de estudio](v2/cuaderno.md) · [Autocorrección](v2/correccion.md) · [Reto final](v2/reto/README.md)

¿Qué tendrías que comprobar para aceptar un cambio escrito por un agente? En la primera práctica recibirás tres respuestas. Las tres pasan una prueba y solo una reparte bien el dinero. A partir de ahí vas a construir el criterio para decidir cuándo una ejecución puede avanzar, cuándo necesita reparar y quién acepta el resultado.

Esta es la **ruta de estudio v2** que acompaña a los siete manuales de la edición 2.0. Cada unidad empieza con una decisión, contiene un caso corregible y termina con un problema nuevo. Los números de unidad marcan el orden de trabajo. Los volúmenes mantienen su numeración original.

## Primera vuelta

Puedes dedicar una semana a cada unidad. Empieza por una sesión de 35–60 minutos y reserva otro momento para el caso sin guía. El ritmo es orientativo. Si te atascas, vuelve al capítulo enlazado desde el paso donde dudaste.

| Paso | Pregunta que resolverás | Evidencia que te llevas |
|---|---|---|
| [01 · El céntimo](v2/01.md) | ¿Qué prueba distingue tres resultados que suman cero? | Un contrato con un contraejemplo |
| [02 · El turno final](v2/02.md) | ¿Por qué un fichero correcto puede terminar en bloqueo? | Una traza y un criterio de cierre |
| [03 · El diagnóstico perdido](v2/03.md) | ¿Qué información necesita el agente para reparar? | Una política de parada y un traspaso de sesión |
| [04 · Una regla, dos alcances](v2/04.md) | ¿Qué permite realmente la guarda del proyecto? | Una matriz de pruebas y tres veredictos |
| [05 · El cuarto intento](v2/05.md) | ¿Cuándo compensa dividir el trabajo? | Un plan acotado y una prueba de integración |
| [06 · El efecto incierto](v2/06.md) | ¿Puedo repetir una operación? ¿Puedo promover la nueva versión? | Una decisión de recuperación y otra de promoción |
| [07 · Elegir tecnología](v2/07.md) | ¿Qué hay que verificar antes de elegir un proveedor? | Un mensaje MCP corregido y una decisión de arquitectura |
| [08 · La entrega](v2/08.md) | ¿Sigue siendo válida la aprobación de ayer? | Una máquina de estados y un caso de negocio |
| [Defensa final](v2/reto/README.md) | ¿Puedes construir y defender el circuito completo? | Reparto porcentual, pruebas y revisión de una variante |

**Desde el móvil**, empieza con las predicciones, abre las pistas de una en una y escribe tu decisión antes de ver la solución. Registra como pendiente lo que todavía no has ejecutado. **En el ordenador**, desde la raíz de esta rama, puedes empezar únicamente con Node 24.

```sh
node docs/formacion/v2/practicas/v01.mjs
```

Para recorrer los siete laboratorios, instala las dependencias con Node 24 y usa Python 3.10 o posterior. En Windows puedes sustituir `python` por `py -3` si esa instalación cumple el requisito.

```sh
npm ci
npm run check
python docs/formacion/v2/lab.py todos
```

La última orden es una comprobación técnica separada. Puedes ejecutar un volumen por vez para evitar ver soluciones futuras. Los ejercicios usan datos locales y agentes simulados. No necesitas una suscripción a modelos ni credenciales de un proveedor.

## Biblioteca de consulta

Los siete manuales contienen un caso resuelto por capítulo. En cada volumen puedes alternar entre su versión de lectura en GitHub y el PDF. Desde el segundo también puedes descargar el laboratorio independiente. Las prácticas adicionales y el reto viven en esta ruta.

| Manual | Capítulos | Práctica v2 | Descargas |
|---|---|---|---|
| [01 · Fundamentos](01-fundamentos/) | 1–3 | [Contrato de aceptación](v2/01.md) | [PDF](01-fundamentos/Harness_Engineering_Volumen_01_Fundamentos.pdf) |
| [02 · Agent Harness](02-agent-harness/) | 4–11 | [Bucle](v2/02.md) y [configuración](v2/03.md) | [PDF](02-agent-harness/Harness_Engineering_Volumen_02_Agent_Harness.pdf) · [ZIP](02-agent-harness/Harness_Engineering_Volumen_02_Laboratorio.zip) |
| [03 · Patrones de agentes](03-patrones-de-agentes/) | 12–14 | [Orquestación](v2/05.md) | [PDF](03-patrones-de-agentes/Harness_Engineering_Volumen_03_Patrones_y_Arquitecturas.pdf) · [ZIP](03-patrones-de-agentes/Harness_Engineering_Volumen_03_Laboratorio.zip) |
| [04 · Repository Harness](04-repository-harness/) | 15–21 | [Comando común](v2/02.md) y [guardas](v2/04.md) | [PDF](04-repository-harness/Harness_Engineering_Volumen_04_Repository_Harness.pdf) · [ZIP](04-repository-harness/Harness_Engineering_Volumen_04_Laboratorio.zip) |
| [05 · Advanced Harness Engineering](05-advanced-harness/) | 22–27 | [Recuperación y evaluación](v2/06.md) | [PDF](05-advanced-harness/Harness_Engineering_Volumen_05_Advanced_Harness_Engineering.pdf) · [ZIP](05-advanced-harness/Harness_Engineering_Volumen_05_Laboratorio.zip) |
| [06 · Herramientas, frameworks y protocolos](06-herramientas-y-frameworks/) | 28–31 | [Selección y contratos](v2/07.md) | [PDF](06-herramientas-y-frameworks/Harness_Engineering_Volumen_06_Herramientas_Frameworks_Protocolos.pdf) · [ZIP](06-herramientas-y-frameworks/Harness_Engineering_Volumen_06_Laboratorio.zip) |
| [07 · AI Software Factory](07-ai-software-factory/) | 32–35 | [Integración](v2/08.md) | [PDF](07-ai-software-factory/Harness_Engineering_Volumen_07_AI_Software_Factory.pdf) · [ZIP](07-ai-software-factory/Harness_Engineering_Volumen_07_Laboratorio.zip) |

[Índice de los 35 capítulos](v2/indice.md) · [Cambios y límites de la edición](v2/edicion.md) · [Guía del proyecto](../guia-del-laboratorio.md)

La práctica se apoya en [la base de Cuentas claras del 13 de diciembre de 2026](https://github.com/danielhhdev/harness-lab/tree/95f4e854e4dbdc15d06c70aa0de56ee1c195f121). El proyecto usa GitHub Actions y pull requests. Cuando los manuales utilizan GitLab, traslada la decisión de control a tu plataforma y comprueba la configuración efectiva.
