# Corrida 1 - Feature Lists

## Casos ejecutados

| Caso | Descripción | Resultado | Comentario |
|--------|--------|--------|--------|
| HLTC-001 | Crear una lista nueva en un tablero | Pass | - |
| HLTC-002 | Renombrar una lista existente | Pass | - |
| HLTC-003 | Archivar una lista existente | Pass | - |
| HLTC-004 | Mover una lista a otro tablero | Pass | - |
| HLTC-005 | Validar rechazo al crear listas sin datos obligatorios | Pass | - |
| HLTC-006 | Crear una lista en la primera posición del tablero | Pass | - |
| HLTC-007 | - | No test suite found | - |
| HLTC-008 | - | No test suite found | - |
| HLTC-009 | - | No test suite found | - |
| HLTC-010 | - | No test suite found | - |

### Hallazgos
- Estos archivos existen dentro del proyecto, pero actualmente no contienen pruebas ejecutables, por lo que Vitest reporta el mensaje "No test suite found in file".
- Adicionalmente luego de esta corrida se añadió la documentación de errores es por este motivo que los ultimos 4, pese a que no esten pasan.

## Métricas
- Casos implementados ejecutados: 8.
- Casos aprobados: 8.
- Casos fallidos: 0.
- Casos pendientes de implementación: 4.

## Imagen
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image.png)
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image-1.png)

# Corrida 2 - Feature Lists

## Casos ejecutados

| Caso | Descripción | Resultado | Comentario |
|--------|--------|--------|--------|
| HLTC-001 | Crear una lista nueva en un tablero | Pass | - |
| HLTC-002 | Renombrar una lista existente | Pass | - |
| HLTC-003 | Archivar una lista existente | Pass | - |
| HLTC-004 | Mover una lista a otro tablero | Pass | - |
| HLTC-005 | Validar rechazo al crear listas sin datos obligatorios | Pass | - |
| HLTC-006 | Crear una lista en la primera posición del tablero | Pass | - |
| HLTC-007 | Desarchivar una lista existente | Pass | - |
| HLTC-008 | - | Failed | No test suite found |
| HLTC-009 | - | Failed |No test suite found |
| HLTC-010 | - | Failed | No test suite found |

### Hallazgos
- Se implementó y ejecutó correctamente el caso HLTC-007, permitiendo validar la desarchivación de listas mediante `closed=false`.
- Los casos HLTC-008, HLTC-009 y HLTC-010 continúan sin una suite de pruebas implementada, por lo que Vitest reporta el mensaje "No test suite found in file".

## Métricas
- Casos implementados ejecutados: 9.
- Casos aprobados: 9.
- Casos fallidos: 0.
- Casos pendientes de implementación: 3.

## Imagen
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image-2.png)
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image-3.png)
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image-4.png)

# Corrida 3 - Feature Lists

## Casos ejecutados

| Caso | Descripción | Resultado | Comentario |
|--------|--------|--------|--------|
| HLTC-001 | Crear una lista nueva en un tablero | Pass | - |
| HLTC-002 | Renombrar una lista existente | Pass | - |
| HLTC-003 | Archivar una lista existente | Pass | - |
| HLTC-004 | Mover una lista a otro tablero | Pass | - |
| HLTC-005 | Validar rechazo al crear listas sin datos obligatorios | Pass | - |
| HLTC-006 | Crear una lista en la primera posición del tablero | Pass | - |
| HLTC-007 | Desarchivar una lista existente | Pass | - |
| HLTC-008 | Reordenar listas utilizando pos=top | Pass | - |
| HLTC-009 | - | Failed | No test suite found |
| HLTC-010 | - | Failed | No test suite found |

### Hallazgos
- Se implementó y ejecutó correctamente el caso HLTC-008, validando que una lista pueda moverse a la primera posición del tablero mediante `pos=top`.
- Los casos HLTC-009 y HLTC-010 continúan sin una suite de pruebas implementada, por lo que Vitest reporta el mensaje "No test suite found in file".

## Métricas
- Casos implementados ejecutados: 10.
- Casos aprobados: 8.
- Casos fallidos: 2.
- Casos pendientes de implementación: 2.

## Imagen
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image-5.png)
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image-6.png)
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image-7.png)

# Corrida 4 - Feature Lists

## Casos ejecutados

| Caso | Descripción | Resultado | Comentario |
|--------|--------|--------|--------|
| HLTC-001 | Crear una lista nueva en un tablero | Pass | - |
| HLTC-002 | Renombrar una lista existente | Pass | - |
| HLTC-003 | Archivar una lista existente | Pass | - |
| HLTC-004 | Mover una lista a otro tablero | Pass | - |
| HLTC-005 | Validar rechazo al crear listas sin datos obligatorios | Pass | - |
| HLTC-006 | Crear una lista en la primera posición del tablero | Pass | - |
| HLTC-007 | Desarchivar una lista existente | Pass | - |
| HLTC-008 | Reordenar listas utilizando pos=top | Pass | - |
| HLTC-009 | Validar rechazo al crear una lista sin credenciales | Pass | - |
| HLTC-010 | - | Failed | No test suite found |

### Hallazgos
- Se implementó y ejecutó correctamente el caso HLTC-009, validando que una petición sin credenciales sea rechazada con código 401.
- El caso HLTC-010 continúa sin una suite de pruebas implementada, por lo que Vitest reporta el mensaje "No test suite found in file".

## Métricas
- Casos implementados ejecutados: 10.
- Casos aprobados: 9.
- Casos fallidos: 1.
- Casos pendientes de implementación: 1.

## Imagen
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image-8.png)
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image-9.png)
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image-10.png)

# Corrida 5 - Feature Lists

## Casos ejecutados

| Caso | Descripción | Resultado | Comentario |
|--------|--------|--------|--------|
| HLTC-001 | Crear una lista nueva en un tablero | Pass | - |
| HLTC-002 | Renombrar una lista existente | Pass | - |
| HLTC-003 | Archivar una lista existente | Pass | - |
| HLTC-004 | Mover una lista a otro tablero | Pass | - |
| HLTC-005 | Validar rechazo al crear listas sin datos obligatorios | Pass | - |
| HLTC-006 | Crear una lista en la primera posición del tablero | Pass | - |
| HLTC-007 | Desarchivar una lista existente | Pass | - |
| HLTC-008 | Reordenar listas utilizando pos=top | Pass | - |
| HLTC-009 | Validar rechazo al crear una lista sin credenciales | Pass | - |
| HLTC-010 | Archivar todas las tarjetas de una lista | Pass | - |

### Hallazgos
- Se implementó y ejecutó correctamente el caso HLTC-010, validando que una petición permita archivar todas las tarjetas de una lista.
- Todos los casos de prueba planificados para la funcionalidad Lists fueron implementados y ejecutados exitosamente.
- No se registraron fallos durante la ejecución.

## Métricas
- Casos implementados ejecutados: 10.
- Casos aprobados: 10.
- Casos fallidos: 0.
- Casos pendientes de implementación: 0.

## Imagen
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image11.png)
![alt text](/equipo3-sqa3/src/Team%203/docs/lab5/Alejandra%20Valenzuela/img/image12.png)
