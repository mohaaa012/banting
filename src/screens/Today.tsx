import { ChevronLeft, ChevronRight, Droplet, Flame, Minus, Plus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { celebrate, useCountUp } from '../lib/motion'
import { ALLERGENS, conflicts } from '../data/allergens'
import type { MealType } from '../data/types'
import { AddFoodSheet } from '../components/AddFoodSheet'
import { AllergenBadges, Button, Card, cx, fmt, IconButton, MacroLine, MEALS, Ring, Sheet } from '../components/ui'
import { addDays, dayMonth, fromKey, today, weekDays, weekStart } from '../lib/dates'
import { put, remove } from '../lib/db'
import { macroTargets, round, sum } from '../lib/nutrition'
import { useApp, useCollection } from '../lib/store'

const LETTER = ['D', 'L', 'M', 'X', 'J', 'V', 'S']

export function Today({ onOpenProgress }: { onOpenProgress: () => void }) {
  const { settings, updateSettings, toast } = useApp()
  const [allergySheet, setAllergySheet] = useState(false)
  const diary = useCollection('diary')
  const water = useCollection('water')
  const [date, setDate] = useState(today())
  const [adding, setAdding] = useState<MealType | null>(null)
  const [lastMeal, setLastMeal] = useState<MealType>('desayuno')
  const week = weekDays(weekStart(date))
  const loggedDays = useMemo(() => new Set(diary.map((d) => d.date)), [diary])

  const entries = useMemo(() => diary.filter((e) => e.date === date).sort((a, b) => a.createdAt - b.createdAt), [diary, date])
  const totals = round(sum(entries))
  const g = settings.goals
  const targets = macroTargets(g.kcal, g.proteinPct, g.carbsPct, g.fatPct)
  const left = g.kcal - totals.kcal
  const ml = water.find((w) => w.date === date)?.ml ?? 0
  const glasses = Math.max(8, Math.ceil(g.waterMl / 250))
  const filled = Math.floor(ml / 250)

  const setWater = async (next: number) => {
    const v = Math.max(0, Math.min(10000, next))
    await put('water', { date, ml: v })
    if (ml < g.waterMl && v >= g.waterMl) celebrate('¡Agua del día completada! 💧')
  }

  const isToday = date === today()
  const kcalShown = useCountUp(totals.kcal)
  const leftShown = useCountUp(Math.abs(left))

  // Celebración cuando hoy se entra en la zona del objetivo (90–110 %), una vez por día.
  const prevKcal = useRef<{ date: string; kcal: number } | null>(null)
  useEffect(() => {
    const prev = prevKcal.current
    prevKcal.current = { date, kcal: totals.kcal }
    if (!isToday || !prev || prev.date !== date) return
    const inZone = (k: number) => k >= g.kcal * 0.9 && k <= g.kcal * 1.1
    if (!inZone(prev.kcal) && inZone(totals.kcal)) celebrate('🎯 ¡Objetivo del día!')
  }, [totals.kcal, date, isToday, g.kcal])

  return (
    <div className="space-y-4">
      {/* Selector de semana */}
      <div className="flex items-center gap-1">
        <IconButton label="Semana anterior" className="h-9 w-9" onClick={() => setDate(addDays(date, -7))}>
          <ChevronLeft size={18} />
        </IconButton>
        <div className="grid flex-1 grid-cols-7 gap-1">
          {week.map((d) => {
            const sel = d === date
            const isT = d === today()
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDate(d)}
                aria-label={dayMonth(d)}
                aria-pressed={sel}
                className={cx(
                  'flex flex-col items-center rounded-2xl py-2 transition active:scale-95',
                  sel ? 'bg-ink text-white shadow-[var(--shadow-lift)]' : 'text-muted',
                )}
              >
                <span className={cx('text-[11px] font-bold', !sel && isT && 'text-brand-600')}>{LETTER[fromKey(d).getDay()]}</span>
                <span className="tabular text-[16px] font-extrabold">{fromKey(d).getDate()}</span>
                <span
                  className={cx(
                    'mt-0.5 h-1 w-1 rounded-full',
                    loggedDays.has(d) ? (sel ? 'bg-lime' : 'bg-brand-500') : 'bg-transparent',
                  )}
                />
              </button>
            )
          })}
        </div>
        <IconButton label="Semana siguiente" className="h-9 w-9" onClick={() => setDate(addDays(date, 7))}>
          <ChevronRight size={18} />
        </IconButton>
      </div>
      {!isToday && (
        <button type="button" onClick={() => setDate(today())} className="mx-auto block text-[13px] font-bold text-brand-700">
          Volver a hoy
        </button>
      )}

      {/* Tarjeta principal */}
      <section className="sheen relative overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-[var(--shadow-lift)]">
        <div className="anim-drift pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-lime/25 blur-2xl" />
        <div className="anim-drift pointer-events-none absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" style={{ animationDelay: '-6s' }} />
        <div className="relative flex items-center gap-5">
          <Ring value={totals.kcal} max={g.kcal} size={132} stroke={13} color={left < 0 ? '#ffd27a' : 'var(--color-lime)'} track="rgb(255 255 255 / .14)">
            <Flame size={18} className="mb-0.5 text-lime" />
            <span className="tabular text-[26px] leading-none font-extrabold">{fmt(kcalShown)}</span>
            <span className="mt-1 text-[11px] font-semibold text-white/60">de {fmt(g.kcal)}</span>
          </Ring>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-white/65">{left >= 0 ? 'Te quedan' : 'Por encima'}</p>
            <p className="tabular text-[40px] leading-none font-extrabold tracking-tight">{fmt(leftShown)}</p>
            <p className="text-[13px] font-semibold text-white/65">kcal {isToday ? 'hoy' : dayMonth(date)}</p>
          </div>
        </div>
        <div className="relative mt-6 grid grid-cols-3 gap-3">
          {(
            [
              ['Proteína', totals.protein, targets.protein, '#c3b5ff'],
              ['Hidratos', totals.carbs, targets.carbs, '#ffd27a'],
              ['Grasa', totals.fat, targets.fat, '#ffa3c3'],
            ] as const
          ).map(([l, v, t, c]) => (
            <div key={l} className="rounded-2xl bg-white/10 p-3 backdrop-blur">
              <div className="text-[11px] font-bold text-white/65">{l}</div>
              <div className="tabular mt-0.5 text-[15px] font-extrabold">
                {fmt(v)}
                <span className="text-[11px] font-semibold text-white/55"> / {fmt(t)} g</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
                <div className="anim-grow-x h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.min(100, (v / t) * 100)}%`, background: c }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {!settings.allergyPromptDone && settings.allergies.length === 0 && (
        <Card className="flex items-center gap-3 bg-[#fff0f1]">
          <span className="text-3xl">🌾</span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-extrabold">¿Alguna alergia o intolerancia?</p>
            <p className="text-[12px] font-medium text-muted">Te avisaremos cuando un alimento la contenga.</p>
          </div>
          <Button className="min-h-10 px-4 text-[13px]" variant="dark" onClick={() => setAllergySheet(true)}>
            Indicar
          </Button>
        </Card>
      )}

      {/* Agua */}
      <Card className="p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e4f1ff] text-water">
            <Droplet size={22} fill="currentColor" />
          </span>
          <div className="flex-1">
            <p className="text-[15px] font-extrabold">Agua</p>
            <p className="tabular text-[13px] font-semibold text-muted">
              {fmt(ml / 1000, 2)} de {fmt(g.waterMl / 1000, 1)} L
            </p>
          </div>
          <IconButton label="Quitar un vaso de agua" onClick={() => setWater(ml - 250)} disabled={ml === 0} className="bg-[#f2f3ef]">
            <Minus size={18} />
          </IconButton>
          <IconButton label="Añadir un vaso de agua (250 ml)" className="bg-water text-white shadow-[0_8px_18px_-8px_rgb(46_155_255/.9)]" onClick={() => setWater(ml + 250)}>
            <Plus size={20} strokeWidth={2.6} />
          </IconButton>
        </div>
        <div className="mt-4 flex justify-between gap-1" aria-hidden>
          {Array.from({ length: glasses }, (_, i) => (
            <span key={i} className="relative h-7 flex-1 overflow-hidden rounded-t-sm rounded-b-lg bg-[#e9f2fb]" style={{ maxWidth: 28 }}>
              <span
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-water to-[#7cc2ff] transition-[height] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)]"
                style={{ height: i < filled ? '100%' : '0%', transitionDelay: `${i * 30}ms` }}
              />
            </span>
          ))}
        </div>
      </Card>

      {/* Comidas */}
      <div className="space-y-3">
        {MEALS.map((m, mi) => {
          const list = entries.filter((e) => e.meal === m.id)
          const t = round(sum(list))
          return (
            <Card key={m.id} className="anim-rise p-0" style={{ animationDelay: `${120 + mi * 60}ms` }}>
              <div className="flex items-center gap-3 p-4">
                <span className="press flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: m.tint }}>
                  {m.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[16px] font-extrabold">{m.label}</h3>
                  {list.length > 0 ? (
                    <MacroLine kcal={t.kcal} p={t.protein} c={t.carbs} f={t.fat} />
                  ) : (
                    <p className="text-xs font-medium text-[#a3aaa6]">Sin registrar</p>
                  )}
                </div>
                <IconButton
                  label={`Añadir a ${m.label}`}
                  className="bg-brand-50 text-brand-700"
                  onClick={() => {
                    setLastMeal(m.id)
                    setAdding(m.id)
                  }}
                >
                  <Plus size={22} strokeWidth={2.6} />
                </IconButton>
              </div>
              {list.length > 0 && (
                <ul className="px-2 pb-2">
                  {list.map((e) => {
                    const hit = conflicts(e.allergens, settings.allergies)
                    return (
                      <li key={e.id} className="anim-rise flex items-center gap-2 rounded-2xl px-3 py-2.5 odd:bg-[#f7f8f5]">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[14px] font-semibold">{e.name}</div>
                          <div className="tabular text-xs font-medium text-muted">
                            {e.source === 'recipe'
                              ? `${fmt(e.servings ?? 1, 1)} ración${(e.servings ?? 1) === 1 ? '' : 'es'}`
                              : `${fmt(e.grams ?? 0)} g`}
                          </div>
                          {hit.length > 0 && (
                            <div className="mt-1">
                              <AllergenBadges allergens={hit} highlight={hit} />
                            </div>
                          )}
                        </div>
                        <span className="tabular text-[14px] font-extrabold">{fmt(e.kcal)}</span>
                        <IconButton
                          label={`Eliminar ${e.name}`}
                          className="h-9 w-9 text-[#b8beba]"
                          onClick={async () => {
                            await remove('diary', e.id)
                            toast('Eliminado')
                          }}
                        >
                          <Trash2 size={16} />
                        </IconButton>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>
          )
        })}
      </div>

      <button type="button" onClick={onOpenProgress} className="block w-full text-center text-[13px] font-bold text-brand-700">
        Ver mi progreso →
      </button>
      <p className="px-4 text-center text-[11px] leading-relaxed text-[#a3aaa6]">
        Valores nutricionales estimados con fines informativos. BANTING no sustituye el consejo de un profesional sanitario.
      </p>

      <Sheet
        open={allergySheet}
        onClose={() => setAllergySheet(false)}
        title="Alergias e intolerancias"
        footer={
          <Button
            className="w-full"
            onClick={() => {
              updateSettings({ allergyPromptDone: true })
              setAllergySheet(false)
            }}
          >
            {settings.allergies.length ? 'Guardar' : 'No tengo ninguna'}
          </Button>
        }
      >
        <p className="mb-4 text-[13px] text-muted">Es un dato de salud: se guarda solo en tu móvil. Puedes cambiarlo en tu perfil.</p>
        <div className="flex flex-wrap gap-2">
          {ALLERGENS.map((a) => {
            const on = settings.allergies.includes(a.id)
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  updateSettings((s) => ({
                    ...s,
                    allergies: on ? s.allergies.filter((x) => x !== a.id) : [...s.allergies, a.id],
                  }))
                }
                className={cx(
                  'rounded-full px-3.5 py-2 text-[13px] font-bold transition active:scale-95',
                  on ? 'bg-[#e5484d] text-white' : 'bg-[#f2f3ef] text-muted',
                )}
              >
                {a.emoji} {a.label}
              </button>
            )
          })}
        </div>
      </Sheet>

      <AddFoodSheet open={adding !== null} onClose={() => setAdding(null)} date={date} meal={adding ?? lastMeal} />
    </div>
  )
}
