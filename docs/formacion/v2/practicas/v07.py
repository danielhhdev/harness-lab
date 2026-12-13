from factory import Factory, PLAN, Rejected, candidate
from tempfile import TemporaryDirectory
from pathlib import Path
from contextlib import closing
from unittest import TestCase

prueba = TestCase()


def transicion(f, evento, antes, despues, accion, gasto):
    assert f.get("cc")["state"] == antes
    valor = accion()
    estado = f.get("cc")
    assert estado["state"] == despues and estado["spent"] == gasto
    assert f.events("cc")[-1]["kind"] == evento
    print(evento, antes, "→", despues, "· intentos consumidos", gasto)
    return valor


def probar(f, escenario):
    limite = 1 if escenario == "rechazo" else 3
    f.receive("cc", "base-A", budget=limite)
    f.discover("cc", "discovery", ["redondeo"])
    with prueba.assertRaisesRegex(Rejected, "UNRESOLVED_REQUIREMENTS"):
        f.approve_spec("cc", "product-owner")
    transicion(f, "DISCOVERED", "DISCOVERED", "DISCOVERED",
               lambda: f.discover("cc", "discovery"), 0)
    f.approve_spec("cc", "product-owner")
    f.plan("cc", PLAN)
    token = f.claim("cc", "worker", 0)
    if escenario == "renovacion":
        otro = transicion(f, "LEASED", "RUNNING", "RUNNING",
                          lambda: f.claim("cc", "worker", 10), 2)
        with prueba.assertRaisesRegex(Rejected, "STALE_ATTEMPT"):
            f.submit("cc", "worker", token, 11, candidate())
        token = otro
    f.submit("cc", "worker", token, 11 if escenario == "renovacion" else 1, candidate())
    f.verify("cc", "verifier")
    if escenario == "rechazo":
        transicion(f, "CHANGES_REQUESTED", "REVIEW", "BLOCKED",
                   lambda: f.review("cc", "reviewer", False), 1)
        return
    if escenario == "politica":
        transicion(f, "POLICY_CHANGED", "REVIEW", "CANDIDATE",
                   lambda: f.change_policy("cc", "policy-admin", "v2"), 1)
        assert f.get("cc")["report"] is None and f.get("cc")["approval"] is None
        f.verify("cc", "verifier")
    f.review("cc", "reviewer", True)
    with prueba.assertRaisesRegex(Rejected, "BASE_CHANGED"):
        f.integrate("cc", "integrator", "base-B")
    primero = f.integrate("cc", "integrator", "base-A")
    assert primero == f.integrate("cc", "integrator", "base-A")
    assert sum(e["kind"] == "INTEGRATED" for e in f.events("cc")) == 1
    print("Integración simulada · dos peticiones, un único efecto local")


for caso in ["rechazo", "renovacion", "politica"]:
    print("Escenario", caso)
    with TemporaryDirectory() as d, closing(Factory(Path(d) / "estado.sqlite")) as db:
        probar(db, caso)
