import { Check, ChevronLeft, ChevronRight, ListPlus, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { conflicts } from '../data/allergens'
import { RECIPES } from '../data/recipes'
import type { MealType, PlanItem } from '../data/types'
import { Button, Card, cx, Empty, fmt, IconButton, Sheet } from '../components/ui'
import { addDays, dayMonth, prettyDate, shortWeekday, today, weekDays, weekStart } from '../lib/dates'
import { getAll, put, putMany, remove, uid } from '../lib/db'
import { mergeIntoList, planToIngredients } from '../lib/grocery'
import { fitsDiet, recipeAllergens, recipeDiet, recipePerServing, scale } from '../lib/nutrition'
import { useApp, useCollection } from '../lib/store'

const PLAN_MEALS: { id: MealType; label: string }[] = [
  { id: 'desayuno', label: 'Desayuno' },
  { id: 'comida', label: 'Comida' },
  { id: 'merienda', label: 'Merienda' },
  { id: 'cena', label: 'Cena' },
]
const recipeMap = new Map(RECIPES.map((r) => [r.id, r]))

export function Plan() {
  const { lookup, settings, toast } = useApp()
  const plan = useCollection('plan')
  const diary = useCollection('diary')
  const [start, setStart] = useState(weekStart(today()))
  const [picking, setPicking] = useState<{ date: string; meal: MealType } | null>(null)
  const days = weekDays(start)

  const weekItems = useMemo(() => plan.filter((p) => days.includes(p.date)), [plan, days])

  const logged = (p: PlanItem) => diary.some((d) => d.source === 'recipe' && d.refId === p.recipeId && d.date === p.date && d.meal === p.meal)

  const logItem = async (p: PlanItem) => {
    const r = recipeMap.get(p.recipeId)
    if (!r) return
    await put('diary', {
      id: uid(),
      date: p.date,
      meal: p.meal,
      name: r.name,
      servings: p.servings,
      source: 'recipe',
      refId: r.id,
      allergens: recipeAllergens(r, lookup),
      createdAt: Date.now(),
      ...scale(recipePerServing(r, lookup), p.servings),
    })
    toast('Registrado en tu diario')
  }

  const toGrocery = async () => {
    const pending = weekItems.filter((p) => p.date >= today())
    if (!pending.length) {
      toast('No hay comidas planificadas a partir de hoy')
      return
    }
    const needed = planToIngredients(pending, recipeMap, lookup)
    const list = await getAll('grocery')
    await putMany('grocery', mergeIntoList(list, needed, uid))
    toast(`Lista de la compra actualizada (${needed.length} productos)`)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-2xl bg-white p-1 shadow-[var(--shadow-soft)]">
        <IconButton label="Semana anterior" onClick={() => setStart(addDays(start, -7))}>
          <ChevronLeft size={22} />
        </IconButton>
        <button type="button" className="tabular text-[15px] font-extrabold" onClick={() => setStart(weekStart(today()))}>
          {dayMonth(days[0])} – {dayMonth(days[6])}
        </button>
        <IconButton label="Semana siguiente" onClick={() => setStart(addDays(start, 7))}>
          <ChevronRight size={22} />
        </IconButton>
      </div>

      <Button variant="dark" className="w-full" onClick={toGrocery} disabled={!weekItems.length}>
        <ListPlus size={18} /> Generar lista de la compra
      </Button>

      {!weekItems.length && (
        <Empty
          icon="🗓️"
          title="Semana sin planificar"
          text="Pulsa + en cualquier comida para añadir una receta. Luego genera la lista de la compra con un toque."
        />
      )}

      {days.map((d) => {
        const items = weekItems.filter((p) => p.date === d)
        const kcal = items.reduce((acc, p) => {
          const r = recipeMap.get(p.recipeId)
          return acc + (r ? recipePerServing(r, lookup).kcal * p.servings : 0)
        }, 0)
        const isToday = d === today()
        return (
          <Card key={d} className={cx('p-4', isToday && 'ring-2 ring-brand-500')}>
            <div className="mb-3 flex items-baseline justify-between">
              <h3 className="text-[16px] font-extrabold capitalize">
                {shortWeekday(d)} <span className="font-normal text-muted">{dayMonth(d)}</span>
                {isToday && <span className="ml-2 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-extrabold text-white uppercase">hoy</span>}
              </h3>
              {kcal > 0 && <span className="tabular text-xs font-bold text-muted">{fmt(kcal)} kcal</span>}
            </div>
            <div className="space-y-1.5">
              {PLAN_MEALS.map((m) => {
                const slot = items.filter((p) => p.meal === m.id)
                return (
                  <div key={m.id} className="flex items-start gap-2">
                    <span className="w-20 shrink-0 pt-2 text-xs font-bold text-[#a3aaa6]">{m.label}</span>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                      {slot.map((p) => {
                        const r = recipeMap.get(p.recipeId)
                        const done = logged(p)
                        return (
                          <div
                            key={p.id}
                            className={cx(
                              'flex max-w-full items-center gap-1 rounded-xl py-1 pr-1 pl-2.5 text-xs font-semibold',
                              done ? 'bg-brand-100 text-brand-800' : 'bg-[#f2f3ef] text-ink',
                            )}
                          >
                            <span className="truncate">
                              {r?.name ?? '¿?'}
                              {p.servings !== 1 && ` ×${fmt(p.servings, 1)}`}
                            </span>
                            {!done && (
                              <button
                                type="button"
                                aria-label={`Registrar ${r?.name} en el diario`}
                                title="Registrar en el diario"
                                className="rounded p-1 text-brand-700 active:bg-white"
                                onClick={() => logItem(p)}
                              >
                                <Check size={14} />
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`Quitar ${r?.name} del plan`}
                              className="rounded p-1 text-[#a3aaa6] active:bg-white"
                              onClick={() => remove('plan', p.id)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )
                      })}
                      <button
                        type="button"
                        aria-label={`Añadir receta a ${m.label.toLowerCase()} del ${prettyDate(d)}`}
                        onClick={() => setPicking({ date: d, meal: m.id })}
                        className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-dashed border-[#dfe3df] text-[#a3aaa6] active:bg-[#f6f7f3]"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        )
      })}

      <RecipePicker
        target={picking}
        onClose={() => setPicking(null)}
        onPick={async (recipeId, servings) => {
          if (!picking) return
          await put('plan', { id: uid(), date: picking.date, meal: picking.meal, recipeId, servings })
          setPicking(null)
          toast('Añadido al plan')
        }}
        settingsAllergies={settings.allergies}
      />
    </div>
  )
}

function RecipePicker({
  target,
  onClose,
  onPick,
  settingsAllergies,
}: {
  target: { date: string; meal: MealType } | null
  onClose: () => void
  onPick: (recipeId: string, servings: number) => void
  settingsAllergies: string[]
}) {
  const { lookup, settings } = useApp()
  const [servings, setServings] = useState(1)
  const [all, setAll] = useState(false)
  if (!target) return null
  const options = RECIPES.filter(
    (r) =>
      fitsDiet(recipeDiet(r, lookup), settings.diet) &&
      (all || r.meals.includes(target.meal)) &&
      !conflicts(recipeAllergens(r, lookup), settings.allergies).length,
  )
  const hiddenByAllergy = settingsAllergies.length > 0
  return (
    <Sheet open onClose={onClose} title={`${prettyDate(target.date)} · ${PLAN_MEALS.find((m) => m.id === target.meal)?.label}`}>
      <div className="mb-3 flex items-center justify-between">
        <label className="flex items-center gap-2 text-xs text-muted">
          <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="accent-brand-600" />
          Ver recetas de otras comidas
        </label>
        <div className="flex items-center gap-1 text-sm">
          <span className="text-xs text-muted">Raciones</span>
          <select
            value={servings}
            onChange={(e) => setServings(Number(e.target.value))}
            className="rounded-lg bg-[#f2f3ef] px-2 py-1 text-sm"
            aria-label="Raciones"
          >
            {[0.5, 1, 1.5, 2, 3, 4].map((s) => (
              <option key={s} value={s}>
                {fmt(s, 1)}
              </option>
            ))}
          </select>
        </div>
      </div>
      {hiddenByAllergy && <p className="mb-2 text-xs text-muted">Se ocultan las recetas con tus alérgenos.</p>}
      <ul className="divide-y divide-line">
        {options.map((r) => (
          <li key={r.id}>
            <button type="button" className="flex w-full items-center justify-between py-3 text-left" onClick={() => onPick(r.id, servings)}>
              <span className="font-medium">{r.name}</span>
              <span className="text-xs text-muted">{fmt(recipePerServing(r, lookup).kcal * servings)} kcal</span>
            </button>
          </li>
        ))}
      </ul>
      {!options.length && <p className="py-6 text-center text-sm text-muted">No hay recetas compatibles para esta comida.</p>}
    </Sheet>
  )
}
