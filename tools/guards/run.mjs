import { fileURLToPath } from 'node:url'
import { checkLayers, id } from './layers.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const violations = checkLayers(root)

for (const { rule, file, line, specifier } of violations) {
  console.error(`${rule} ${file}:${line} — "${specifier}" apunta a src/infra/. El dominio debe recibir esos datos desde fuera.`)
}

if (violations.length > 0) {
  process.exitCode = 1
} else {
  console.log(`${id}: sin infracciones.`)
}
