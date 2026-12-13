// Solución para contrastar después de intentar el reto.
export function cuotas(importeCentimos, participantes, porcentajes) {
  if (!Number.isSafeInteger(importeCentimos) || importeCentimos < 0) {
    throw new RangeError('Importe fuera de contrato')
  }
  const n = participantes.length
  if (n === 0 || new Set(participantes).size !== n) {
    throw new RangeError('Se necesitan participantes distintos')
  }
  if (porcentajes === undefined) {
    const resto = importeCentimos % n
    const base = (importeCentimos - resto) / n
    return participantes.map((_, i) => base + Number(i < resto))
  }

  if (!Array.isArray(porcentajes) || porcentajes.length !== n) {
    throw new RangeError('Se necesita un porcentaje por persona')
  }
  let suma = 0
  for (const p of porcentajes) {
    if (!Number.isInteger(p) || p < 0 || p > 100) throw new RangeError('Porcentaje inválido')
    suma += p
  }
  if (suma !== 100) throw new RangeError('La suma de los porcentajes debe ser 100')

  const partes = porcentajes.map(p => Number(BigInt(importeCentimos) * BigInt(p) / 100n))
  const resto = importeCentimos - partes.reduce((a, b) => a + b, 0)
  partes[porcentajes.findIndex(p => p > 0)] += resto
  return partes
}
