# Diario del laboratorio

## Fase 0 · Arranque

| Prueba | Resultado |
| --- | --- |
| Instalación limpia con `npm ci --offline` en Windows y Node 24 | Correcta con la caché local |
| `npm run check` con el test de `GET /salud` esperando 200 | Verde, código de salida 0 |
| Mismo check con el test esperando 201 | Rojo, código de salida 1. La API devolvió 200 |
| Mismo check tras restaurar la aserción a 200 | Verde, código de salida 0 |
| Check rojo en el pull request | Pendiente. Añadir enlace a la ejecución de GitHub Actions |
| Check verde tras restaurar el test | Pendiente. Añadir enlace a la ejecución de GitHub Actions |

### Primera tarea de banco

Pide a una sesión nueva que añada `GET /version`, que devuelva la versión de `package.json` y tenga un test con `app.inject()`. Antes de lanzarla, guarda el commit inicial y la configuración del agente. Registra el tiempo, los intentos y el resultado del primer check para poder repetir la prueba más adelante.
