// Simulación del evento Stop. No instala hooks ni lanza comandos del alumno.
import assert from 'node:assert/strict'

function decidirFin(resultado, reparacionActiva) {
  const { status, error, signal, stdout, stderr } = resultado
  if (status === 0 && !error && !signal) return { salida: 0, veredicto: 'PASS' }
  const infraestructura = Boolean(error || signal || status == null)
  const causa = error?.code === 'ETIMEDOUT' ? 'plazo agotado'
    : error?.code || signal || (status == null ? 'sin estado' : 'check fallido')
  // Las dos salidas son ficticias. En un entorno real, filtrar datos sensibles antes de mostrarlos.
  const resumen = ['stdout', 'stderr'].map((canal, i) => {
    const texto = String([stdout, stderr][i] ?? '').trim().slice(-1000)
    return texto ? canal + ' · ' + texto : ''
  }).filter(Boolean).join('\n')
  return {
    salida: reparacionActiva || infraestructura ? 0 : 2,
    veredicto: infraestructura ? 'ERROR' : 'FAIL',
    diagnostico: [causa, resumen].filter(Boolean).join('\n')
  }
}

const rojo = { status: 1, stdout: 'Se esperaban 666 céntimos', stderr: 'Aviso de npm' }
const escenarios = [
  [{ status: 0 }, false, 0, 'PASS'],
  [rojo, false, 2, 'FAIL'],
  [rojo, true, 0, 'FAIL'],
  [{ status: null, error: { code: 'ETIMEDOUT' } }, false, 0, 'ERROR'],
  [{ status: null, error: { code: 'ENOENT' } }, false, 0, 'ERROR']
]
for (const [resultado, activa, salida, veredicto] of escenarios) {
  const r = decidirFin(resultado, activa)
  assert.equal(r.salida, salida)
  assert.equal(r.veredicto, veredicto)
  if (resultado === rojo) {
    assert.match(r.diagnostico, /666/)
    assert.match(r.diagnostico, /Aviso de npm/)
  }
  if (resultado.error?.code === 'ETIMEDOUT') assert.match(r.diagnostico, /plazo agotado/)
  console.log('Stop simulado', r)
}
