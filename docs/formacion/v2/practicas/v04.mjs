import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { evaluate, gate } from './harness.mjs'
import { good, policy } from './fixtures.mjs'

const root = resolve(process.argv[2] || '.')
const { checkLayers } = await import(pathToFileURL(join(root, 'tools/guards/layers.mjs')))
const folder = mkdtempSync(join(tmpdir(), 'capas-'))
try {
  mkdirSync(join(folder, 'src/domain'), { recursive: true })
  for (const [route, actual, objetivo] of [
    ['domain', 'PASS', 'PASS'],
    ['infra', 'VIOLATION', 'VIOLATION'],
    ['shared', 'PASS', 'VIOLATION']
  ]) {
    const s = good()
    const destino = 'src/' + route + '/b.ts'
    const origen = 'src/domain/saldo.ts'
    const spec = '../' + route + '/b.ts'
    const codigo = "import { b } from '" + spec + "'"
    mkdirSync(join(folder, 'src', route), {recursive: true})
    writeFileSync(join(folder, destino), 'export const b = 1')
    writeFileSync(join(folder, origen), codigo)
    s.files.find(f => f.path === origen).text = codigo
    s.files.push({ path: destino, text: 'export const b = 1' })
    s.edges = [{from: origen, to: destino}]
    const hallazgos = checkLayers(folder)
    assert.deepEqual(hallazgos, actual === 'PASS' ? [] : [
      { rule: 'G-LAYERS', file: origen, line: 1, specifier: spec }
    ])
    const informe = evaluate(s, policy)
    assert.equal(gate(informe, s.revision), objetivo)
    const capas = informe.results.find(r => r.id === 'G-LAYERS')
    assert.equal(capas.status, objetivo)
    if (objetivo === 'VIOLATION') assert.equal(capas.findings[0].code, 'forbidden-edge')
    console.log('domain →', route, '· repositorio', actual, '· anexo', objetivo)
  }
} finally {
  rmSync(folder, {recursive: true, force: true})
}

for (const [modo, codigo, esperado] of [
  ['good', 0, 'PASS'], ['bad', 1, 'VIOLATION'], ['missing', 2, 'ERROR']
]) {
  const r = spawnSync(process.execPath, ['demo.mjs', modo], {encoding: 'utf8', timeout: 5000})
  assert.equal(r.status, codigo, r.error?.message || r.stderr)
  assert.equal(JSON.parse(r.stdout).status, esperado)
  console.log(modo, codigo, esperado)
}
