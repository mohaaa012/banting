import type { AllergenId, DiaryEntry, Diet, Food, Nutrients, Recipe } from '../data/types'

export const ZERO: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }

export function scale(n: Nutrients, factor: number): Nutrients {
  return {
    kcal: n.kcal * factor,
    protein: n.protein * factor,
    carbs: n.carbs * factor,
    fat: n.fat * factor,
    fiber: n.fiber * factor,
  }
}

export function add(a: Nutrients, b: Nutrients): Nutrients {
  return {
    kcal: a.kcal + b.kcal,
    protein: a.protein + b.protein,
    carbs: a.carbs + b.carbs,
    fat: a.fat + b.fat,
    fiber: a.fiber + b.fiber,
  }
}

export function sum(list: Nutrients[]): Nutrients {
  return list.reduce(add, ZERO)
}

/** Nutrientes de una cantidad en gramos de un alimento (valores por 100 g). */
export function forGrams(food: Nutrients, grams: number): Nutrients {
  return scale(food, grams / 100)
}

export function round(n: Nutrients): Nutrients {
  return {
    kcal: Math.round(n.kcal),
    protein: Math.round(n.protein * 10) / 10,
    carbs: Math.round(n.carbs * 10) / 10,
    fat: Math.round(n.fat * 10) / 10,
    fiber: Math.round(n.fiber * 10) / 10,
  }
}

export type FoodLookup = (id: string) => Food | undefined

/** Nutrientes totales de la receta completa. */
export function recipeTotal(recipe: Recipe, lookup: FoodLookup): Nutrients {
  return sum(
    recipe.ingredients.map((ing) => {
      const food = lookup(ing.foodId)
      return food ? forGrams(food, ing.grams) : ZERO
    }),
  )
}

export function recipePerServing(recipe: Recipe, lookup: FoodLookup): Nutrients {
  return scale(recipeTotal(recipe, lookup), 1 / recipe.servings)
}

export function recipeAllergens(recipe: Recipe, lookup: FoodLookup): AllergenId[] {
  const set = new Set<AllergenId>()
  for (const ing of recipe.ingredients) lookup(ing.foodId)?.allergens.forEach((a) => set.add(a))
  return [...set]
}

export function recipeDiet(recipe: Recipe, lookup: FoodLookup): Diet {
  let diet: Diet = 'vegana'
  for (const ing of recipe.ingredients) {
    const o = lookup(ing.foodId)?.origin
    if (o === 'carne' || o === 'pescado') return 'omnivora'
    if (o === 'animal') diet = 'vegetariana'
  }
  return diet
}

export function fitsDiet(recipeDietValue: Diet, userDiet: Diet): boolean {
  if (userDiet === 'omnivora') return true
  if (userDiet === 'vegetariana') return recipeDietValue !== 'omnivora'
  return recipeDietValue === 'vegana'
}

/** Gramos objetivo de cada macro a partir de las kcal y los porcentajes (4/4/9 kcal por gramo). */
export function macroTargets(kcal: number, proteinPct: number, carbsPct: number, fatPct: number) {
  return {
    protein: (kcal * proteinPct) / 100 / 4,
    carbs: (kcal * carbsPct) / 100 / 4,
    fat: (kcal * fatPct) / 100 / 9,
  }
}

export function totalsOf(entries: DiaryEntry[]): Nutrients {
  return sum(entries)
}

/** Porcentaje de energía aportado por cada macronutriente. */
export function macroSplit(n: Nutrients) {
  const p = n.protein * 4
  const c = n.carbs * 4
  const f = n.fat * 9
  const t = p + c + f
  if (t === 0) return { protein: 0, carbs: 0, fat: 0 }
  return { protein: (p / t) * 100, carbs: (c / t) * 100, fat: (f / t) * 100 }
}
