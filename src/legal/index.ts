import aviso from './01_AVISO_LEGAL.md?raw'
import terminos from './02_TERMINOS_Y_CONDICIONES.md?raw'
import privacidad from './03_POLITICA_DE_PRIVACIDAD.md?raw'
import cookies from './04_POLITICA_COOKIES_Y_ALMACENAMIENTO_LOCAL.md?raw'
import nutricional from './05_DISCLAIMER_NUTRICIONAL.md?raw'
import reembolsos from './06_REEMBOLSOS_Y_CANCELACIONES.md?raw'
import borrado from './07_POLITICA_BORRADO_DATOS_Y_CUENTA.md?raw'
import ia from './08_POLITICA_CONTENIDO_IA.md?raw'
import menores from './09_POLITICA_PROTECCION_MENORES.md?raw'
import reclamaciones from './10_RECLAMACIONES_Y_RESOLUCION_DISPUTAS.md?raw'
import pi from './11_POLITICA_PROPIEDAD_INTELECTUAL.md?raw'

export interface LegalDoc {
  id: string
  title: string
  body: string
}

/**
 * Documentos legales públicos, empaquetados dentro de la app para poder leerlos sin conexión.
 * Fuente única: legal/PUBLIC_LEGAL_DOCUMENTS. No edites aquí: ejecuta `npm run legal:sync`.
 */
export const LEGAL_DOCS: LegalDoc[] = [
  { id: 'privacidad', title: 'Política de privacidad', body: privacidad },
  { id: 'terminos', title: 'Términos y condiciones', body: terminos },
  { id: 'nutricional', title: 'Aviso nutricional', body: nutricional },
  { id: 'aviso', title: 'Aviso legal', body: aviso },
  { id: 'cookies', title: 'Cookies y almacenamiento local', body: cookies },
  { id: 'borrado', title: 'Borrado y exportación de datos', body: borrado },
  { id: 'menores', title: 'Protección de menores', body: menores },
  { id: 'reclamaciones', title: 'Reclamaciones', body: reclamaciones },
  { id: 'precio', title: 'Precio y reembolsos', body: reembolsos },
  { id: 'ia', title: 'Inteligencia artificial', body: ia },
  { id: 'pi', title: 'Propiedad intelectual', body: pi },
]

export const hasPlaceholders = (doc: LegalDoc) => doc.body.includes('[PENDIENTE')
