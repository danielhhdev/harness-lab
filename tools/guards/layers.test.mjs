import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'
import { checkLayers } from './layers.mjs'

const good = fileURLToPath(new URL('./fixtures/g-layers/good/', import.meta.url))
const bad = fileURLToPath(new URL('./fixtures/g-layers/bad/', import.meta.url))

test('G-LAYERS acepta un import dentro del dominio', () => {
  expect(checkLayers(good)).toEqual([])
})

test('G-LAYERS identifica la dependencia del dominio hacia infraestructura', () => {
  expect(checkLayers(bad)).toEqual([
    { rule: 'G-LAYERS', file: 'src/domain/saldos.ts', line: 3, specifier: '../infra/db.ts' },
  ])
})
