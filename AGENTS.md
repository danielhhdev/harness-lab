# Cuentas claras

Laboratorio para construir un harness de agente y uno de repositorio.
La API reparte gastos compartidos. El alcance actual empieza por `GET /salud`.

- Usa la versión de Node en `.node-version` e instala con `npm ci`.
- `src/app.ts` construye la API. `src/main.ts` inicia el servidor local.
- Añade pruebas HTTP en `test/` con `app.inject()`.
- Antes de entregar, ejecuta `npm run check` e informa del resultado.
- Conserva las comprobaciones existentes al corregir un fallo. Los cambios al harness requieren una tarea que los solicite.
- Entrega en una rama de trabajo y por pull request.
