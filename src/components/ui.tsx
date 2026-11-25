import { TriangleAlert, X } from 'lucide-react'
import { useEffect, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useMounted } from '../lib/motion'
import { allergenLabel, ALLERGENS } from '../data/allergens'
import type { AllergenId, MealType } from '../data/types'

export const MEALS: { id: MealType; label: string; emoji: string; tint: string }[] = [
  { id: 'desayuno', label: 'Desayuno', emoji: '🥐', tint: '#fff3dc' },
  { id: 'comida', label: 'Comida', emoji: '🥗', tint: '#e3f6ea' },
  { id: 'merienda', label: 'Merienda', emoji: '🍎', tint: '#ffe8ec' },
  { id: 'cena', label: 'Cena', emoji: '🍲', tint: '#ece8ff' },
  { id: 'snack', label: 'Picoteo', emoji: '🥜', tint: '#fdf0e1' },
]
export const mealLabel = (m: MealType) => MEALS.find((x) => x.id === m)?.label ?? m

export function cx(...c: (string | false | null | undefined)[]): string {
  return c.filter(Boolean).join(' ')
}

export function Card({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cx('rounded-[28px] bg-white p-5 shadow-[var(--shadow-soft)]', className)} style={style}>
      {children}
    </div>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between px-1 pt-2">
      <h2 className="text-[17px] font-extrabold tracking-tight">{children}</h2>
      {action}
    </div>
  )
}

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark'
export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  const styles: Record<BtnVariant, string> = {
    primary: 'bg-brand-600 text-white shadow-[0_8px_20px_-8px_rgb(15_138_91/.6)] active:bg-brand-700 disabled:bg-[#cfd5d1] disabled:shadow-none',
    dark: 'bg-ink text-white active:bg-black disabled:bg-[#cfd5d1]',
    secondary: 'bg-brand-50 text-brand-800 active:bg-brand-100',
    ghost: 'text-muted active:bg-black/5',
    danger: 'bg-[#e5484d] text-white active:bg-[#cf3b40]',
  }
  return (
    <button
      type="button"
      {...props}
      className={cx(
        'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-bold transition active:scale-[.98] disabled:cursor-not-allowed disabled:active:scale-100',
        styles[variant],
        className,
      )}
    />
  )
}

export function IconButton({
  label,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={cx(
        'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition active:scale-95 active:bg-black/5 disabled:opacity-30',
        className,
      )}
    />
  )
}

/** Pila de modales abiertos, para que el botón "atrás" de Android cierre el último. */
export const backStack: (() => void)[] = []

