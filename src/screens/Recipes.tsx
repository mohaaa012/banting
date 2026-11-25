import { Clock, Heart, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { conflicts } from '../data/allergens'
import { DEFAULT_ART, RECIPE_ART } from '../data/recipeArt'
import { RECIPES } from '../data/recipes'
import type { MealType, Recipe } from '../data/types'
import { RecipeDetail } from '../components/RecipeDetail'
import { Chip, cx, Empty, fmt, inputCls, Segmented } from '../components/ui'
import { fitsDiet, recipeAllergens, recipeDiet, recipePerServing } from '../lib/nutrition'
import { useApp } from '../lib/store'
import { Plan } from './Plan'

type Filter = 'todas' | 'favoritas' | MealType

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'favoritas', label: '♥ Favoritas' },
  { id: 'desayuno', label: 'Desayuno' },
  { id: 'comida', label: 'Comida' },
  { id: 'cena', label: 'Cena' },
  { id: 'merienda', label: 'Merienda' },
  { id: 'snack', label: 'Picoteo' },
]

export function Recipes() {
  const [view, setView] = useState<'recetas' | 'plan'>('recetas')
  return (
    <div className="space-y-4">
      <Segmented
        options={[
          { id: 'recetas', label: 'Recetario' },
          { id: 'plan', label: 'Mi semana' },
        ]}
        value={view}
        onChange={setView}
      />
      {view === 'recetas' ? <RecipeBook /> : <Plan />}
    </div>
  )
}

function RecipeBook() {
  const { lookup, settings } = useApp()
  const [filter, setFilter] = useState<Filter>('todas')
  const [q, setQ] = useState('')
  const [safeOnly, setSafeOnly] = useState(true)
  const [open, setOpen] = useState<Recipe | null>(null)

  const list = useMemo(() => {
    const nq = q.trim().toLowerCase()
    return RECIPES.filter((r) => {
      if (filter === 'favoritas' && !settings.favorites.includes(r.id)) return false
      if (filter !== 'todas' && filter !== 'favoritas' && !r.meals.includes(filter)) return false
      if (!fitsDiet(recipeDiet(r, lookup), settings.diet)) return false
      if (safeOnly && conflicts(recipeAllergens(r, lookup), settings.allergies).length) return false
      if (nq && !r.name.toLowerCase().includes(nq)) return false
      return true
    })
  }, [filter, q, safeOnly, settings, lookup])

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search size={19} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#a3aaa6]" />
        <input
          className={cx(inputCls, 'bg-white pl-12 shadow-[var(--shadow-soft)]')}
          placeholder="Buscar recetas"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Buscar receta"
        />
      </div>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {FILTERS.map((f) => (
          <Chip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </Chip>
        ))}
      </div>
      {settings.allergies.length > 0 && (
        <label className="flex items-center gap-2 px-1 text-[13px] font-semibold text-muted">
          <input type="checkbox" checked={safeOnly} onChange={(e) => setSafeOnly(e.target.checked)} className="h-4 w-4 accent-brand-600" />
          Ocultar recetas con mis alérgenos
        </label>
      )}
      {settings.diet !== 'omnivora' && (
        <p className="px-1 text-xs font-medium text-muted">Mostrando recetas compatibles con tu dieta {settings.diet}.</p>
      )}

      {list.length === 0 ? (
        <Empty icon="🍳" title="Nada por aquí" text="No hay recetas con estos filtros. Prueba con otra categoría." />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {list.map((r, i) => {
            const per = recipePerServing(r, lookup)
            const hits = conflicts(recipeAllergens(r, lookup), settings.allergies)
            const art = RECIPE_ART[r.id] ?? DEFAULT_ART
            const fav = settings.favorites.includes(r.id)
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setOpen(r)}
                className="group anim-rise block min-w-0 overflow-hidden rounded-[26px] bg-white text-left shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] active:scale-[.97]"
                style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
              >
                <div className="relative flex h-32 items-center justify-center" style={{ background: `linear-gradient(145deg, ${art.from}, ${art.to})` }}>
                  <span className="text-[56px] drop-shadow-[0_8px_10px_rgb(0_0_0/.12)] transition-transform duration-300 group-active:scale-110 group-hover:-translate-y-1 group-hover:rotate-[-6deg]">{art.emoji}</span>
                  {art.side[0] && <span className="absolute bottom-3 left-3 text-2xl opacity-90">{art.side[0]}</span>}
                  {art.side[1] && <span className="absolute top-3 right-10 text-xl opacity-80">{art.side[1]}</span>}
                  {fav && (
                    <span className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90">
                      <Heart size={14} className="fill-[#f2558a] text-[#f2558a]" />
                    </span>
                  )}
                  {hits.length > 0 && (
                    <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#e5484d] px-2 py-0.5 text-[10px] font-extrabold text-white">
                      ALÉRGENO
                    </span>
                  )}
                </div>
                <div className="p-3.5">
                  <h3 className="line-clamp-2 min-h-[2.5em] text-[14px] leading-tight font-extrabold">{r.name}</h3>
                  <div className="mt-2 flex items-center justify-between text-[12px] font-semibold text-muted">
                    <span className="tabular rounded-full bg-brand-50 px-2 py-0.5 font-extrabold text-brand-800">{fmt(per.kcal)} kcal</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {r.minutes}′
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
      <RecipeDetail recipe={open} onClose={() => setOpen(null)} />
    </div>
  )
}
