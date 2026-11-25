import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/**
 * Política de seguridad de contenido (CSP) para la app empaquetada.
 * - connect-src / img-src / frame-src / form-action cerrados: aunque se colara un script,
 *   no podría ENVIAR tus datos a ningún servidor (solo se permite el inicio de sesión de Google).
 * - script-src necesita 'unsafe-inline' porque Capacitor inyecta su puente nativo como <script> en línea
 *   en los WebView antiguos. La protección principal frente a XSS es que React escapa todo el texto
 *   y que no se inserta HTML de ninguna fuente externa (ver SECURITY.md).
 */
export const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/client",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://accounts.google.com/gsi/",
  "frame-src https://accounts.google.com/gsi/",
  "worker-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

function securityHeaders(): Plugin {
  return {
    name: 'banting-security-meta',
    apply: 'build', // en desarrollo Vite necesita scripts en línea para la recarga en caliente
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />\n    <meta name="referrer" content="no-referrer" />`,
      )
    },
  }
}

// `npm run build`         → dist/ para Capacitor (Android), con CSP
// `npm run build:single`  → un único index.html autocontenido (demo web; el visor ya aplica su propia CSP)
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss(), ...(mode === 'single' ? [viteSingleFile()] : [securityHeaders()])],
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    sourcemap: false, // nunca publicar el código fuente original
  },
  test: { environment: 'node' },
}))
