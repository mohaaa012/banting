# F — CHECKLIST DE MEDIDAS DE SEGURIDAD (ART. 32 RGPD)

**Versión:** 1.1 · **Fecha:** 2026-11-23 · **Uso:** Interno. No publicar.

## Técnicas
- [x] Datos en reposo apoyados en el cifrado del dispositivo del SO (Android cifra el almacenamiento de la app por defecto en dispositivos modernos). Documentar dependencia.
- [x] No escribir datos sensibles en logs ni en texto plano exportable sin avisar.
- [x] Si hay exportación, ofrecer formato local (JSON/CSV) sin envío a terceros.
- [x] Minimizar permisos solicitados (principio de mínimo privilegio).
- [x] Deshabilitar/controlar la inclusión de datos de la app en copias del SO si procede (`android:allowBackup` / `dataExtractionRules` en el AndroidManifest) — decisión a documentar.
- [x] Dependencias (npm) auditadas; sin librerías que exfiltren datos. Ejecutar `npm audit` y SCA.
- [x] Fuentes/recursos servidos localmente (evitar llamadas a CDN que filtren IP).
- [x] Cabeceras de seguridad y CSP si hay capa web/WebView.

## Organizativas
- [ ] Responsable de privacidad designado: `[PENDIENTE]`.
- [ ] Procedimiento de brechas (Doc. I) conocido por el equipo.
- [ ] Control de acceso al buzón de soporte.
- [ ] Contratos de encargo (art. 28) con cualquier proveedor que trate datos (Doc. K).

## Añadido en la revisión de seguridad (2026-11-25)
- [x] Validación estricta de copias importadas (.json, ≤5 MB, todo o nada), formularios y LocalStorage.
- [x] CSV sin fórmulas; Markdown sin HTML en bruto.
- [x] Solo HTTPS en Android (`network_security_config`), sin depuración del WebView en producción, sin source maps.
- [x] Escaneo de secretos del historial de Git (gitleaks), `npm audit` y Dependabot en CI.
- [x] Exportaciones temporales borradas tras compartir.
Detalle: `SECURITY.md` del proyecto e informe de seguridad.

## Verificación previa al lanzamiento
- [ ] Prueba de red con proxy: confirmar qué sale del dispositivo.
- [ ] Revisión de SDKs de terceros y su comportamiento por defecto.
