import { CalendarPlus, Clock, Heart, ListPlus, Minus, NotebookPen, Plus } from 'lucide-react'
import { useState } from 'react'
import { conflicts } from '../data/allergens'
import type { MealType, Recipe } from '../data/types'
import { addDays, prettyDate, today } from '../lib/dates'
import { getAll, put, putMany, uid } from '../lib/db'
import { ingredientsFor, mergeIntoList } from '../lib/grocery'
import { recipeAllergens, recipeDiet, recipePerServing, round, scale } from '../lib/nutrition'
import { useApp } from '../lib/store'
import { DEFAULT_ART, RECIPE_ART } from '../data/recipeArt'
import { AllergenBadges, AllergyWarning, Button, Field, fmt, IconButton, inputCls, mealLabel, MEALS, Sheet, StatTile } from './ui'

const DIET_LABEL = { vegana: '🌱 Vegana', vegetariana: '🥚 Vegetariana', omnivora: '' }

export function RecipeDetail({ recipe, onClose }: { recipe: Recipe | null; onClose: () => void }) {
  const { lookup, settings, updateSettings, toast } = useApp()
  const [servings, setServings] = useState(1)
  const [mode, setMode] = useState<null | 'diary' | 'plan'>(null)
  const [meal, setMeal] = useState<MealType>('comida')
  const [date, setDate] = useState(today())
  const [shownId, setShownId] = useState<string | null>(null)

  if (recipe && recipe.id !== shownId) {
    setShownId(recipe.id)
    setServings(1)
    setMode(null)
    setMeal(recipe.meals[0] ?? 'comida')
    setDate(today())
  }
  if (!recipe) return null

  const per = recipePerServing(recipe, lookup)
  const total = round(scale(per, servings))
  const allergens = recipeAllergens(recipe, lookup)
  const hits = conflicts(allergens, settings.allergies)
  const diet = recipeDiet(recipe, lookup)
  const fav = settings.favorites.includes(recipe.id)
  const factor = servings / recipe.servings
  const art = RECIPE_ART[recipe.id] ?? DEFAULT_ART

  const logToDiary = async () => {
    await put('diary', {
      id: uid(),
      date,
      meal,
      name: recipe.name,
      servings,
      source: 'recipe',
      refId: recipe.id,
      allergens,
      createdAt: Date.now(),
      ...scale(per, servings),
    })
    toast(`Añadido al diario: ${prettyDate(date).toLowerCase()}, ${mealLabel(meal).toLowerCase()}`)
    setMode(null)
  }

  const addToPlan = async () => {
    await put('plan', { id: uid(), date, meal, recipeId: recipe.id, servings })
    toast(`Planificado para ${prettyDate(date).toLowerCase()}`)
    setMode(null)
  }

  const addToGrocery = async () => {
    const list = await getAll('grocery')
    const needed = ingredientsFor([{ recipe, servings }], lookup)
    await putMany('grocery', mergeIntoList(list, needed, uid))
    toast(`${needed.length} ingredientes añadidos a la compra`)
  }

  const dateOptions = Array.from({ length: 8 }, (_, i) => addDays(today(), i - (mode === 'diary' ? 1 : 0)))

  return (
    <Sheet
      open
      onClose={onClose}
      title={recipe.name}
      hero={
        <div className="relative flex h-44 shrink-0 items-center justify-center" style={{ background: `linear-gradient(145deg, ${art.from}, ${art.to})` }}>
          <span className="anim-bob text-[88px] drop-shadow-[0_14px_16px_rgb(0_0_0/.15)]">{art.emoji}</span>
          {art.side[0] && (
            <span className="anim-float absolute bottom-5 left-8 text-4xl" style={{ '--r': '-10deg' } as React.CSSProperties}>
              {art.side[0]}
            </span>
          )}
          {art.side[1] && (
            <span className="anim-float absolute top-8 right-10 text-3xl" style={{ '--r': '12deg', animationDelay: '-2s' } as React.CSSProperties}>
              {art.side[1]}
            </span>
          )}
        </div>
      }
      footer={
        mode ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label="Día">
                <select className={inputCls} value={date} onChange={(e) => setDate(e.target.value)}>
                  {dateOptions.map((d) => (
                    <option key={d} value={d}>
                      {prettyDate(d)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Comida">
                <select className={inputCls} value={meal} onChange={(e) => setMeal(e.target.value as MealType)}>
                  {MEALS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setMode(null)}>
                Cancelar
              </Button>
              <Button className="flex-1" onClick={mode === 'diary' ? logToDiary : addToPlan}>
                {mode === 'diary' ? 'Añadir al diario' : 'Añadir al plan'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <Button variant="secondary" className="min-h-16 flex-col gap-1 py-2 text-[13px]" onClick={() => setMode('diary')}>
              <NotebookPen size={18} /> Diario
            </Button>
            <Button variant="secondary" className="min-h-16 flex-col gap-1 py-2 text-[13px]" onClick={() => setMode('plan')}>
              <CalendarPlus size={18} /> Plan
            </Button>
            <Button variant="secondary" className="min-h-16 flex-col gap-1 py-2 text-[13px]" onClick={addToGrocery}>
              <ListPlus size={18} /> Compra
            </Button>
          </div>
        )
      }
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm text-muted">{recipe.description}</p>
          <IconButton
            label={fav ? 'Quitar de favoritas' : 'Marcar como favorita'}
            onClick={() =>
              updateSettings((s) => ({
                ...s,
                favorites: fav ? s.favorites.filter((x) => x !== recipe.id) : [...s.favorites, recipe.id],
              }))
            }
            className={fav ? 'text-[#f2558a]' : 'text-[#a3aaa6]'}
          >
            <Heart size={20} fill={fav ? 'currentColor' : 'none'} />
          </IconButton>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock size={14} /> {recipe.minutes} min
          </span>
          <span>Receta para {recipe.servings} {recipe.servings === 1 ? 'ración' : 'raciones'}</span>
          {DIET_LABEL[diet] && <span>{DIET_LABEL[diet]}</span>}
        </div>

        <AllergyWarning hits={hits} />

        <div className="flex items-center justify-between rounded-2xl bg-[#f6f7f3] py-2 pr-2 pl-4">
          <span className="text-[15px] font-bold">Raciones</span>
          <div className="flex items-center gap-3">
            <IconButton className="bg-white shadow-[var(--shadow-soft)]" label="Menos raciones" onClick={() => setServings(Math.max(0.5, servings - 0.5))}>
              <Minus size={18} />
            </IconButton>
            <span className="tabular w-10 text-center text-lg font-extrabold">{fmt(servings, 1)}</span>
            <IconButton className="bg-white shadow-[var(--shadow-soft)]" label="Más raciones" onClick={() => setServings(Math.min(20, servings + 0.5))}>
              <Plus size={18} />
            </IconButton>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          <StatTile label="kcal" value={fmt(total.kcal)} unit="" color="var(--color-ink)" />
          <StatTile label="Prot." value={fmt(total.protein)} unit="g" color="var(--color-protein)" />
          <StatTile label="Hidr." value={fmt(total.carbs)} unit="g" color="var(--color-carbs)" />
          <StatTile label="Grasa" value={fmt(total.fat)} unit="g" color="var(--color-fat)" />
        </div>

        <section>
          <h3 className="mb-3 text-[17px] font-extrabold">Ingredientes</h3>
          <ul className="space-y-2 text-[15px]">
            {recipe.ingredients.map((i) => {
              const f = lookup(i.foodId)
              return (
                <li key={i.foodId} className="flex justify-between gap-2 border-b border-line pb-2 last:border-0">
                  <span>{f?.name ?? i.foodId}</span>
                  <span className="tabular shrink-0 font-semibold text-muted">{fmt(i.grams * factor)} g</span>
                </li>
              )
            })}
            {recipe.extras?.map((x) => (
              <li key={x} className="text-[13px] text-muted">
                {x}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="mb-3 text-[17px] font-extrabold">Preparación</h3>
          <ol className="space-y-3 text-[15px] leading-relaxed text-[#3b4540]">
            {recipe.steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-extrabold text-white">
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h3 className="mb-2 text-[15px] font-extrabold">Alérgenos</h3>
          {allergens.length ? (
            <AllergenBadges allergens={allergens} highlight={settings.allergies} />
          ) : (
            <p className="text-xs text-muted">Sin alérgenos de declaración obligatoria en los ingredientes base.</p>
          )}
          <p className="mt-2 text-[11px] text-[#a3aaa6]">
            Calculado a partir de los ingredientes genéricos. Los productos concretos que uses pueden contener otros
            alérgenos o trazas: revisa sus etiquetas.
          </p>
        </section>
      </div>
    </Sheet>
  )
}
