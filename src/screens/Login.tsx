import { Check, Lock, WifiOff, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { AuthError, googleConfigured, signInDemo, signInWithGoogle, type Session } from '../lib/auth'
import { MIN_AGE } from '../lib/settings'
import { cx, GoogleG, Ring, Sheet } from '../components/ui'
import { LegalDocBody } from './Legal'
import { LEGAL_DOCS } from '../legal'

const FLOATERS = [
  { e: '🥑', top: '6%', left: '4%', size: 64, r: '-12deg', d: '0s' },
  { e: '🍓', top: '2%', left: '74%', size: 54, r: '10deg', d: '.8s' },
  { e: '🥦', top: '62%', left: '0%', size: 58, r: '8deg', d: '1.6s' },
  { e: '🍋', top: '66%', left: '78%', size: 56, r: '-8deg', d: '.4s' },
  { e: '🥚', top: '34%', left: '86%', size: 44, r: '14deg', d: '1.2s' },
]

export function Login({ onSignedIn }: { onSignedIn: (s: Session) => void }) {
  const [accepted, setAccepted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [doc, setDoc] = useState<string | null>(null)
  const [nudge, setNudge] = useState(false)

  const google = async () => {
    if (!accepted) {
      setNudge(true)
      setTimeout(() => setNudge(false), 600)
      return
    }
    setError(null)
    setBusy(true)
    try {
      onSignedIn(await signInWithGoogle())
    } catch (e) {
      const err = e as AuthError
      if (!err.cancelled) setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const openDoc = LEGAL_DOCS.find((d) => d.id === doc)

  return (
    <div className="safe-top safe-bottom relative min-h-full overflow-hidden bg-[radial-gradient(120%_70%_at_50%_0%,#e4f7ec_0%,#f5f6f1_60%)]">
      {/* Fondo vivo: manchas de color que derivan muy despacio */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="anim-drift absolute -top-24 -left-20 h-72 w-72 rounded-full bg-lime/35 blur-3xl" />
        <div className="anim-drift absolute top-40 -right-24 h-72 w-72 rounded-full bg-brand-200/60 blur-3xl" style={{ animationDelay: '-5s' }} />
        <div className="anim-drift absolute bottom-10 left-10 h-56 w-56 rounded-full bg-[#ffd9e4]/60 blur-3xl" style={{ animationDelay: '-9s' }} />
      </div>
      <div className="relative mx-auto flex min-h-full w-full max-w-md flex-col px-6 pt-6 pb-8">
        <div className="flex items-center gap-2.5">
          <img src="./favicon.svg" alt="" className="h-9 w-9 rounded-xl shadow-[var(--shadow-soft)]" />
          <span className="text-lg font-extrabold tracking-tight">BANTING</span>
        </div>

        {/* Ilustración: una tarjeta de la app flotando entre ingredientes */}
        <div className="relative mx-auto mt-6 h-64 w-full max-w-[340px]" aria-hidden>
          {FLOATERS.map((f) => (
            <span
              key={f.e}
              className="anim-float absolute flex items-center justify-center rounded-[22px] bg-white shadow-[var(--shadow-lift)]"
              style={
                {
                  top: f.top,
                  left: f.left,
                  width: f.size,
                  height: f.size,
                  fontSize: f.size * 0.5,
                  '--r': f.r,
                  animationDelay: f.d,
                } as React.CSSProperties
              }
            >
              {f.e}
            </span>
          ))}
          <div className="sheen anim-pop absolute top-1/2 left-1/2 w-[210px] -translate-x-1/2 -translate-y-1/2 rounded-[30px] bg-gradient-to-br from-brand-600 to-brand-900 p-5 text-white shadow-[var(--shadow-lift)]">
            <div className="flex items-center gap-4">
              <Ring value={1340} max={2000} size={78} stroke={9} color="var(--color-lime)" track="rgb(255 255 255 / .15)">
                <span className="text-sm font-extrabold">67%</span>
              </Ring>
              <div>
                <div className="text-[11px] font-semibold text-white/60">Te quedan</div>
                <div className="text-2xl leading-none font-extrabold">660</div>
                <div className="text-[11px] font-semibold text-white/60">kcal hoy</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-1.5">
              {[
                ['P', '#b8a6ff', 70],
                ['H', '#ffd27a', 55],
                ['G', '#ff9dbd', 40],
              ].map(([l, c, w]) => (
                <div key={l as string}>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                    <div className="h-full rounded-full" style={{ width: `${w}%`, background: c as string }} />
                  </div>
                  <div className="mt-1 text-[10px] font-bold text-white/60">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <h1 className="mt-4 text-[34px] leading-[1.05] font-extrabold tracking-tight text-balance">
          {['Come', 'mejor,'].map((w, i) => (
            <span key={w} className="anim-word mr-[0.25em]" style={{ animationDelay: `${150 + i * 90}ms` }}>
              {w}
            </span>
          ))}
          {['sin', 'complicarte.'].map((w, i) => (
            <span key={w} className="anim-word mr-[0.25em] bg-gradient-to-r from-brand-500 to-brand-800 bg-clip-text text-transparent" style={{ animationDelay: `${330 + i * 90}ms` }}>
              {w}
            </span>
          ))}
        </h1>
        <p className="anim-rise mt-3 text-[15px] leading-relaxed text-muted" style={{ animationDelay: '.55s' }}>
          Registra lo que comes, planifica tu semana y haz la compra en un momento.
        </p>

        <div className="anim-rise mt-4 flex flex-wrap gap-2 text-[12px] font-bold text-brand-800" style={{ animationDelay: '.7s' }}>
          {[
            [Lock, 'Datos solo en tu móvil'],
            [WifiOff, 'Sin conexión'],
            [Sparkles, 'Gratis y sin anuncios'],
          ].map(([I, t]) => {
            const Icon = I as typeof Lock
            return (
              <span key={t as string} className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 shadow-[var(--shadow-soft)]">
                <Icon size={13} /> {t as string}
              </span>
            )
          })}
        </div>

        <div className="mt-auto pt-8">
          <div
            className={cx(
              'flex items-start gap-3 rounded-[22px] bg-white p-4 shadow-[var(--shadow-soft)] transition',
              nudge && 'ring-2 ring-[#e5484d]',
            )}
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={accepted}
              aria-label={`Confirmo que tengo ${MIN_AGE} años o más y acepto las políticas`}
              onClick={() => setAccepted(!accepted)}
              className={cx(
                'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition',
                accepted ? 'border-brand-600 bg-brand-600 text-white' : 'border-[#c9cfcb] bg-white',
              )}
            >
              {accepted && <Check size={16} strokeWidth={3} className="anim-pop" />}
            </button>
            <p className="text-[13px] leading-relaxed text-[#3b4540]">
              Confirmo que <strong>tengo {MIN_AGE} años o más</strong> y acepto los{' '}
              <button type="button" className="font-bold text-brand-700 underline underline-offset-2" onClick={() => setDoc('terminos')}>
                Términos
              </button>
              , el{' '}
              <button type="button" className="font-bold text-brand-700 underline underline-offset-2" onClick={() => setDoc('nutricional')}>
                Aviso nutricional
              </button>{' '}
              y la{' '}
              <button type="button" className="font-bold text-brand-700 underline underline-offset-2" onClick={() => setDoc('privacidad')}>
                Política de privacidad
              </button>
              .
            </p>
          </div>

          <button
            type="button"
            onClick={google}
            disabled={busy}
            aria-disabled={!accepted}
            className={cx(
              'mt-3 flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-white text-[16px] font-bold text-ink shadow-[0_0_0_1px_#dfe3df,var(--shadow-soft)] transition duration-300 active:scale-[.98]',
              accepted ? 'sheen shadow-[0_0_0_2px_var(--color-brand-500),var(--shadow-lift)]' : 'opacity-50',
            )}
          >
            <GoogleG size={22} />
            {busy ? 'Conectando…' : 'Continuar con Google'}
          </button>

          {error && (
            <p className="mt-3 text-center text-sm font-semibold text-[#c4232b]" role="alert">
              {error}
            </p>
          )}

          {!googleConfigured && (
            <div className="mt-4 rounded-2xl bg-[#fff6e0] p-3 text-center text-[12px] text-[#7a5300]">
              Versión de demostración: el inicio con Google se activa al configurar tu ID de cliente.
              <button
                type="button"
                disabled={!accepted}
                className="mt-1 block w-full font-bold underline underline-offset-2 disabled:opacity-40"
                onClick={() => onSignedIn(signInDemo())}
              >
                Probar la demo sin cuenta
              </button>
            </div>
          )}

          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
            Solo usamos tu nombre y email de Google para identificar tu cuenta en este dispositivo. No se envían a
            ningún servidor de BANTING.
          </p>
        </div>
      </div>

      {openDoc && (
        <Sheet open onClose={() => setDoc(null)} title={openDoc.title}>
          <LegalDocBody id={openDoc.id} />
        </Sheet>
      )}
    </div>
  )
}
