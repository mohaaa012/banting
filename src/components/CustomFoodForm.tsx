import { useState } from 'react'
import { ALLERGENS } from '../data/allergens'
import type { AllergenId, Food } from '../data/types'
import { put, uid } from '../lib/db'
import { useApp } from '../lib/store'
import { LIMITS, validFood } from '../lib/validate'
import { Button, cx, Field, inputCls } from './ui'

const num = (s: string) => Math.max(0, Number(s.replace(',', '.')) || 0)

export function CustomFoodForm({ onSaved, onCancel }: { onSaved: (f: Food) => void; onCancel: () => void }) {
  const { toast } = useApp()
  const [name, setName] = useState('')
  const [v, setV] = useState({ kcal: '', protein: '', carbs: '', fat: '', fiber: '' })
  const [portionLabel, setPortionLabel] = useState('')
  const [portionGrams, setPortionGrams] = useState('')
  const [allergens, setAllergens] = useState<AllergenId[]>([])

  const valid = name.trim().length > 1 && v.kcal !== ''
  const macroKcal = num(v.protein) * 4 + num(v.carbs) * 4 + num(v.fat) * 9
  const mismatch = num(v.kcal) > 0 && macroKcal > 0 && Math.abs(macroKcal - num(v.kcal)) / num(v.kcal) > 0.3

  const [error, setError] = useState<string | null>(null)

  const save = async () => {
    const draft: Food = {
      id: `custom-${uid()}`,
      name: name.trim(),
      category: 'Mis alimentos',
      kcal: num(v.kcal),
      protein: num(v.protein),
      carbs: num(v.carbs),
      fat: num(v.fat),
      fiber: num(v.fiber),
      allergens,
      custom: true,
      portion: portionLabel.trim() && num(portionGrams) > 0 ? { label: portionLabel.trim(), grams: num(portionGrams) } : undefined,
    }
    let food: Food
    try {
      food = validFood(draft)
    } catch (e) {
      setError(`Revisa los valores: ${(e as Error).message}.`)
      return
    }
    setError(null)
    await put('customFoods', food)
    toast('Alimento guardado en tu dispositivo')
    onSaved(food)
  }

  const fields: [keyof typeof v, string][] = [
    ['kcal', 'Energía (kcal)'],
    ['protein', 'Proteína (g)'],
    ['carbs', 'Hidratos (g)'],
    ['fat', 'Grasa (g)'],
    ['fiber', 'Fibra (g)'],
  ]

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Copia los valores “por 100 g” de la etiqueta del producto.</p>
      <Field label="Nombre">
        <input className={inputCls} value={name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} placeholder="Ej.: Yogur de mi marca" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        {fields.map(([k, l]) => (
          <Field key={k} label={`${l} /100 g`}>
            <input className={inputCls} inputMode="decimal" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
          </Field>
        ))}
      </div>
      {mismatch && (
        <p className="rounded-2xl bg-[#fff6e0] p-3 text-xs text-[#7a5300]">
          Las kcal no cuadran con los macros (≈{Math.round(macroKcal)} kcal). Revisa la etiqueta por si hay un error.
        </p>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Porción habitual (opcional)">
          <input className={inputCls} value={portionLabel} maxLength={40} onChange={(e) => setPortionLabel(e.target.value)} placeholder="1 unidad" />
        </Field>
        <Field label="Gramos de la porción">
          <input className={inputCls} inputMode="decimal" value={portionGrams} onChange={(e) => setPortionGrams(e.target.value)} />
        </Field>
      </div>
      <div>
        <span className="mb-2 block text-xs font-semibold text-muted">Alérgenos que declara la etiqueta</span>
        <div className="flex flex-wrap gap-2">
          {ALLERGENS.map((a) => {
            const on = allergens.includes(a.id)
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={on}
                onClick={() => setAllergens(on ? allergens.filter((x) => x !== a.id) : [...allergens, a.id])}
                className={cx(
                  'rounded-full px-3.5 py-2 text-[13px] font-bold',
                  on ? 'bg-[#e5484d] text-white' : 'bg-[#f2f3ef] text-muted',
                )}
              >
                {a.emoji} {a.label}
              </button>
            )
          })}
        </div>
      </div>
      {error && (
        <p className="rounded-2xl bg-[#fff0f1] p-3 text-[13px] font-semibold text-[#a3141c]" role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button className="flex-1" disabled={!valid} onClick={save}>
          Guardar alimento
        </Button>
      </div>
    </div>
  )
}
