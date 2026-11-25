import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.banting.app', // [PENDIENTE] cambiar por tu identificador definitivo antes de publicar
  appName: 'BANTING',
  webDir: 'dist',
  // Seguridad (valores explícitos aunque coincidan con los de Capacitor, para que nadie los cambie sin querer):
  server: { androidScheme: 'https' }, // la app se sirve como https://localhost
  loggingBehavior: 'debug', // los logs solo existen en compilaciones de depuración, nunca en la de Google Play
  android: {
    allowMixedContent: false, // prohíbe cargar recursos http:// dentro de una página https://
    webContentsDebuggingEnabled: false, // inspección remota del WebView solo en depuración
    captureInput: false,
  },
  plugins: {
    // Solo se incluye Google: sin SDKs de Facebook, Apple ni Twitter dentro de la app.
    SocialLogin: {
      providers: { google: true, facebook: false, apple: false, twitter: false },
      logLevel: 1,
    },
  },
}

export default config
