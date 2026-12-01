# Diario del laboratorio

## Fase 0 · Arranque

| Prueba | Resultado |
| --- | --- |
| Instalación limpia con `npm ci --offline` en Windows y Node 24 | Correcta con la caché local |
| `npm run check` con el test de `GET /salud` esperando 200 | Verde, código de salida 0 |
| Mismo check con el test esperando 201 | Rojo, código de salida 1. La API devolvió 200 |
| Mismo check tras restaurar la aserción a 200 | Verde, código de salida 0 |
| Check rojo en el pull request | [CI #2 · fallo esperado al exigir HTTP 201](https://github.com/danielhhdev/harness-lab/actions/runs/46633466435) |
| Check verde tras restaurar el test | [CI #3 · correcto al volver a exigir HTTP 200](https://github.com/danielhhdev/harness-lab/actions/runs/46633737575) |

### Primera tarea de banco

Pide a una sesión nueva que añada `GET /version`, que devuelva la versión de `package.json` y tenga un test con `app.inject()`. Antes de lanzarla, guarda el commit inicial y la configuración del agente. Registra el tiempo, los intentos y el resultado del primer check para poder repetir la prueba más adelante.
