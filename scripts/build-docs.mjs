// Genera las páginas públicas de docs/ (para GitHub Pages u otro alojamiento estático):
// la política de privacidad y los términos que exige Google Play, a partir de legal/PUBLIC_LEGAL_DOCUMENTS.
import fs from 'node:fs'
import { Marked } from 'marked'

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const md = new Marked({ renderer: { html: ({ text }) => esc(text) } })

const pages = [
  ['privacidad', '03_POLITICA_DE_PRIVACIDAD.md', 'Política de privacidad'],
  ['terminos', '02_TERMINOS_Y_CONDICIONES.md', 'Términos y condiciones'],
  ['aviso-nutricional', '05_DISCLAIMER_NUTRICIONAL.md', 'Aviso nutricional'],
  ['aviso-legal', '01_AVISO_LEGAL.md', 'Aviso legal'],
]

const shell = (title, body) => `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · BANTING</title>
<style>
  body{margin:0;background:#f5f6f1;color:#0f1a14;font:16px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
  main{max-width:720px;margin:0 auto;padding:40px 20px 64px}
  nav a{color:#0b6e49;font-weight:600;text-decoration:none;margin-right:14px}
  article{background:#fff;border-radius:24px;padding:24px 26px;margin-top:20px;box-shadow:0 10px 30px -12px rgb(15 26 20/.15)}
  h1{font-size:28px;line-height:1.15} h2{font-size:19px;margin-top:28px}
  table{border-collapse:collapse;width:100%;font-size:14px;display:block;overflow-x:auto}
  th,td{border-bottom:1px solid #e8eae4;padding:6px 8px;text-align:left;vertical-align:top}
  code{background:#fff4d6;color:#8a5a00;padding:0 4px;border-radius:5px}
  blockquote{margin:12px 0;padding:10px 14px;background:#eefaf3;border-radius:14px}
</style>
</head>
<body><main>
<nav>${pages.map(([slug, , t]) => `<a href="${slug}.html">${esc(t)}</a>`).join('')}<a href="eliminar-cuenta.html">Eliminar cuenta</a></nav>
<article>${body}</article>
</main></body></html>
`

for (const [slug, file, title] of pages) {
  const src = fs.readFileSync(`legal/PUBLIC_LEGAL_DOCUMENTS/${file}`, 'utf8')
  fs.writeFileSync(`docs/${slug}.html`, shell(title, md.parse(src)))
}
fs.writeFileSync(
  'docs/index.html',
  shell('BANTING', `<h1>BANTING</h1><p>App gratuita para Android de seguimiento nutricional. Tus datos se guardan solo en tu móvil.</p><ul>${pages
    .map(([slug, , t]) => `<li><a href="${slug}.html">${esc(t)}</a></li>`)
    .join('')}<li><a href="eliminar-cuenta.html">Eliminar tu cuenta</a></li></ul>`),
)
console.log(`✓ ${pages.length + 1} páginas generadas en docs/`)
