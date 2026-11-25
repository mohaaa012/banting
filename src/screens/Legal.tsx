import { ChevronLeft, ChevronRight, FileText, TriangleAlert } from 'lucide-react'
import { Marked } from 'marked'
import { useMemo } from 'react'
import { Card, IconButton } from '../components/ui'
import { hasPlaceholders, LEGAL_DOCS } from '../legal'

/**
 * Los textos legales son nuestros y van empaquetados, pero por si alguien los edita en el futuro:
 * cualquier HTML en bruto dentro del Markdown se muestra como texto (nunca se ejecuta) y solo se
 * permiten enlaces http(s) o mailto.
 */
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const md = new Marked({
  async: false,
  renderer: {
    html: ({ text }) => escapeHtml(text),
    link({ href, tokens }) {
      const label = this.parser.parseInline(tokens)
      return /^(https?:|mailto:)/i.test(href) ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${label}</a>` : label
    },
    image: ({ text }) => escapeHtml(text),
  },
})
export const renderLegal = (src: string) => md.parse(src) as string

export function LegalList({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <Card className="p-2">
      <ul>
        {LEGAL_DOCS.map((d) => (
          <li key={d.id}>
            <button
              type="button"
              onClick={() => onOpen(d.id)}
              className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left active:bg-[#f2f3ef]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2f3ef] text-muted">
                <FileText size={17} />
              </span>
              <span className="flex-1 text-[15px] font-semibold">{d.title}</span>
              <ChevronRight size={18} className="text-[#b8beba]" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** Contenido propio y estático incluido en la app (no proviene del usuario ni de Internet). */
export function LegalDocBody({ id }: { id: string }) {
  const doc = LEGAL_DOCS.find((d) => d.id === id)
  const html = useMemo(() => (doc ? renderLegal(doc.body) : ''), [doc])
  if (!doc) return null
  return (
    <div className="space-y-3">
      {hasPlaceholders(doc) && (
        <div className="flex gap-2 rounded-2xl bg-[#fff6e0] p-3 text-xs text-[#7a5300]">
          <TriangleAlert size={16} className="shrink-0" />
          <p>
            Borrador pendiente de completar por el titular y revisar por un abogado. Los campos marcados como PENDIENTE
            deben rellenarse antes de publicar la app.
          </p>
        </div>
      )}
      <article className="legal" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}

export function LegalDocView({ id, onBack }: { id: string; onBack: () => void }) {
  const doc = LEGAL_DOCS.find((d) => d.id === id)
  if (!doc) return null
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1">
        <IconButton label="Volver" onClick={onBack} className="bg-white shadow-[var(--shadow-soft)]">
          <ChevronLeft size={22} />
        </IconButton>
        <h2 className="ml-2 text-lg font-extrabold">{doc.title}</h2>
      </div>
      <Card>
        <LegalDocBody id={id} />
      </Card>
    </div>
  )
}
