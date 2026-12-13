from mini_harness import FakeModel, State, run, write

for turns, expected in [(1, "budget_exhausted"), (2, "succeeded")]:
    model = FakeModel([write("result.md", "OK"), {"type": "final"}])
    r = run("Guardar resultado", model, max_turns=turns)
    print(turns, "turno(s)", r["files"], r["status"])
    assert r["status"] == expected and r["calls"] == 1

state = State()
first = run("Guardar resultado", FakeModel([write("result.md", "OK")]), state, max_turns=1)
resumed = run("Guardar resultado", FakeModel([{"type": "final"}]), state, max_turns=2)
assert first["calls"] == resumed["calls"] == 1
assert resumed["status"] == "succeeded" and resumed["turns"] == 2
print("Continuación en memoria · 2 turnos acumulados · 1 escritura")
