# B — REGISTRO DE ACTIVIDADES DE TRATAMIENTO (RAT, ART. 30 RGPD)

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

## ¿Es obligatorio?
El art. 30.5 RGPD exime del RAT a entidades de <250 empleados, **salvo** que el tratamiento (a) no sea ocasional, (b) pueda entrañar un riesgo para derechos y libertades, o (c) incluya **categorías especiales** (art. 9). Como BANTING trata datos de salud (alergias), **si el desarrollador es responsable de tratamiento, el RAT es obligatorio** pese al tamaño. Dado el matiz local-first (Doc. D §3), mantener un RAT es, como mínimo, buena práctica y probablemente exigible. **Recomendación: elaborarlo.**

## Ficha de tratamiento 01 — "Gestión nutricional local del usuario"
- **Responsable:** `[PENDIENTE: nombre/razón social, NIF, dirección, email]`
- **DPO:** `[PENDIENTE: no obligatorio salvo tratamiento a gran escala de datos de salud; valorar. Si no se nombra, dejar contacto de privacidad]`
- **Finalidad:** permitir al usuario registrar y organizar su alimentación en su dispositivo.
- **Categorías de interesados:** usuarios de la app.
- **Categorías de datos:** alimentación, cálculos nutricionales, alergias/intolerancias (salud), preferencias, hidratación, listas.
- **Base jurídica:** ver Doc. C.
- **Destinatarios:** ninguno en v1 (datos solo en el dispositivo).
- **Transferencias internacionales:** ninguna en v1 (ver Doc. L sobre copias del SO).
- **Plazo de supresión:** controlado por el usuario (borrado local). Ver Doc. E.
- **Medidas de seguridad:** ver Doc. F.

## Ficha de tratamiento 02 — "Soporte y reclamaciones" (si se recibe email)
- **Datos:** email y contenido del mensaje del usuario.
- **Base:** 6(1)(f)/6(1)(b) y 6(1)(c) para reclamaciones de consumo.
- **Plazo:** el necesario para gestionar la consulta + plazos legales de prescripción.

> Añadir una ficha por cada SDK/flujo que resulte afirmativo en el Doc. A.
