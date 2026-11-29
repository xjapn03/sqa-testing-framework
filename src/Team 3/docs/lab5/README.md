# Evidencia del Lab 5

Este directorio reúne la evidencia del laboratorio en dos niveles.

## 1. Corridas grupales del pipeline CT

`run-1/` a `run-5/`: artifacts de `ct:publish` de cinco pipelines de la rama `feat/lab5-completion` (`fa3d4bd`, 43/43 tests). Documentan la estabilidad del pipeline CT. El detalle está en [`../LAB5-CONTINUOUS-TESTING.md`](../LAB5-CONTINUOUS-TESTING.md).

## 2. Evidencia individual por integrante

Cada integrante agrega su carpeta con **nombre y apellido**, por ejemplo:

```text
docs/lab5/
  Nombre Apellido/
    LAB5-HTML-REPORTS-<FEATURE>.md
    run-1/
    run-2/
    run-3/
    run-4/
    run-5/
```

- `run-1..5/`: cinco corridas de la feature del integrante, cada una con su reporte HTML y su JUnit.
- `LAB5-HTML-REPORTS-<FEATURE>.md`: análisis de las corridas (comando, tabla de resultados, hallazgos y progreso del feature).

Carpetas existentes:

| Integrante | Feature | Carpeta |
|---|---|---|
| Alejandra Valenzuela | Lists | [`Alejandra Valenzuela/`](Alejandra%20Valenzuela/LAB5-HTML-REPORTS-LIST.md) |
| Juan Peraza | Members | [`Juan Peraza/`](Juan%20Peraza/LAB5-HTML-REPORTS-MEMBERS.md) |
| Andreina Olivares Cabrera | Custom Fields | [MR !28](https://gitlab.com/equipo38734546/equipo3-sqa3/-/merge_requests/28) (en revisión) |

Cada integrante incorpora la carpeta de su feature en su propio MR.
