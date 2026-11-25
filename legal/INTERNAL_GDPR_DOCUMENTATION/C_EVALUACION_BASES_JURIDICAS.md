# C — EVALUACIÓN DE BASES JURÍDICAS (ART. 6 RGPD)

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

> Regla del encargo: no usar el consentimiento como base universal. Se asigna una base por cada actividad.

## Premisa
En v1 local-first sin salida de datos, es defendible que el desarrollador **no es responsable de tratamiento** respecto del contenido que el usuario guarda en su dispositivo (ver Doc. D §3). Las bases siguientes se asignan para (a) el escenario en que sí exista responsabilidad y (b) actividades que el desarrollador sí realiza.

| Actividad | Base art. 6 propuesta | Justificación | Evitar |
|---|---|---|---|
| Almacenamiento local del contenido del usuario para que la app funcione | 6(1)(b) ejecución de contrato / o fuera del ámbito de responsabilidad del desarrollador | Es el núcleo del servicio solicitado por el usuario | No pedir consentimiento para una función esencial |
| Almacenamiento técnico en el terminal (IndexedDB/LocalStorage) | Exento de consentimiento si es estrictamente necesario (art. 22.2 LSSI) | Necesario para prestar el servicio pedido | Banner de cookies engañoso |
| Crash reporting (si existe y envía datos) | 6(1)(f) interés legítimo **o** 6(1)(a) consentimiento | Requiere análisis de ponderación; si incluye datos de salud → consentimiento explícito 9(2)(a) | Interés legítimo si hay categorías especiales |
| Analítica de uso (si existe) | 6(1)(a) consentimiento | Nunca es "estrictamente necesaria" | Consentimiento preseleccionado |
| Notificaciones locales (recordatorios) | 6(1)(b) o sin tratamiento externo | Si son 100% locales, no hay tratamiento por el desarrollador | — |
| Datos de salud (alergias) si salen del dispositivo | 6(1)(a) + **9(2)(a) consentimiento explícito** | Única vía realista para una app de consumo | Interés legítimo |

## Prueba de ponderación (interés legítimo) — plantilla
Para cualquier actividad basada en 6(1)(f), documentar: (1) finalidad e interés; (2) necesidad; (3) equilibrio frente a derechos del usuario; (4) expectativas razonables; (5) salvaguardas. **No** aplicable a datos de salud.

## Conclusión
En v1 "puro", la mayoría del contenido se sostiene sobre 6(1)(b)/exención del art. 22.2 LSSI o queda fuera de la responsabilidad del desarrollador. El consentimiento solo entra si se añaden analítica, crash logs con contenido o sincronización en nube.
