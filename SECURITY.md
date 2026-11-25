# Seguridad de BANTING

Informe completo de la revisión de seguridad (2026-11-25): documento "BANTING — Informe de seguridad".

## Modelo
BANTING no tiene servidor. Los datos (incluidas alergias, que son datos de salud) viven solo en el móvil, separados por cuenta de Google. Lo que se protege: los datos locales, todo lo que entra desde fuera (copias importadas, formularios, LocalStorage) y la cadena de publicación (claves de firma, dependencias, repositorio).

## Controles en el código
| Control | Dónde |
|---|---|
| Validación estricta (tipos, rangos, longitudes, listas cerradas, todo o nada) | `src/lib/validate.ts` |
| Importación: solo `.json`, máx. 5 MB, objetos reconstruidos campo a campo | `src/lib/backup.ts`, `SettingsScreen.tsx` |
| Ajustes y sesión de LocalStorage saneados al leer | `src/lib/settings.ts`, `src/lib/auth.ts` |
| CSV sin fórmulas (inyección CSV) | `csvSafe()` en `validate.ts` |
| Markdown legal sin HTML en bruto ni enlaces `javascript:` | `src/screens/Legal.tsx` |
| CSP: ningún envío a dominios externos salvo el login de Google | `vite.config.ts` |
| Solo HTTPS, sin tráfico en claro, solo certificados del sistema | `android/.../network_security_config.xml` |
| Sin copia en la nube de Google ni transferencia entre dispositivos | `data_extraction_rules.xml`, `allowBackup=false` |
| Depuración del WebView y logs solo en compilaciones de depuración | `capacitor.config.ts` |
| Sin source maps en producción | `vite.config.ts` |
| Exportaciones temporales borradas tras compartir y al eliminar la cuenta | `backup.ts`, `Root.tsx` |

## Comprobaciones
```bash
npm run security:check   # npm audit + lint + 37 tests (incluye tests de ataque)
```
En cada push, GitHub Actions ejecuta: gitleaks sobre **todo el historial de Git**, `npm audit`, lint y tests. Dependabot abre PRs semanales de actualizaciones.

## Secretos
- No hay ningún secreto en el código. `GOOGLE_WEB_CLIENT_ID` es público por diseño (Google lo envía al navegador).
- La clave de firma (`.jks`) y sus contraseñas van SOLO en GitHub Secrets. `.gitignore` bloquea `.jks`, `.keystore`, `.env`, `.pem`, `.p12`, `*.b64`, `google-services.json`.
- Si alguna vez subes una clave por error: **revócala primero** (Play Console → Integridad de la app → solicitar cambio de clave de subida; Google Cloud → borrar el cliente OAuth y crear otro), después límpiala del historial (`git filter-repo`) y fuerza el push. Borrarla del historial sin revocarla no sirve: ya puede estar copiada.

## Desarrollo con recarga en vivo
La configuración bloquea `http://`. Para usar live reload contra `http://tu-ip:5173`, crea temporalmente en tu copia local `server.url` + `server.cleartext: true` y no lo subas nunca a `main`.

## Reportar un problema
Escribe a `[PENDIENTE: email de seguridad]`. No abras un issue público con detalles de una vulnerabilidad.
