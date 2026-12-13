"""Añade validación al orquestador del manual sin sustituir el original."""
from dataclasses import replace
from unittest.mock import Mock
from orchestrator import builder, demo_plan, reader, run, verifier


def ejecutar(plan, workers, presupuesto):
    if type(presupuesto) is not int or presupuesto < 0:
        raise ValueError("presupuesto")
    for tarea in plan:
        if type(tarea.max_attempts) is not int or tarea.max_attempts < 1:
            raise ValueError("intentos")
        if len(set(tarea.deps)) != len(tarea.deps):
            raise ValueError("dependencia repetida")
    return run(plan, workers, verifier, presupuesto)


def exigir_rechazo(plan, presupuesto, causa):
    worker = Mock()
    try:
        ejecutar(plan, {"reader": worker, "builder": worker}, presupuesto)
    except ValueError as exc:
        assert str(exc) == causa
        worker.assert_not_called()
    else:
        raise AssertionError(f"Se esperaba rechazo por {causa}")


if __name__ == "__main__":
    for limite in [3.5, True, -1]:
        exigir_rechazo(demo_plan(), limite, "presupuesto")
    for n in [1.5, False, 0, -1]:
        plan = list(demo_plan())
        plan[0] = replace(plan[0], max_attempts=n)
        exigir_rechazo(plan, 4, "intentos")
    plan = list(demo_plan())
    plan[-1] = replace(plan[-1], deps=("A", "B", "A"))
    exigir_rechazo(plan, 4, "dependencia repetida")
    print("Ocho entradas inválidas rechazadas antes de llamar a un worker.")
    for limite, estado in [(0, "BLOCKED"), (3, "BLOCKED"), (4, "PASS")]:
        r, eventos, coste = ejecutar(demo_plan(), {"reader": reader, "builder": builder}, limite)
        assert coste == limite and r["C"].status == estado
        print("Presupuesto", limite, "·", r["C"], "·", eventos)

    # Dos ramas cambian archivos distintos. La composición altera el contrato.
    datos_base, datos_t1 = [1, 2], [1, 2, 3]
    def sumar_t2(xs):
        return xs[0] + xs[1]
    assert sum(datos_t1) == 6 and sumar_t2(datos_base) == 3
    assert sumar_t2(datos_t1) == 3 and sumar_t2(datos_t1) != 6
    print("Ramas aisladas PASS · unión FAIL (3 frente a 6) · suma completa", sum(datos_t1))
