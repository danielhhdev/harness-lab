# Prácticas locales · Guía de ejecución

[Itinerario](../../README.md) · [Primera unidad](../01.md) · [Defensa final](../reto/README.md)

Descarga o usa una copia de la rama que contiene esta página. Ejecuta las órdenes desde la raíz de harness-lab. El primer ejercicio y el reto solo necesitan Node 24. Para la serie completa usa además Python 3.10+ con sqlite3, y ejecuta npm ci antes del volumen 4. En Windows, si el comando python no está configurado, usa py -3 con una versión compatible. No se necesitan paquetes de pip ni claves de modelos.

```sh
node --version
python --version
npm ci
npm run check
```

## Ejecutar una práctica

| Unidad | Orden | Qué observar |
|---|---|---|
| [01](../01.md) | `python docs/formacion/v2/lab.py 1` | Tres respuestas conservan el total y solo una es correcta. También puedes usar directamente `node docs/formacion/v2/practicas/v01.mjs`. |
| [02](../02.md) y [03](../03.md) | `python docs/formacion/v2/lab.py 2` | Mini-harness de la edición 2.0, dos límites de turnos, continuación y decisiones sobre Stop. |
| [04](../04.md) | `python docs/formacion/v2/lab.py 4` | Guardas del anexo y de la aplicación sobre dependencias equivalentes. |
| [05](../05.md) | `python docs/formacion/v2/lab.py 3` | DAG, rechazo de presupuestos inválidos y conflicto semántico simulado. |
| [06](../06.md) | `python docs/formacion/v2/lab.py 5` | Dos caídas, contabilidad de errores y métricas de éxito. |
| [07](../07.md) | `python docs/formacion/v2/lab.py 6` | Contrato del mensaje MCP y reserva de presupuesto secuencial. |
| [08](../08.md) | `python docs/formacion/v2/lab.py 7` | Transiciones de las figuras 27a y 27b y una única integración local. |

Ejecuta `python docs/formacion/v2/lab.py todos` para comprobar los siete volúmenes en el orden de estudio. La unidad 03 comparte el laboratorio con la 02. La defensa final es independiente y la propuesta inicial está sin resolver.

## Modificar una práctica en tu copia

Para los volúmenes del 2 al 7, exporta a una carpeta nueva. Así puedes editar tu solución sin alterar los manuales. Ejemplo para el volumen 3.

```sh
python docs/formacion/v2/lab.py 3 --exportar ../practica-plan
cd ../practica-plan
python -m unittest -v
python v03.py
```

La orden normal del lanzador prepara una copia nueva cada vez. **Para ver tus propias modificaciones**, ejecuta los archivos exportados desde su carpeta. V02 utiliza `python mini_harness.py`, `python v02.py` y `node v02.mjs`. Para comprobar la ampliación opcional get_status de la unidad 03 usa `python v02.estado.py` en la copia exportada. Antes de implementarla, esa prueba falla deliberadamente. V04 utiliza `node --test harness.test.mjs` y `node v04.mjs /ruta/a/harness-lab`, donde el último argumento debe apuntar a la raíz del proyecto con sus dependencias instaladas. Para V05–V07 usa `python -m unittest -v` seguido de `python v05.py`, `python v06.py` o `python v07.py`. Mantén las aserciones habilitadas al ejecutar manualmente.

## Cómo interpretar las salidas

Los rechazos deliberados se muestran como FAIL, ERROR, VIOLATION o BLOCKED. El lanzador termina con código cero únicamente si las prácticas solicitadas detectan lo previsto. Ante una discrepancia se interrumpe con un código no nulo. La orden del repositorio `npm run check` comprueba la aplicación y sus guardas. La formación se comprueba por separado.

- **No aparece @babel/parser**. Comprueba que has ejecutado npm ci en la raíz y que estás usando la copia de proyecto correcta.
- **No se encuentra node o python**. Confirma la versión y la ruta en esa misma terminal. El primer caso se puede estudiar desde GitHub sin instalar nada.
- **El archivo difiere de la edición revisada**. Compara los cambios con la versión estudiada. La práctica se detiene si no encuentra el código revisado. No sustituyas automáticamente su huella.
- **La carpeta de exportación ya existe**. Usa un nombre nuevo. Se conserva tu trabajo anterior.

## Qué ejecuta cada orden

[El lanzador](../lab.py) usa bloques de Python o JavaScript de V02–V04 y los módulos Python de los ZIP de V05–V07. [El manifiesto](fuentes.json) fija nombres y SHA-256 del código normalizado a saltos LF. Una modificación de prosa no obliga a modificar las huellas. Al cambiar una práctica, revisa el código, compara la diferencia, actualiza la huella correspondiente y repite la verificación. La coincidencia de huella detecta desvíos de versión. Ejecuta únicamente copias de confianza.

Las prácticas adicionales están en esta carpeta. No instalan hooks, no usan modelos ni publican cambios. V01 importa el dominio del proyecto y V04 llama a su guarda sobre archivos temporales. Las bases SQLite también son temporales. npm ci puede necesitar acceder al registro de dependencias. Se ha probado la ejecución local en Linux con Node 24.24.0 y Python 3.12.16.
