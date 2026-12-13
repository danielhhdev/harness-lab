import math
from advanced_lab import aggregate, pass_metrics, SimulatedCrash
from test_advanced_lab import HarnessTests

independientes = (1 - 0.2 ** 3, 0.8 ** 3)
lote = pass_metrics(10, 8, 3)
for real, esperado in zip(independientes + lote, (0.992, 0.512, 1, 56/120)):
    assert math.isclose(real, esperado)
print("Al menos una / las tres · independientes", independientes, "· lote", lote)
for datos, esperado in [
    ([("PASS", 2), ("FAIL", 1), ("ERROR", 3)], 6),
    ([("FAIL", 1), ("ERROR", 3)], None)
]:
    r = aggregate([{"verdict": v, "cost": c} for v, c in datos])
    assert r["cost_per_accepted"] == esperado
    print("Contabilidad", r)

for punto, estado, efectos in [("before", "APPROVAL_REQUIRED", 0), ("after", "SUCCEEDED", 1)]:
    caso = HarnessTests()
    caso.setUp()
    try:
        caso.ready(budget=2, expires=10)
        with caso.assertRaises(SimulatedCrash):
            caso.h.run("t", 9, fault=punto)
        caso.restart()
        r = caso.h.run("t", 10)
        assert r == estado and caso.r.count() == efectos
        assert caso.h.get("t")["budget"] == 1
        print("Caída", punto, "· al vencer", r, "· efectos", efectos, "· saldo de intentos 1")
    finally:
        caso.tearDown()
