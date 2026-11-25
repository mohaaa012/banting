# E — CALENDARIO DE RETENCIÓN

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

| Dato | Ubicación | Plazo de conservación | Criterio de supresión |
|---|---|---|---|
| Contenido nutricional del usuario | Dispositivo (IndexedDB/LocalStorage) | Mientras el usuario lo mantenga | Borrado por el usuario o desinstalación |
| Datos de la app en copia del SO | Copia de seguridad de Android (Google) | Según política del SO | Fuera del control del desarrollador; informar al usuario |
| Emails de soporte | `[PENDIENTE: buzón]` | Duración de la consulta + hasta prescripción de acciones | Revisión periódica |
| Reclamaciones de consumo | `[PENDIENTE]` | Plazos de prescripción aplicables (consumo: valorar con abogado) | Expurgo tras plazo |
| Logs de error (si existen) | `[PENDIENTE]` | Mínimo necesario (p. ej., 90 días) | Rotación automática |

**Principio:** minimización (art. 5.1.c) y limitación del plazo (art. 5.1.e). En v1 la retención la controla materialmente el usuario; documentar que el desarrollador no conserva copia.
