# K — EVALUACIÓN DE ENCARGADOS DEL TRATAMIENTO (ART. 28 RGPD)

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

## ¿Hay encargados en v1?
En una arquitectura local-first pura, **no debería haber encargados** que traten datos personales por cuenta del responsable. Verificar caso por caso:

| Proveedor potencial | ¿Trata datos personales? | ¿Contrato art. 28 necesario? |
|---|---|---|
| Google Play (distribución) | Tratan datos de cuenta de la tienda, pero como responsables propios, no como encargados de BANTING | No (relación distinta) |
| Crash reporting (Firebase/Sentry) `[si existe]` | **Sí** | **Sí, DPA obligatorio** |
| Analítica `[si existe]` | **Sí** | **Sí** |
| Hosting de la web legal `[PENDIENTE]` | Posible (logs de servidor con IP) | Valorar DPA |
| Proveedor de email de soporte | Sí | **Sí** |

## Acciones
- Para cada "Sí": firmar DPA (art. 28), revisar subencargados y ubicación de servidores (Doc. L).
- Mantener lista actualizada de encargados.
- En v1 el objetivo es **minimizar encargados** para reforzar el enfoque de privacidad.
