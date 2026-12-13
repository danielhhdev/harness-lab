import assert from 'node:assert/strict'
import { calcularSaldos } from '../../../../src/domain/saldos.ts'

const opciones = process.argv.slice(2)
if (opciones.length > 1 || opciones.some(x => x !== '--referencia')) {
  throw new Error('Uso: node docs/formacion/v2/reto/verificar.mjs [--referencia]')
}
const referencia = opciones.includes('--referencia')
const { cuotas } = referencia ? await import('./referencia.mjs') : await import('./propuesta.mjs')
console.log(referencia ? 'Solución de referencia' : 'Propuesta del alumno')
const tres = Object.freeze(['Ana', 'Bea', 'Carlos'])
const dos = Object.freeze(['Ana', 'Bea'])

function probar(importe, orden, porcentajes, esperado) {
  const partes = cuotas(importe, orden, porcentajes && Object.freeze(porcentajes))
  assert.deepEqual(partes, esperado)
  assert.equal(partes.reduce((a, b) => a + b, 0), importe)
}

// Estos casos discriminan entre políticas que conservan el mismo total.
probar(0, tres, [50, 30, 20], [0, 0, 0])
probar(1, tres, [0, 50, 50], [0, 1, 0])
probar(2, tres, [34, 33, 33], [2, 0, 0])
probar(1000, tres, [50, 30, 20], [500, 300, 200])
probar(1001, tres, [50, 30, 20], [501, 300, 200])
probar(Number.MAX_SAFE_INTEGER, dos, [67, 33], [6034823500676464, 2972375754064527])
console.log('PASS · porcentajes, residuo, cero y precisión')

for (const entrada of [
  [-1, dos], [2.5, dos], [Number.MAX_SAFE_INTEGER + 1, dos],
  [5, []], [5, ['Ana', 'Ana']], [5, dos, [100]], [5, dos, null],
  [5, dos, [20, 79]], [5, dos, [99, 2]], [5, dos, [100, -1]],
  [5, tres, [70, -5, 35]], [5, dos, [33.5, 66.5]], [5, dos, [100, ,]]
]) assert.throws(() => cuotas(...entrada), RangeError)
console.log('PASS · entradas inválidas')

// Para el reparto histórico, compara por nombre con el dominio actual.
for (const orden of [dos, tres, [...tres].reverse()]) {
  for (const importeCentimos of [0, 1, 2, 5, 1000, 1001, Number.MAX_SAFE_INTEGER]) {
    for (const pagador of [...orden, 'Otra persona']) {
      const partes = cuotas(importeCentimos, orden)
      assert.equal(partes.length, orden.length)
      const reales = calcularSaldos([{pagador, importeCentimos, participantes: orden}])
      for (const [i, nombre] of orden.entries()) {
        const saldo = (pagador === nombre ? importeCentimos : 0) - partes[i]
        assert.equal(saldo, reales.get(nombre), nombre)
      }
    }
  }
}
console.log('PASS · compatibilidad con el reparto igual por nombre y pagador')