export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  hero,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  hero?: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    backStack.push(onClose)
    return () => {
      window.removeEventListener('keydown', onKey)
      const i = backStack.lastIndexOf(onClose)
      if (i >= 0) backStack.splice(i, 1)
    }
  }, [open, onClose])
  if (!open) return null
  // Portal al <body>: así ningún contenedor animado (transform) puede atrapar el modal debajo de la barra.
  return createPortal(
    <div className="fixed inset-0 z-40 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="anim-fade absolute inset-0 bg-[#0f1a14]/35 backdrop-blur-[2px]" onClick={onClose} />
      <div className="anim-sheet safe-bottom relative flex max-h-[93vh] w-full max-w-md flex-col overflow-hidden rounded-t-[32px] bg-white shadow-2xl">
        <div className="absolute top-2.5 left-1/2 z-10 h-1.5 w-10 -translate-x-1/2 rounded-full bg-black/15" />
        {hero}
        <div className={cx('flex items-center justify-between gap-2 px-5 pb-2', hero ? 'pt-4' : 'pt-6')}>
          <h2 className="text-xl leading-tight font-extrabold tracking-tight">{title}</h2>
          <IconButton label="Cerrar" onClick={onClose} className="bg-[#f2f3ef]">
            <X size={20} />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pt-2 pb-5">{children}</div>
        {footer && <div className="border-t border-line bg-white px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function Bar({ value, max, color, className, track = '#eef0ec' }: { value: number; max: number; color: string; className?: string; track?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className={cx('h-2 overflow-hidden rounded-full', className)} style={{ background: track }}>
      <div className="anim-grow-x h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

export function Ring({
  value,
  max,
  size = 128,
  stroke = 12,
  color = 'var(--color-brand-500)',
  track = '#eef0ec',
  children,
}: {
  value: number
  max: number
  size?: number
  stroke?: number
  color?: string
  track?: string
  children?: ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const mounted = useMounted()
  const pct = mounted && max > 0 ? Math.min(1, value / max) : 0
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.16,1,.3,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  )
}

export function AllergenBadges({ allergens, highlight = [] }: { allergens: AllergenId[]; highlight?: AllergenId[] }) {
  if (!allergens.length) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {allergens.map((a) => {
        const hot = highlight.includes(a)
        return (
          <span
            key={a}
            className={cx(
              'rounded-full px-2.5 py-1 text-[11px] font-semibold',
              hot ? 'bg-[#ffe5e7] text-[#c4232b]' : 'bg-[#f2f3ef] text-muted',
            )}
          >
            {ALLERGENS.find((x) => x.id === a)?.emoji} {allergenLabel(a)}
          </span>
        )
      })}
    </div>
  )
}

export function AllergyWarning({ hits }: { hits: AllergenId[] }) {
  if (!hits.length) return null
  return (
    <div className="flex gap-3 rounded-2xl bg-[#fff0f1] p-4 text-sm text-[#a3141c]" role="alert">
      <TriangleAlert size={20} className="mt-0.5 shrink-0" />
      <p>
        <strong>Contiene {hits.map(allergenLabel).join(', ')}</strong>, que has marcado en tus alergias o intolerancias.
        Comprueba siempre la etiqueta del producto.
      </p>
    </div>
  )
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { id: T; label: string }[]
  value: T
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div className={cx('flex gap-1 rounded-2xl bg-[#eceee8] p-1', className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          onClick={() => onChange(o.id)}
          className={cx(
            'min-h-10 flex-1 rounded-xl px-3 text-[13px] font-bold whitespace-nowrap transition',
            value === o.id ? 'bg-white text-ink shadow-[0_2px_8px_-2px_rgb(15_26_20/.15)]' : 'text-muted',
          )}
          aria-selected={value === o.id}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        'shrink-0 rounded-full px-4 py-2 text-[13px] font-bold transition active:scale-95',
        active ? 'bg-ink text-white' : 'bg-white text-muted shadow-[var(--shadow-soft)]',
      )}
    >
      {children}
    </button>
  )
}

export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <div className="anim-bob mb-1 flex h-20 w-20 items-center justify-center rounded-[28px] bg-white text-4xl shadow-[var(--shadow-soft)]">
        {icon}
      </div>
      <p className="text-[17px] font-extrabold">{title}</p>
      {text && <p className="max-w-xs text-sm text-muted">{text}</p>}
      {action}
    </div>
  )
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-bold text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-relaxed text-muted">{hint}</span>}
    </label>
  )
}

export const inputCls =
  'w-full min-h-12 rounded-2xl border-0 bg-[#f2f3ef] px-4 text-[16px] font-medium outline-none transition placeholder:text-[#a3aaa6] focus:bg-white focus:ring-2 focus:ring-brand-500'

export const fmt = (n: number, d = 0) =>
  n.toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: 0 })

export function MacroLine({ p, c, f, kcal }: { p: number; c: number; f: number; kcal?: number }) {
  return (
    <span className="tabular text-xs font-medium text-muted">
      {kcal !== undefined && <strong className="text-ink">{fmt(kcal)} kcal · </strong>}
      <span className="text-protein">P {fmt(p)}</span> · <span className="text-carbs">H {fmt(c)}</span> ·{' '}
      <span className="text-fat">G {fmt(f)}</span>
    </span>
  )
}

export function StatTile({ label, value, unit, color }: { label: string; value: string; unit: string; color: string }) {
  return (
    <div className="rounded-2xl bg-[#f6f7f3] px-2 py-3 text-center">
      <div className="tabular text-xl font-extrabold" style={{ color }}>
        {value}
      </div>
      <div className="text-[11px] font-semibold text-muted">
        {label} {unit && `(${unit})`}
      </div>
    </div>
  )
}

/** Avatar con iniciales: no se descarga ninguna foto (cero peticiones a Internet). */
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || '🙂'
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-800 font-extrabold text-white"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden
    >
      {initials}
    </span>
  )
}

export function GoogleG({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}
