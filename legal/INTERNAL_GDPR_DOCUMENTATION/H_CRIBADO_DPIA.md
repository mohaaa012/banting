# H — CRIBADO DPIA (¿SE NECESITA UNA EVALUACIÓN DE IMPACTO?)

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

## Marco
El art. 35 RGPD exige DPIA cuando el tratamiento "entrañe un alto riesgo". La AEPD publica una lista de tratamientos que requieren DPIA. Entre los factores (criterios CEPD WP248): datos sensibles a **gran escala**, observación sistemática, datos de colectivos vulnerables (**menores**), uso innovador de tecnología.

## Cribado para BANTING
| Factor | ¿Presente? |
|---|---|
| Categorías especiales (salud: alergias) | Sí |
| Gran escala | `[PENDIENTE: depende de nº de usuarios y de si hay tratamiento centralizado]` |
| Datos de menores | Posible (ver Doc. 09) |
| Observación sistemática | No en v1 |
| Tratamiento centralizado por el responsable | **No en v1** (local-first) |

## Resultado del cribado
- **Escenario v1 puro (local, sin salida de datos):** el responsable no realiza tratamiento centralizado a gran escala → **DPIA probablemente no obligatoria**, pero se recomienda un cribado documentado (este documento) por la presencia de datos de salud y posibles menores.
- **Escenario con nube/telemetría/sincronización o uso masivo por menores:** se cumplen ≥2 criterios → **DPIA obligatoria** antes de desplegar esa función.

**Acción:** reevaluar este cribado ante cualquier cambio de arquitectura. Si procede DPIA, usar la plantilla de la AEPD (herramienta "Gestiona DPIA").
