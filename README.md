# Cuentas claras

API de gastos compartidos y laboratorio para construir un harness de agente y uno de repositorio.

## Fase 0

Con Node 24, instala las dependencias y ejecuta el check que usa GitHub Actions:

```sh
npm ci
npm run check
```

El comando ejecuta lint, comprobación de tipos, tests y el runner de guardas. Las guardas empiezan en la fase 1.

Para arrancar la API, ejecuta `npm run dev` y abre `http://127.0.0.1:3000/salud`. La respuesta es `{"ok":true}`.

Las instrucciones para el agente están en [AGENTS.md](AGENTS.md). Registra las pruebas del laboratorio en [LAB.md](LAB.md).

La [guía del laboratorio](docs/guia-del-laboratorio.md) explica qué se construye en cada fase, por qué y cómo se comprueba.
