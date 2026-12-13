# Evidencias de ejecución

[Resumen](README.md) · [Bloques y líneas](bloques.csv)

Entorno local aislado con Node 24.24.0, Python 3.12.16 y Git 2.56.1. Los programas se extrajeron de los bloques del Markdown a directorios temporales por volumen, conservando el contenido entre delimitadores y los nombres que indica cada guía. Para V05–V07 se descomprimió cada ZIP por separado. Los comandos se ejecutan desde la carpeta que contiene los archivos de ese ejercicio.

## Resultados

| Origen | Pasos reproducibles | Observación |
|---|---|---|
| Cuentas claras | `npm ci`, después `npm run check` | Lint y tipos correctos. Cuatro archivos de tests, 13 casos, G-LAYERS sin infracciones. La propiedad genera 1000 entradas en un test. |
| V01 | Recalcular costes y criterios C1–C3 | Sin suite propia. Un pseudocódigo y dos JSON, además de diagramas. |
| V02 L1143 | `python mini_harness.py` | 5 escenarios con assert, sin optimización de Python. El script imprime «5 pruebas superadas». |
| V03 L1201 y L1342 | `python orchestrator.py` y `python -m unittest` | 10 pruebas. A y B pasan. C falla y después pasa. Cuatro intentos. |
| V04 L1610, L1812, L1873 y L2003 | `node --test harness.test.mjs`, después `node demo.mjs good`, `node demo.mjs bad` y `node demo.mjs missing` | 27 pruebas. Los códigos 0, 1 y 2 corresponden respectivamente a PASS, VIOLATION y ERROR. Los dos últimos son resultados esperados. |
| V05 ZIP y Markdown | `python -m unittest -v test_advanced_lab`. Ejecutar también el bloque B.6 junto a advanced_lab.py. | 30 pruebas. A registra 2/5, coste 7 y coste por éxito 3,50. B registra 4/5, coste 8 y coste por éxito 2. El estimador da 1 y 0,4667. |
| V06 ZIP y Markdown | `python -m unittest -v` y `python selection_lab.py` | 25 pruebas. Acepta local y descarta cheap por falta de capacidad. |
| V07 ZIP | `python -m unittest -v` y `python factory.py` | 34 pruebas. El primer candidato falla el contrato. El segundo termina en DONE con 2 intentos, 12 eventos y una integración local. |

Total didáctico de **131 casos diferentes**. Se cuentan cinco escenarios con aserciones y 126 pruebas de las otras cinco suites. V05 y V06 se ejecutaron desde las dos representaciones y se contabilizan una vez. Los 13 casos de la aplicación se informan aparte.

## Ensayos adicionales

### 1 · El resultado puede existir antes del cierre

Ejecutar junto a mini_harness.py.

```python
from mini_harness import FakeModel, run, write

for turns in (1, 2):
    r = run("Crear resultado", FakeModel([write("result.md", "OK")]), max_turns=turns)
    print(turns, r["files"], r["status"])
```

Ambas ejecuciones escribieron OK. Solo la segunda llegó a succeeded. En la primera se obtuvo budget_exhausted. El modelo simulado propone final al agotarse la secuencia.

Para el hook de V02 se copió el bloque JavaScript en un directorio temporal con un script npm check ficticio. Con éxito devolvió 0. Con fallo inicial devolvió 2. Con fallo y stop_hook_active verdadero devolvió 0 para detener el bucle. Al escribir en stdout un diagnóstico de prueba y recibir además un aviso de npm en stderr, se perdió el diagnóstico en la realimentación. El resultado depende de que ambos flujos tengan texto. No se invocó Claude Code.

### 2 · Contrato del orquestador

```python
from orchestrator import demo_plan, run, reader, builder, verifier

for budget in (3, 4, 3.5):
    results, _, spent = run(demo_plan(), {"reader": reader, "builder": builder},
                            verifier, budget)
    print(budget, spent, results["C"].status)
```

Observado 3 → 3 y BLOCKED, 4 → 4 y PASS, 3.5 → 4 y PASS. El último ensayo está deliberadamente fuera del tipo anotado. En validate_plan se comprobó además que B con dependencias (A, A) da el mismo orden que (A). Esta diferencia frente a validate_dag de V07 es una oportunidad para definir un contrato de entrada común.

### 3 · Dos ramas correctas por separado

En un Git temporal se crearon dos worktrees desde el mismo commit. El fichero de datos exportaba [1, 2] y la función suma utilizaba reduce sobre toda la lista. La prueba exigía que suma coincidiera con el total de la lista según un cálculo independiente para el comportamiento modificado.

