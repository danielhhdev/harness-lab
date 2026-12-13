"""Cinco condiciones de un ejemplo local. No es un cliente ni un validador general de MCP."""
import json
from pathlib import Path
from copy import deepcopy
from test_selection_lab import SelectionTests
from selection_lab import choose, execute, ExactVerifier

VERSION = "io.modelcontextprotocol/protocolVersion"
CAPS = "io.modelcontextprotocol/clientCapabilities"


def comprobar(peticion):
    h = peticion["headers"]
    body = peticion["body"]
    params = body["params"]
    meta = params.get("_meta", {})
    tipos = {v.strip() for v in h.get("Accept", "").split(",")}
    reglas = {
        "Accept": {"application/json", "text/event-stream"} <= tipos,
        "version": h.get("MCP-Protocol-Version") == meta.get(VERSION) == "2026-07-28",
        "capacidades": isinstance(meta.get(CAPS), dict),
        "metodo": h.get("Mcp-Method") == body["method"] == "tools/call",
        "nombre": h.get("Mcp-Name") == params["name"] == "get_issue",
    }
    return {nombre for nombre, valida in reglas.items() if not valida}


correcta = json.loads(Path("v06.json").read_text(encoding="utf-8"))
assert not comprobar(correcta)
version_distinta = deepcopy(correcta)
version_distinta["body"]["params"]["_meta"][VERSION] = "2025-11-25"
assert comprobar(version_distinta) == {"version"}
for clave, problema in [(CAPS, "capacidades"), (VERSION, "version")]:
    sin_campo = deepcopy(correcta)
    del sin_campo["body"]["params"]["_meta"][clave]
    assert comprobar(sin_campo) == {problema}
parcial = deepcopy(correcta)
del parcial["headers"]["Accept"]
for campo in [VERSION, CAPS]:
    del parcial["body"]["params"]["_meta"][campo]
assert comprobar(parcial) == {"Accept", "version", "capacidades"}
print("Mensaje incompleto", sorted(comprobar(parcial)))
for clave, cambio, problema in [
    ("MCP-Protocol-Version", "2025-11-25", "version"),
    ("Mcp-Name", "otra", "nombre"),
    ("Mcp-Method", "tools/list", "metodo"),
    ("Accept", "application/json", "Accept"),
]:
    mal = deepcopy(correcta)
    mal["headers"][clave] = cambio
    assert comprobar(mal) == {problema}
    print("Cambio detectado en", clave)
print("Cinco condiciones del mensaje corregido · PASS")

# Una reserva local secuencial, sin llamadas de red.
x = SelectionTests()
x.setUp()
valido = x.backend()
incompatible = x.backend(name="barato", capabilities=frozenset(), quality_score=100, max_cost_cents=1)
saldo = 30
for turno in (1, 2):
    ganador = choose(x.task, [incompatible, valido])
    assert ganador is valido
    reserva = ganador.spec.max_cost_cents
    if saldo < reserva:
        print("Intento", turno, "· sin reserva · disponible", saldo)
        continue
    saldo -= reserva
    r = execute(x.task, [ganador], ExactVerifier())
    print("Intento", turno, "·", r["status"], "· reserva", reserva)
assert saldo == 10 and valido.calls == 1 and incompatible.calls == 0
