# Guía de publicación

Del código a Google Play, paso a paso.

## 1. Activar el inicio de sesión con Google

Mientras `GOOGLE_WEB_CLIENT_ID` (en `src/config.ts`) esté vacío, la app muestra un botón de **demo sin cuenta** para poder probarla. Para activarlo de verdad:

1. Entra en [Google Cloud Console](https://console.cloud.google.com/) → crea un proyecto "BANTING".
2. **APIs y servicios → Pantalla de consentimiento OAuth**: tipo *Externo*, nombre de la app, email de soporte, enlace a tu política de privacidad. Solo los ámbitos básicos (`email`, `profile`). Mientras esté en *Prueba*, añade tu cuenta de Google como usuario de prueba.
3. **Credenciales → Crear ID de cliente OAuth → Aplicación web**. Copia el ID (termina en `.apps.googleusercontent.com`) y pégalo en `GOOGLE_WEB_CLIENT_ID`.
4. **Credenciales → Crear ID de cliente OAuth → Android**: nombre de paquete (`com.banting.app` o el tuyo) y la huella **SHA-1**. Crea uno por cada clave con la que firmes:
   - Tu clave de subida (`keytool -list -v -keystore banting.jks`). Con ella GitHub genera `banting-release-apk`, que es **el APK que debes instalar para probar el inicio de sesión**. El APK *debug* se firma con una clave distinta en cada compilación, así que Google lo rechazará (en ese APK usa el modo demo).
   - La de **Play App Signing** (Play Console → Integridad de la app). Sin esta, el inicio de sesión falla en la versión de la tienda.
5. No pegues el ID del cliente *Android* en el código: solo el *web*.
6. Si al iniciar sesión sale el error `[28444] Developer console is not set up correctly`, casi siempre es un SHA-1 o nombre de paquete que no coincide.

## 2. Publicar las páginas legales (URLs que pide Google Play)

`npm run docs:build` genera en `docs/` la política de privacidad, los términos, el aviso nutricional, el aviso legal y la página de eliminación de cuenta, a partir de `legal/PUBLIC_LEGAL_DOCUMENTS`.

- **Este repositorio es privado.** GitHub Pages en repos privados solo está en planes de pago. Alternativas gratuitas: arrastra la carpeta `docs/` a [Cloudflare Pages](https://pages.cloudflare.com/) o [Netlify Drop](https://app.netlify.com/drop), o crea un repo **público** aparte solo con `docs/`.
- **Nunca** hagas público el repo entero: `legal/INTERNAL_GDPR_DOCUMENTATION` y `legal/RISK_ASSESSMENT` son internos.
- Pon la URL de eliminación en `ACCOUNT_DELETION_URL` (`src/config.ts`) y ambas URLs en Play Console.

## 3. Publicar en Google Play

**Antes de nada, rellena lo pendiente** (busca `PENDIENTE` en todo el proyecto):
- `capacitor.config.ts` y `android/app/build.gradle` → `appId` / `applicationId`. Debe ser único y **no se puede cambiar** después de publicar (ej.: `com.tunombre.banting`).
- `src/config.ts` → `GOOGLE_WEB_CLIENT_ID`, `CONTACT_EMAIL`, `ACCOUNT_DELETION_URL`.
- Documentos legales: edítalos en `legal/PUBLIC_LEGAL_DOCUMENTS/`, ejecuta `npm run legal:sync && npm run docs:build` y sube `LEGAL_VERSION` en `src/lib/settings.ts` (la app avisará a los usuarios del cambio).
- Revisión por un abogado (ver `legal/IMPLEMENTATION_CHECKLIST/CHECKLIST_PRE_LANZAMIENTO.md`).

**Clave de firma** (una vez; guárdala para siempre, sin ella no podrás actualizar la app):
```bash
keytool -genkey -v -keystore banting.jks -keyalg RSA -keysize 2048 -validity 10000 -alias banting
base64 -w0 banting.jks > banting.jks.b64     # en Mac: base64 -i banting.jks -o banting.jks.b64
```
En GitHub → Settings → Secrets and variables → Actions, crea:
`BANTING_KEYSTORE_BASE64` (contenido del .b64) · `BANTING_KEYSTORE_PASSWORD` · `BANTING_KEY_ALIAS` (`banting`) · `BANTING_KEY_PASSWORD`.
La siguiente compilación generará también `banting-release-aab` → ese `.aab` es el que se sube a Play Console.

**En Play Console:**
1. Crea la app como **Gratuita** (no se podrá pasar a de pago después) y "No contiene anuncios".
2. Política de privacidad: la URL de `docs/privacidad.html` publicada (paso 2).
3. **Data Safety**: el contenido (comidas, alergias…) no sale del móvil. Por el inicio de sesión con Google, declara de forma conservadora *nombre, email e ID de usuario* para *gestión de la cuenta*, no compartidos (confírmalo con el abogado). Indica la URL de eliminación de cuenta.
4. Clasificación de contenido (cuestionario IARC) y público objetivo (no dirigida a menores de 16).
5. Si tu cuenta de desarrollador es **personal y nueva**, Google exige una prueba cerrada con testers durante un tiempo antes de producción. Comprueba los requisitos actuales en Play Console.
6. Sube el `.aab` a "Prueba cerrada" → testers → producción.

Para cada actualización: sube `versionCode` en `android/app/build.gradle`.
