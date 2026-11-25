# REGISTRO DE RIESGOS LEGALES PRIORIZADO — BANTING

**Versión:** 1.0 · **Fecha:** 2026-11-23 · **Uso:** Interno.

Niveles: 🔴 Alto · 🟠 Medio · 🟢 Bajo

---

### R-01 🔴 Tratamiento de datos de salud sin cobertura adecuada
- **Descripción:** alergias/intolerancias son datos del art. 9 RGPD. Si salen del dispositivo sin consentimiento explícito, el tratamiento es ilícito.
- **Legislación:** art. 9 RGPD; art. 83.5 (sanciones hasta 20 M€ o 4% facturación).
- **Consecuencias:** sanción AEPD, retirada de tiendas.
- **Mitigación:** mantener local-first; auditar red; consentimiento 9(2)(a) si hay salida.
- **Técnico:** proxy de inspección; scrubbing de logs.

### R-02 🔴 SDK de terceros no auditado que exfiltra datos
- **Descripción:** un SDK (crash/analítica/ads) puede recoger datos por defecto.
- **Legislación:** RGPD; LSSI art. 22.2; política de Google Play (declaración falsa de "no recoge datos").
- **Consecuencias:** declaración incorrecta en Data Safety → rechazo o expulsión.
- **Mitigación:** inventario de SDKs; eliminar los no esenciales; DPA (Doc. K).

### R-03 🔴 Uso por menores y riesgo para la conducta alimentaria
- **Descripción:** el conteo calórico puede fomentar restricción en menores vulnerables.
- **Legislación:** art. 8 RGPD / art. 7 LOPDGDD; políticas de tiendas sobre menores; deber general de diligencia.
- **Consecuencias:** daño reputacional y a usuarios; posible rechazo de tienda; responsabilidad.
- **Mitigación:** edad mínima; avisos; no fijar objetivos de restricción agresiva; diseño apropiado (Doc. 09).

### R-04 🟠 Datos de la app replicados por copias del SO a terceros países
- **Legislación:** cap. V RGPD (transferencias).
- **Mitigación:** informar; valorar exclusión del backup.

### R-05 🟠 Banner de consentimiento indebido (o su ausencia indebida)
- **Descripción:** poner un banner engañoso si no hay tracking, o faltar si lo hay.
- **Legislación:** art. 22.2 LSSI; guía de cookies AEPD.
- **Mitigación:** sin tracking → sin banner; con tracking → consentimiento válido, no preseleccionado.

### R-06 🟠 Cláusulas abusivas o exclusiones de responsabilidad ilícitas
- **Legislación:** TRLGDCU (arts. 82–90); no se puede excluir responsabilidad por negligencia/daños personales.
- **Mitigación:** revisar T&C y disclaimer (Docs. 02, 05).

### R-07 🟠 Información nutricional inexacta que induce a error
- **Legislación:** TRLGDCU (prácticas desleales); deber de información veraz.
- **Mitigación:** disclaimer claro; indicar valores estimados; remitir a etiquetas.

### R-08 🟢 Falta de mecanismo de borrado/exportación exigido por tiendas
- **Mitigación:** implementar exportación y borrado local (ya previsto).

### R-09 🟢 Datos de identificación del titular sin publicar (aviso legal incompleto)
- **Legislación:** art. 10 LSSI.
- **Mitigación:** completar `[PENDIENTE]` del aviso legal.

### R-11 🟠 Cuenta de Google obligatoria en una app que funciona en local
- **Descripción:** exigir iniciar sesión con Google implica tratar ID, nombre y email sin que sean técnicamente necesarios para la función (todo funciona en local).
- **Legislación:** art. 5.1.c RGPD (minimización), art. 25 (privacidad desde el diseño).
- **Consecuencias:** posible reproche de la AEPD; fricción para el usuario; obligaciones de borrado de cuenta de Google Play.
- **Mitigación aplicada:** solo ID, nombre y email; sin foto ni tokens; todo en el dispositivo; eliminación de cuenta en la app. **Pendiente:** justificar la finalidad o hacer el inicio de sesión opcional.

### R-12 🟠 Declaración incorrecta en Data Safety por el inicio de sesión
- **Descripción:** la información de la cuenta pasa por Google Sign-In; hay que decidir cómo declararla en Data Safety.
- **Mitigación:** declarar de forma conservadora "Información personal: nombre, email, ID de usuario — finalidad: gestión de la cuenta — no compartida" salvo criterio distinto del abogado; publicar la URL de eliminación de cuenta.

### R-10 🟢 Accesibilidad (EAA)
- **Estado:** app gratuita sin comercio → probablemente fuera del ámbito EAA. Riesgo solo si se monetiza en el futuro.
- **Mitigación:** diseñar según EN 301 549 / WCAG 2.1 AA igualmente (TalkBack, contraste, tamaño de texto).
