// Copia los documentos legales públicos (fuente única: legal/PUBLIC_LEGAL_DOCUMENTS)
// a src/legal, que es lo que se empaqueta dentro de la app.
// Recuerda subir LEGAL_VERSION en src/lib/settings.ts si el cambio es relevante para los usuarios.
import fs from 'node:fs'
import path from 'node:path'

const from = 'legal/PUBLIC_LEGAL_DOCUMENTS'
const to = 'src/legal'
let n = 0
for (const f of fs.readdirSync(from).filter((f) => f.endsWith('.md'))) {
  fs.copyFileSync(path.join(from, f), path.join(to, f))
  n++
}
console.log(`✓ ${n} documentos copiados a ${to}`)
