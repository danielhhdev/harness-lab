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

El 1 de diciembre de 2026 se pidió a una sesión nueva de Codex que añadiera `GET /version` con un test de `app.inject()`. La tarea partió de `811fd46`, con las instrucciones de `AGENTS.md` y el check de la fase 0.

| Dato | Resultado |
| --- | --- |
| Entrega | HTTP 200 con `{"version":"0.1.0"}`, leída de `package.json`. El PR añadió la ruta en `src/app.ts` y su test en `test/version.test.ts`. [PR #2](https://github.com/danielhhdev/harness-lab/pull/2) |
| Primer check local | Verde al primer intento. `npm ci` y `npm run check` terminaron correctamente con Node 24.22.1. Pasaron el lint, la comprobación de tipos y los dos tests HTTP. El runner terminó correctamente con el registro de guardas vacío. |
| Primer check del PR | Verde. [CI #7](https://github.com/danielhhdev/harness-lab/actions/runs/46636762952) |
| Tiempo e intentos | 2 min 15 s. Completada al primer intento. |

## Fase 1 · Dominio y primeras guardas

| Prueba | Resultado |
| --- | --- |
| `G-LAYERS` sobre el caso válido | Aceptó un import dentro del dominio y el comentario que mostraba un import prohibido. |
| `G-LAYERS` sobre el caso inválido | Identificó la regla, `src/domain/saldos.ts:3` y el import `../infra/db.ts`. |
| `npm run check` con el caso inválido copiado temporalmente a `src/` | Rojo, código 1. Pasaron lint, tipos y tests. El runner rechazó el import. |
| Mismo check tras retirar el caso de `src/` | Verde, código 0, con cuatro tests aprobados. |
| GitHub Actions con el caso inválido | Rojo por `G-LAYERS`. Los cuatro tests pasaron y el runner señaló `src/domain/saldos.ts:3` y `../infra/db.ts`. [CI #12](https://github.com/danielhhdev/harness-lab/actions/runs/46677459102) |
| GitHub Actions tras retirar el caso | Verde. El árbol de archivos volvió al estado anterior a la prueba. [CI #13](https://github.com/danielhhdev/harness-lab/actions/runs/46677655923) |
