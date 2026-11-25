# I — PROCEDIMIENTO DE BRECHAS DE SEGURIDAD

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

## Marco
- Notificación a la AEPD en **72 horas** desde el conocimiento, salvo que sea improbable que suponga un riesgo (art. 33 RGPD).
- Comunicación a los afectados **sin dilación indebida** si hay **alto riesgo** (art. 34). Dado que hay datos de salud, el umbral de alto riesgo es más fácil de alcanzar.

## Flujo
1. **Detección y contención.** Registrar hora, naturaleza, datos afectados.
2. **Evaluación de riesgo.** ¿Afecta a datos de salud? ¿A cuántas personas? ¿Hay cifrado?
3. **Notificación AEPD** (sede electrónica) en 72 h si procede. Si no se notifica, documentar por qué.
4. **Comunicación a afectados** si alto riesgo: lenguaje claro, naturaleza de la brecha, consecuencias, medidas.
5. **Registro interno** de TODAS las brechas (art. 33.5), se notifiquen o no.
6. **Post-incidente:** medidas correctoras.

## Particularidad local-first
Si los datos solo están en el dispositivo del usuario, una brecha "del lado del desarrollador" es poco probable salvo que exista un componente servidor. Una vulnerabilidad en el **código** que exponga datos locales a terceros **sí** sería un incidente relevante. Mantener canal de reporte de vulnerabilidades: `[PENDIENTE: email de seguridad]`.
