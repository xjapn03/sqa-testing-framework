# Corridas - Feature Checklists

Evidencia individual de las cinco corridas de la funcionalidad **Checklists** para el Laboratorio 5: Continuous Testing.

## Alcance

- Feature: Checklists.
- Casos: HLTC-001 al HLTC-010.
- Pruebas anteriores: 5.
- Nuevas pruebas implementadas: 5.
- Total de casos implementados: 10.

Cada corrida contiene los siguientes archivos:

- `index.html`: reporte HTML de Vitest.
- `junit-checklists.xml`: reporte JUnit.
- `results-checklists.json`: resultados en formato JSON.
- `test-run.log`: registros de la ejecución.

## Comando utilizado

```bash
npx vitest run tests/checklists \
  --reporter=default \
  --reporter=./shared/reporters/file-reporter.js \
  --reporter=./shared/reporters/html-reporter.js \
  --reporter=junit --reporter=json \
  --outputFile.junit=reports/junit-checklists.xml \
  --outputFile.json=reports/results-checklists.json
```

Las corridas se realizan únicamente sobre el módulo Checklists para comprobar su estabilidad de manera independiente.

## Corridas

| Corrida | Duración | Total | Fallidos | Errores | Evidencia |
|---|---|---:|---:|---:|---|
| 1 | 49.81 s | 10 | 0 | 0 | [Reporte HTML](run-1/index.html) |
| 2 | 54.66 s | 10 | 0 | 0 | [Reporte HTML](run-2/index.html) |
| 3 | 45.42 s | 10 | 0 | 0 | [Reporte HTML](run-3/index.html) |
| 4 | 45.74 s | 10 | 0 | 0 | [Reporte HTML](run-4/index.html) |
| 5 | 47.52 s | 10 | 0 | 0 | [Reporte HTML](run-5/index.html) |

Se realizaron cinco corridas consecutivas del módulo Checklists. En cada ejecución se registraron diez pruebas, sin fallos ni errores. Los reportes HTML, JUnit, JSON y logs se almacenaron de manera independiente para conservar la evidencia de cada corrida.

## Casos de prueba

| Caso | Tipo | Momento de ejecución | Descripción |
|---|---|---|---|
| HLTC-001 | acceptance | smoke | Crear una checklist dentro de una tarjeta. |
| HLTC-002 | acceptance | regression | Agregar un elemento a una checklist. |
| HLTC-003 | acceptance | regression | Marcar un elemento como completado. |
| HLTC-004 | acceptance | regression | Renombrar una checklist. |
| HLTC-005 | acceptance | regression | Eliminar una checklist. |
| HLTC-006 | functional | regression | Crear una segunda checklist sin afectar la primera. |
| HLTC-007 | functional | regression | Agregar un segundo elemento sin modificar el primero. |
| HLTC-008 | functional | regression | Marcar un elemento completado como incompleto. |
| HLTC-009 | functional | regression | Renombrar un elemento de una checklist. |
| HLTC-010 | negative | regression | Rechazar la creación de una checklist sin idCard. |

## Progreso del feature

| Momento | Cantidad de casos | Descripción |
|---|---:|---|
| Inicio del laboratorio | 5 | Casos HLTC-001 al HLTC-005. |
| Ampliación de cobertura | +5 | Implementación de los casos HLTC-006 al HLTC-010. |
| Merge Request !23 | 10 | Integración de las nuevas pruebas y categorización mediante tags. |
| Estado final | 10 | Pruebas integradas en main. |

## Hallazgos

- Se amplió la cobertura de Checklists de cinco a diez casos de prueba.
- Se incorporaron nuevos escenarios funcionales y negativos.
- Se categorizaron las pruebas mediante tags de tipo y momento de ejecución.
- Se mantuvieron las buenas prácticas implementadas en los laboratorios anteriores.
- Se realizaron cinco corridas consecutivas sin registrar fallos ni errores.
- Se generaron correctamente los reportes HTML, JUnit, JSON y logs de cada ejecución.
- Durante el pipeline #3128859914, las diez pruebas de Checklists pasaron correctamente. Los errores encontrados correspondían a cuatro archivos de Lists que todavía no contenían pruebas ejecutables.

## Evidencias

### Corrida 1

![Corrida 1 - Checklists](img/corrida-1.png)

### Corrida 2

![Corrida 2 - Checklists](img/corrida-2.png)

### Corrida 3

![Corrida 3 - Checklists](img/corrida-3.png)

### Corrida 4

![Corrida 4 - Checklists](img/corrida-4.png)

### Corrida 5

![Corrida 5 - Checklists](img/corrida-5.png)

## Ejecución del framework completo

Además de las cinco corridas individuales de Checklists,
se ejecutó el framework completo para verificar la
integración con las demás funcionalidades del equipo.

![Framework completo](img/image-1.png)

## Conclusión

Se logró ampliar la cobertura del módulo Checklists mediante la implementación de cinco nuevos casos de prueba, manteniendo las buenas prácticas del framework.

Las cinco corridas consecutivas permitieron comprobar la estabilidad de las pruebas, sin registrar fallos ni errores. Además, la generación de reportes facilita el seguimiento de los resultados y la identificación de posibles problemas durante las pruebas continuas.