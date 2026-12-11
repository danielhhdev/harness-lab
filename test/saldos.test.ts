import fc from 'fast-check'
import { expect, test } from 'vitest'
import { calcularSaldos, type Grupo } from '../src/domain/saldos.ts'

const grupo: Grupo = { id: 'viaje', miembros: ['Ana', 'Bea', 'Carlos'] }

test('el primer participante asume el céntimo sobrante de 1.000 entre tres', () => {
  const saldos = calcularSaldos([{ pagador: 'Ana', importeCentimos: 1000, participantes: grupo.miembros }])
  expect(Object.fromEntries(saldos)).toEqual({ Ana: 666, Bea: -333, Carlos: -333 })
})

test('acumula gastos con distintos pagadores, subconjuntos y varios céntimos sobrantes', () => {
  const saldos = calcularSaldos([
    { pagador: 'Carlos', importeCentimos: 5, participantes: ['Bea', 'Ana', 'Carlos'] },
    { pagador: 'Ana', importeCentimos: 4, participantes: ['Bea'] },
  ])
  expect(Object.fromEntries(saldos)).toEqual({ Ana: 2, Bea: -6, Carlos: 4 })
})

test('sin gastos no hay saldos', () => {
  expect(calcularSaldos([]).size).toBe(0)
})

test.each([-1, 1.5, Number.MAX_SAFE_INTEGER + 1])('rechaza un importe inválido de %s', importeCentimos => {
  expect(() => calcularSaldos([{ pagador: 'Ana', importeCentimos, participantes: grupo.miembros }])).toThrow(RangeError)
})

test.each([{ participantes: [] }, { participantes: ['Ana', 'Ana'] }])('rechaza un reparto inválido', ({ participantes }) => {
  expect(() => calcularSaldos([{ pagador: 'Ana', importeCentimos: 10, participantes }])).toThrow(RangeError)
})

test('en 1.000 listas de gastos los saldos son enteros y suman cero', () => {
  const miembro = fc.integer({ min: 1, max: 10 }).map(String)
  const gasto = fc.record({
    pagador: miembro,
    importeCentimos: fc.integer({ min: 0, max: 1_000_000 }),
    participantes: fc.uniqueArray(miembro, { minLength: 1, maxLength: 10 }),
  })

  fc.assert(fc.property(fc.array(gasto, { minLength: 1 }), gastos => {
    const saldos = [...calcularSaldos(gastos).values()]
    expect(saldos.every(Number.isSafeInteger)).toBe(true)
    expect(saldos.reduce((total, saldo) => total + saldo, 0)).toBe(0)
  }), { numRuns: 1000 })
})
