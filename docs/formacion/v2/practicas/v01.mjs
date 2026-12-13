import assert from 'node:assert/strict'
import { calcularSaldos } from '../../../../src/domain/saldos.ts'

const orden = ['Ana', 'Bea', 'Carlos']
for (const [pagador, importeCentimos, participantes, esperado] of [
  ['Ana', 1000, orden, [666, -333, -333]],
  ['Carlos', 1000, orden, [-334, -333, 667]],
  ['Ana', 1001, ['Ana', 'Bea'], [500, -500]],
  ['Ana', 1001, ['Bea', 'Ana'], [501, -501]],
]) {
  const saldo = calcularSaldos([{pagador, importeCentimos, participantes}])
  const nombres = orden.filter(nombre => participantes.includes(nombre))
  assert.equal(saldo.size, nombres.length)
  assert.deepEqual(nombres.map(nombre => saldo.get(nombre)), esperado)
  console.log(pagador, 'paga', importeCentimos, 'en orden', participantes.join(', '),
    '→', Object.fromEntries(nombres.map(n => [n, saldo.get(n)])))
}

// Un verificador que solo mira la suma admite los tres candidatos.
const correctos = [666, -333, -333]
for (const [saldos, debePasar] of [[correctos, true], [[0, 0, 0], false], [[-666, 333, 333], false]]) {
  assert.equal(saldos.reduce((a, b) => a + b, 0), 0)
  const coincide = saldos.every((valor, i) => valor === correctos[i])
  assert.equal(coincide, debePasar)
  console.log(saldos, '· conserva el total · contrato por nombre', coincide ? 'PASS' : 'FAIL')
}
