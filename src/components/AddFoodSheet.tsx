import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { conflicts } from '../data/allergens'
import { CATEGORIES } from '../data/foods'
import type { DiaryEntry, Food, FoodCategory, MealType } from '../data/types'
import { put, uid } from '../lib/db'
import { forGrams, round } from '../lib/nutrition'
import { useApp, useCollection } from '../lib/store'
import { CustomFoodForm } from './CustomFoodForm'
import {
  AllergenBadges,
  AllergyWarning,
  Button,
  cx,
  Field,
  fmt,
  inputCls,
  MacroLine,
  mealLabel,
  MEALS,
  Sheet,
  StatTile,
} from './ui'

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

export function AddFoodSheet({
  open,
  onClose,
  date,
  meal: initialMeal,
}: {
  open: boolean
  onClose: () => void
  date: string
  meal: MealType
}) {
  const { allFoods, settings, toast } = useApp()
  const diary = useCollection('diary')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<FoodCategory | 'Todas' | 'Recientes'>('Recientes')
  const [selected, setSelected] = useState<Food | null>(null)
  const [creating, setCreating] = useState(false)
  const [grams, setGrams] = useState('100')
  const [meal, setMeal] = useState<MealType>(initialMeal)
  const [lastInitial, setLastInitial] = useState(initialMeal)

  if (initialMeal !== lastInitial) {
    setLastInitial(initialMeal)
    setMeal(initialMeal)
  }

  const recentIds = useMemo(() => {
    const seen: string[] = []
    for (const e of [...diary].sort((a, b) => b.createdAt - a.createdAt)) {
      if (e.source === 'food' && !seen.includes(e.refId)) seen.push(e.refId)
      if (seen.length >= 15) break
    }
    return seen
  }, [diary])

  const results = useMemo(() => {
    const nq = normalize(q.trim())
    if (nq) return allFoods.filter((f) => normalize(f.name).includes(nq)).slice(0, 80)
    if (cat === 'Recientes') {
      const recents = recentIds.map((id) => allFoods.find((f) => f.id === id)).filter(Boolean) as Food[]
      return recents.length ? recents : allFoods.slice(0, 30)
    }
    if (cat === 'Todas') return allFoods
    return allFoods.filter((f) => f.category === cat)
  }, [q, cat, allFoods, recentIds])

  const reset = () => {
    setSelected(null)
    setCreating(false)
    setQ('')
    setGrams('100')
  }
  const close = () => {
    reset()
    onClose()
  }

  const pick = (f: Food) => {
    setSelected(f)
    setGrams(String(f.portion?.grams ?? 100))
  }

  // Cantidad entre 0 y 5 kg: evita registros absurdos por un error de tecleo.
  const g = Math.min(5000, Math.max(0, Number(grams.replace(',', '.')) || 0))
  const preview = selected ? round(forGrams(selected, g)) : null
  const hits = selected ? conflicts(selected.allergens, settings.allergies) : []

  const save = async () => {
    if (!selected || g <= 0) return
    const n = forGrams(selected, g)
    const entry: DiaryEntry = {
      id: uid(),
      date,
      meal,
      name: selected.name,
      grams: g,
      source: 'food',
      refId: selected.id,
      allergens: selected.allergens,
      createdAt: Date.now(),
      ...n,
    }
    await put('diary', entry)
    toast(`${selected.name} añadido a ${mealLabel(meal).toLowerCase()}`)
    reset()
  }

  const title = creating ? 'Crear alimento' : selected ? selected.name : `Añadir a ${mealLabel(meal).toLowerCase()}`

  return (
    <Sheet
      open={open}
      onClose={close}
      title={title}
      footer={
        selected ? (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setSelected(null)}>
              Volver
            </Button>
            <Button className="flex-1" onClick={save} disabled={g <= 0}>
              <Plus size={18} /> Añadir {fmt(preview?.kcal ?? 0)} kcal
            </Button>
          </div>
        ) : undefined
      }
    >
      {creating ? (
        <CustomFoodForm
          onCancel={() => setCreating(false)}
          onSaved={(f) => {
            setCreating(false)
            pick(f)
          }}
        />
      ) : selected && preview ? (
        <div className="space-y-4">
          <AllergyWarning hits={hits} />
          <div className="grid grid-cols-4 gap-2">
            <StatTile label="kcal" value={fmt(preview.kcal)} unit="" color="var(--color-ink)" />
            <StatTile label="Prot." value={fmt(preview.protein, 1)} unit="g" color="var(--color-protein)" />
            <StatTile label="Hidr." value={fmt(preview.carbs, 1)} unit="g" color="var(--color-carbs)" />
            <StatTile label="Grasa" value={fmt(preview.fat, 1)} unit="g" color="var(--color-fat)" />
          </div>
          <Field label="Cantidad (gramos o ml)">
            <input
              className={inputCls}
              inputMode="decimal"
              value={grams}
              onChange={(e) => setGrams(e.target.value)}
              aria-label="Cantidad en gramos"
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            {selected.portion && (
              <button
                type="button"
                className="rounded-full bg-ink px-3.5 py-2 text-[13px] font-bold text-white"
                onClick={() => setGrams(String(selected.portion!.grams))}
              >
                {selected.portion.label} ({selected.portion.grams} g)
              </button>
            )}
            {[50, 100, 150, 200].map((v) => (
              <button
                key={v}
                type="button"
                className="rounded-full bg-[#f2f3ef] px-3.5 py-2 text-[13px] font-bold text-muted"
                onClick={() => setGrams(String(v))}
              >
                {v} g
              </button>
            ))}
          </div>
          <Field label="Comida">
            <select className={inputCls} value={meal} onChange={(e) => setMeal(e.target.value as MealType)}>
              {MEALS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </Field>
          <AllergenBadges allergens={selected.allergens} highlight={settings.allergies} />
          <p className="text-xs text-muted">
            Por 100 g: {fmt(selected.kcal)} kcal · fibra {fmt(selected.fiber, 1)} g. Valores estimados: pueden variar
            según la marca. Revisa siempre la etiqueta, sobre todo los alérgenos.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative">
            <Search size={19} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#a3aaa6]" />
            <input
              className={cx(inputCls, 'pl-12')}
              placeholder="Buscar alimento…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Buscar alimento"
            />
          </div>
          {!q && (
            <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
              {(['Recientes', 'Todas', ...CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={cx(
                    'shrink-0 rounded-full px-3.5 py-2 text-[13px] font-bold transition',
                    cat === c ? 'bg-ink text-white' : 'bg-[#f2f3ef] text-muted',
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          <ul className="-mx-2">
            {results.map((f) => {
              const hit = conflicts(f.allergens, settings.allergies)
              return (
                <li key={f.id}>
                  <button type="button" onClick={() => pick(f)} className="flex w-full items-center gap-3 rounded-2xl px-2 py-3 text-left active:bg-[#f6f7f3]">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[15px] font-bold">{f.name}</span>
                        {hit.length > 0 && (
                          <span className="shrink-0 rounded-full bg-[#ffe5e7] px-2 py-0.5 text-[10px] font-extrabold text-[#c4232b]">
                            ALÉRGENO
                          </span>
                        )}
                      </div>
                      <MacroLine p={f.protein} c={f.carbs} f={f.fat} />
                    </div>
                    <div className="tabular text-right text-[15px] font-extrabold text-ink">
                      {fmt(f.kcal)}
                      <span className="block text-[10px] font-semibold text-[#a3aaa6]">kcal/100 g</span>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
          {results.length === 0 && <p className="py-6 text-center text-sm text-muted">No hay resultados para “{q}”.</p>}
          <Button variant="secondary" className="w-full" onClick={() => setCreating(true)}>
            <Plus size={18} /> Crear un alimento propio
          </Button>
        </div>
      )}
    </Sheet>
  )
}
