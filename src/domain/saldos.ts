type Miembro = string

export interface Grupo {
  readonly id: string
  readonly miembros: readonly Miembro[]
}

export interface Gasto {
  readonly pagador: Miembro
  readonly importeCentimos: number
  readonly participantes: readonly Miembro[]
}

// Un saldo positivo es dinero a cobrar. Los participantes se indican en orden de reparto.
export function calcularSaldos(gastos: readonly Gasto[]): Map<Miembro, number> {
  const saldos = new Map<Miembro, number>()

  function acumular(miembro: Miembro, variacion: number) {
    const saldo = (saldos.get(miembro) ?? 0) + variacion
    if (!Number.isSafeInteger(saldo)) throw new RangeError('Saldo fuera del rango de céntimos seguros')
    saldos.set(miembro, saldo)
  }

  for (const { pagador, importeCentimos, participantes } of gastos) {
    if (!Number.isSafeInteger(importeCentimos) || importeCentimos < 0) {
      throw new RangeError('El importe debe ser un entero seguro de céntimos, mayor o igual a cero')
    }
    const cantidad = participantes.length
    if (cantidad === 0 || new Set(participantes).size !== cantidad) {
      throw new RangeError('Se requiere al menos un participante y cada uno debe aparecer una sola vez')
    }

    const resto = importeCentimos % cantidad
    const base = (importeCentimos - resto) / cantidad
    let creditoPagador = importeCentimos
    participantes.forEach((miembro, indice) => {
      const cuota = base + (indice < resto ? 1 : 0)
      if (miembro === pagador) creditoPagador -= cuota
      else acumular(miembro, -cuota)
    })
    acumular(pagador, creditoPagador)
  }

  return saldos
}