| Momento | Datos | Función | Resultado |
|---|---|---|---|
| T1 | [1, 2, 3] | reduce | Pasa con 6 |
| T2 | [1, 2] | Solo suma los dos primeros | Pasa con 3 |
| Unión sin conflicto textual | [1, 2, 3] | Solo suma los dos primeros | Falla con 3 frente a 6 |

Las dos ramas pasaron por separado y se fusionaron sin conflicto textual dentro de ese Git temporal. La aserción conjunta detectó el fallo. El ejemplo enseña por qué conviene probar el candidato integrado. Como ampliación, fijar un caso de tres entradas desde el principio para no compartir la misma fórmula entre implementación y oráculo.

### 4 · Una misma guarda en dos etapas de madurez

En un directorio temporal se usó checkLayers del repositorio con un archivo en src/domain que importaba una ruta relativa. Hacia infra notificó la regla y la línea. Hacia shared devolvió lista vacía. Al añadir la arista resuelta hacia shared al snapshot good del anexo A de V04, el motor devolvió forbidden-edge. Los dos ejemplos delimitan políticas diferentes.

En el dominio real, con los mismos tres participantes y 1000 céntimos, Ana pagadora dio +666, −333, −333 por orden de nombre. Carlos pagador dio −334, −333, +667. Para cero se observaron tres saldos cero. Se probó la función en memoria sin editar el repositorio.

### 5 · Caducidad y presupuesto

Con vencimiento 10, en tres instancias independientes del simulador de V05, se probó publicar en 9, 10 y 11. En 9 hubo un efecto y SUCCEEDED. En 10 y 11 hubo cero efectos y APPROVAL_REQUIRED. En el anexo de V04 la excepción por fecha utiliza una comparación inclusiva del día. Son dominios temporales distintos. Especificar siempre si se compara un día incluido o un instante de expiración.

En V06 se llamó dos veces al mismo backend elegible con máximo de 20 y presupuesto por tarea de 25. Ambas devolvieron ACCEPTED. La suma de los máximos es 40. El selector no conoce el límite compartido hipotético de 30. No se midió coste real ni se simuló concurrencia en esta comprobación.

### 6 · Contrato MCP

Se analizaron el bloque HTTP y el JSON de V06, comprobando presencia de los dos tipos Accept, coincidencia de versión entre cabecera y cuerpo, objeto de capacidades y concordancia de método y nombre. El original incumplió las tres primeras condiciones. La corrección de [V06](06.md) satisfizo estas cinco comprobaciones. Al cambiar únicamente la cabecera de versión a 2025-11-25 se volvió a detectar la discrepancia. Es una verificación de campos en memoria. No certifica interoperabilidad de red, negociación o identidad.

### 7 · Estados implementados sin arista en la figura 27

Ejecutar desde el directorio descomprimido de V07. El ejemplo utiliza las funciones que ya preparan los datos en su suite.

```python
from test_factory import FactoryTests

for event in ("review", "policy", "lease", "discovery"):
    x = FactoryTests()
    x.setUp()
    try:
        f = x.f
        if event == "discovery":
            f.receive("w", "base-A")
            f.discover("w", "discovery", ["Q"])
            before = f.get("w")["state"]
            f.discover("w", "discovery")
        elif event == "lease":
            x.planned()
            f.claim("w", "worker", 0)
            before = f.get("w")["state"]
            f.claim("w", "worker", 10)
        else:
            x.submitted(budget=1)
            f.verify("w", "verifier")
            before = f.get("w")["state"]
            if event == "review":
                f.review("w", "reviewer", False)
            else:
                f.change_policy("w", "policy-admin", "v2")
        print(event, before, f.get("w")["state"])
    finally:
        x.tearDown()
```

| Evento | Origen | Destino observado |
|---|---|---|
| Rechazo cuando se consumió el único intento | REVIEW | BLOCKED |
| Cambio de política a v2 | REVIEW | CANDIDATE |
| Segunda concesión tras expirar la primera | RUNNING | RUNNING |
| Nueva ronda al resolver la duda Q | DISCOVERED | DISCOVERED |

La figura ya refleja READY → CANDIDATE. La actividad no debe consistir solo en dibujar más flechas. El alumno debe explicar por qué la evidencia anterior se invalida y por qué el token del worker antiguo deja de servir.

## Qué queda fuera

No se usaron modelos reales, tokens de proveedores ni entornos de empresa. No se cambiaron políticas, checks ni protecciones de GitHub. No se desplegaron stacks de terceros ni se tomaron ejemplos conceptuales como programas listos para ejecutar. La comprobación de JSON, TOML y YAML fue sintáctica, incluida la cabecera interior de SKILL.md. En Python se distingue el análisis del árbol sintáctico de la ejecución efectiva.
