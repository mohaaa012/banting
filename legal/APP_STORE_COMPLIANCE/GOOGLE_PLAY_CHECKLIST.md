# CHECKLIST DE CUMPLIMIENTO — GOOGLE PLAY

**Versión:** 1.1 · **Plataforma única de distribución:** Google Play (Android). App gratuita. · **Fecha:** 2026-11-23 · **Uso:** Interno.

> Verificar contra las políticas vigentes de Play Console.

## Data Safety (obligatorio para todos)
- [ ] Completar el **formulario Data Safety** en Play Console (obligatorio para **todos** los desarrolladores, incluso si no se recopilan datos).
- [ ] Responder a las preguntas de **eliminación de datos**.
- [ ] Declarar con exactitud qué datos se recopilan/comparten — **tras auditoría técnica** (no declarar "no recopila" sin verificar SDKs e integraciones).

## Política de privacidad
- [ ] URL pública de política de privacidad en la ficha y en la app: `[PENDIENTE]`.

## Health Apps / contenido de salud
- [ ] Revisar la **Health apps policy** de Google Play. Una app de nutrición/dieta puede entrar en su ámbito.
- [ ] No hacer afirmaciones médicas engañosas.
- [ ] Si hay funciones sensibles, cumplir requisitos de declaración.

## Permisos
- [ ] Solicitar solo permisos necesarios; justificar cada uno.
- [ ] Cumplir la política de datos de usuario (minimización, transparencia).

## Borrado de cuenta (APLICA: la app usa inicio de sesión con Google)
- [x] Borrado de cuenta y datos **dentro de la app** (Perfil → Eliminar mi cuenta y mis datos).
- [ ] **Enlace web** de eliminación de cuenta en la ficha y en Data Safety. Plantilla lista en `docs/eliminar-cuenta.html` del proyecto (publícala con GitHub Pages) y pon su URL en `ACCOUNT_DELETION_URL` (`src/config.ts`).

## Inicio de sesión con Google
- [ ] Crear en Google Cloud Console (mismo proyecto): pantalla de consentimiento OAuth, cliente **Web** (su ID va en `GOOGLE_WEB_CLIENT_ID`) y cliente **Android** con el nombre de paquete y el SHA-1 de: clave de depuración, clave de subida y **clave de firma de Play App Signing**.
- [ ] Data Safety: declarar "Información personal → Nombre, Dirección de correo, ID de usuario" con finalidad "Gestión de la cuenta", no compartidos (criterio conservador; confirmar con abogado).

## Público objetivo y niños
- [ ] Declarar el **público objetivo** (Target Audience).
- [ ] Si no va dirigida a niños, configurarlo así; si pudiera atraer a menores, cumplir "Families" policy.
- [ ] Coherencia con la política de menores (`09`) por el conteo calórico.

## Precio y monetización
- [ ] Marcar la app como **Gratuita** en Play Console. Ojo: Google **no permite pasar una app de gratuita a de pago** después (sí añadir compras integradas más adelante).
- [ ] Declarar **"No contiene anuncios"**.
- [ ] No integrar Google Play Billing ni SDKs de anuncios mientras sea gratuita.

## Android: configuración técnica relevante
- [ ] `targetSdkVersion` conforme al requisito anual vigente de Google Play.
- [ ] Revisar `android:allowBackup` / `dataExtractionRules` (decisión sobre copia de Google).
- [ ] Permisos en `AndroidManifest.xml` mínimos; `POST_NOTIFICATIONS` (Android 13+) solo si hay recordatorios.
- [ ] Si la app es una web empaquetada (TWA/Capacitor/WebView), verificar que el WebView no carga recursos externos ni trackers.
- [ ] Cuenta de desarrollador: si es cuenta **personal** nueva, Google exige una prueba cerrada con testers antes de publicar en producción. `[PENDIENTE: verificar requisito vigente]`

## Clasificación de contenido
- [ ] Completar el cuestionario IARC de clasificación por edad con veracidad.

## Exactitud de la ficha
- [ ] Descripción y capturas veraces; sin afirmaciones de resultados de salud.
