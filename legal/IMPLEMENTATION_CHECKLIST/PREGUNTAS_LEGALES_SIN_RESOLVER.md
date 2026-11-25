# PREGUNTAS LEGALES SIN RESOLVER + INFORMACIÓN DE NEGOCIO PENDIENTE

**Versión:** 1.0 · **Fecha:** 2026-11-23

> Rellenar esto desbloquea la versión final de los documentos. No inventar respuestas.

## A. Datos de identificación del titular (bloquean `01`, `03`, RAT)
1. Nombre legal completo del titular: `[PENDIENTE]`
2. ¿Persona física o jurídica?: `[PENDIENTE]`
3. País de establecimiento: `[PENDIENTE]`
4. Dirección profesional/registral: `[PENDIENTE]`
5. NIF/CIF: `[PENDIENTE]`
6. Email de contacto legal y de privacidad: `[PENDIENTE]`
7. ¿Capacidad legal para operar el negocio?: `[PENDIENTE]`
8. Datos registrales (si es sociedad): `[PENDIENTE]`

## B. Modelo de negocio (bloquean `06`, `09`, EAA, tiendas)
9. ¿App gratuita?: **Sí — confirmado**
10. ¿Habrá suscripciones o compras integradas?: **No — confirmado**
10 bis. Plataforma: **solo Android / Google Play — confirmado**
11. ¿Habrá publicidad?: `[PENDIENTE]`
12. ¿Registro/cuenta?: **Sí — inicio de sesión obligatorio con Google (decisión del titular)**

## C. Arquitectura y datos (bloquean `03`, `04`, Data Safety, App Privacy)
13. ¿Se usan analítica o crash reporting? ¿Qué SDK?: `[PENDIENTE — AUDITAR]`
14. ¿Algún dato personal sale del dispositivo, alguna vez?: `[PENDIENTE — AUDITAR CON PROXY]`
15. ¿Se sirven fuentes/recursos desde CDN remotos?: `[PENDIENTE]`
16. ¿Se solicitan permisos (ubicación, cámara, notificaciones)?: `[PENDIENTE]`

## D. Producto y menores
17. Edad mínima deseada: `[PENDIENTE — recomendado decidir a la luz de `09`]`
18. ¿Ofrecerá recomendaciones nutricionales personalizadas?: `[PENDIENTE]`
19. ¿Se introducirá IA más adelante?: `[PENDIENTE]`

## E. Cuestiones jurídicas abiertas (requieren criterio de abogado)
- **Inicio de sesión obligatorio con Google:** ¿es compatible con la minimización (art. 5.1.c RGPD) si la app funciona entera en local? Alternativa más segura: hacerlo opcional.
- **Data Safety con Google Sign-In:** ¿declarar nombre/email/ID como "recopilados" aunque no salgan hacia el titular? Postura conservadora adoptada: sí.
- **¿Es el desarrollador "responsable del tratamiento" de los datos puramente locales?** No hay resolución expresa de la AEPD/CEPD para apps 100% locales. Se ha adoptado una postura razonada (Doc. D §3); confirmar con abogado.
- **¿Las alergias tratadas solo en local activan el art. 9?** Postura: subsisten deberes de transparencia; la excepción del art. 9.2 solo es imprescindible si los datos salen del dispositivo. Confirmar.
- **Edad de menores:** ¿esperar a la posible subida a 16 años (anteproyecto) o fijar ya 16+? Decisión de riesgo.
- **¿Obligatorio el RAT pese a <250 empleados?** Probablemente sí por datos de salud; confirmar alcance.
- **EAA:** al ser gratuita y sin comercio, la postura es que queda **fuera** del concepto de e-commerce. Confirmar con abogado; diseñar accesible igualmente.
- **Health apps policy (Google):** confirmar alcance exacto para una app de nutrición sin Health Connect.
