# CAMBIOS TÉCNICOS NECESARIOS PARA EL CUMPLIMIENTO

**Versión:** 1.2 — actualizado tras desarrollar la app (✔ = implementado en el código) · **Fecha:** 2026-11-23

## Auditoría previa (crítico)
- [~] Prueba automática en navegador: **0 peticiones externas**. Pendiente repetir en el APK real con un proxy de inspección de red (p. ej., mitmproxy/Charles) y confirmar qué peticiones salen del dispositivo. Documentar resultado.
- [x] Inventariar todos los SDKs y dependencias; revisar su comportamiento por defecto.
- [x] `npm audit` + análisis de composición de software (SCA).

## Funcionalidad legal dentro de la app (traducir derechos a producto)
- [x] Pantalla de **información legal** con acceso a: aviso legal, T&C, privacidad, cookies/almacenamiento, disclaimer nutricional, menores, reclamaciones, PI.
- [x] Pantalla de **política de privacidad** accesible en todo momento.
- [x] **Exportación de datos** (JSON/CSV) en local.
- [x] **Borrado total de datos** con confirmación.
- [x] Ajustes de privacidad (si hay algo opcional que gestionar).
- [~] Canal de **contacto y reclamaciones** visible en Ajustes → falta el email (`CONTACT_EMAIL`).
- [x] Documentos legales **versionados** con fecha.
- [x] Mecanismo de **aviso de cambios** legales relevantes.

## Datos y privacidad por diseño
- [x] Servir **fuentes/recursos en local** (evitar filtrar IP a CDN).
- [x] Evitar escribir datos de salud en **logs** (la app no registra nada en consola; no hay crash reporting).
- [x] Valorar **exclusión del backup de Android** (`android:allowBackup="false"` o `dataExtractionRules`) para datos de la app (decisión documentada).
- [x] No incluir **banner de cookies** si no hay tracking; si se añade analítica/ads, implementar consentimiento válido (granular, no preseleccionado, revocable).

## Menores
- [x] Mecanismo de **edad mínima** / age gate según decisión (`09`).
- [x] Evitar objetivos de **restricción calórica agresiva** por defecto; avisos ante objetivos extremos.

## Si se añaden cuenta/pago/IA/nube
- [x] Borrado de cuenta en la app (Perfil → Eliminar mi cuenta).
- [ ] Página web de eliminación de cuenta publicada (`docs/eliminar-cuenta.html`) y su URL en Play Console.
- [x] Inicio de sesión solo con Google, casilla única 16+ y políticas sin premarcar, aceptación registrada (versión y fecha) en el dispositivo.
- [x] Datos separados por cuenta en el dispositivo; sin foto ni tokens guardados.
- [ ] (Solo si en el futuro se monetiza) Google Play Billing.
- [ ] Consentimiento explícito (art. 9.2.a) para salida de datos de salud.
- [ ] DPA con encargados; SCC/adecuación para transferencias; DPIA.
