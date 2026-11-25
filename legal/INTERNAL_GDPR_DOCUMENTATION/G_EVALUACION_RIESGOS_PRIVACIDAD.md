# G — EVALUACIÓN DE RIESGOS DE PRIVACIDAD

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

| # | Riesgo | Probabilidad | Impacto | Nivel | Mitigación |
|---|---|---|---|---|---|
| P1 | Datos de salud (alergias) salen del dispositivo sin consentimiento explícito vía SDK no auditado | Media | Alto | **Alto** | Auditoría de red; eliminar SDKs; consentimiento 9(2)(a) si procede |
| P2 | Copia de seguridad de Android (Google) replica datos de la app a servidores de terceros países | Alta | Medio | Medio | Informar al usuario; valorar exclusión de backup |
| P3 | Crash logs capturan contenido con datos de salud | Media | Alto | **Alto** | Scrubbing de datos; desactivar captura de contenido |
| P4 | Banner/consentimiento mal implementado (preseleccionado o forzado para funciones esenciales) | Media | Medio | Medio | No usar banner si no hay tracking; consentimiento válido si lo hay |
| P5 | Menores usan funciones de conteo calórico con riesgo para la conducta alimentaria | Media | Alto | **Alto** | Edad mínima; avisos; evitar objetivos de restricción agresiva (ver Doc. 09) |
| P6 | Fuentes/recursos remotos filtran IP del usuario | Media | Bajo | Bajo | Servir recursos en local |

**Conclusión:** los riesgos altos se concentran en flujos de salida de datos de salud y en el uso por menores. La arquitectura local-first mitiga mucho, pero debe **verificarse técnicamente**, no asumirse.
