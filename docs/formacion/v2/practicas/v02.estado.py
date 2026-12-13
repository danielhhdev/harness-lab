"""Prueba opcional de la unidad 03. Ejecutar en la copia exportada del alumno."""
from unittest import TestCase, main

from mini_harness import FakeModel, State, dispatch, run


class EstadoTests(TestCase):
    def test_consulta_con_y_sin_archivo(self):
        for datos in [{}, {"result.md": ""}, {"otra.md": "OK"}]:
            with self.subTest(datos=datos):
                state = State(files=dict(datos))
                self.assertEqual(dispatch(state, "get_status", {}), {"exists": "result.md" in datos})
                self.assertEqual(state.files, datos)

    def test_rechaza_argumentos(self):
        for args in [None, {"path": "result.md"}, []]:
            with self.subTest(args=args):
                state = State()
                self.assertEqual(dispatch(state, "get_status", args), {"status": "invalid_arguments"})
                self.assertEqual(state.files, {})

    def test_traza_y_permiso_original(self):
        state = State(files={"result.md": "OK"})
        model = FakeModel([{"type": "tool", "name": "get_status", "args": {}}, {"type": "final"}])
        r = run("Consultar", model, state, max_calls=1, max_turns=2)
        self.assertEqual((r["status"], r["turns"], r["calls"]), ("succeeded", 2, 1))
        self.assertEqual(r["events"], [{"type": "tool_result", "callId": 1,
                                       "name": "get_status", "result": {"exists": True}}])
        self.assertEqual(dispatch(state, "read_note", {"path": "otra.md"}), {"status": "denied"})
        self.assertEqual(state.files, {"result.md": "OK"})


if __name__ == "__main__":
    main(verbosity=2)
