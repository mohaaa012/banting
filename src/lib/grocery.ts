import type { GroceryItem, PlanItem, Recipe } from '../data/types'
import type { FoodLookup } from './nutrition'

export interface NeededIngredient {
  foodId: string
  name: string
  category: string
  grams: number
}

/**
 * Algunos ingredientes se registran ya cocinados (para calcular bien los nutrientes),
 * pero en el súper se compran crudos/secos. [id comprado, factor de peso]
 */
const SHOP_AS: Record<string, [string, number]> = {
  arroz_cocido: ['arroz_crudo', 0.37],
  pasta_cocida: ['pasta_seca', 0.4],
  pollo_plancha: ['pollo_crudo', 1.35],
}

/** Suma los ingredientes necesarios para una lista de (receta, raciones). */
export function ingredientsFor(
  items: { recipe: Recipe; servings: number }[],
  lookup: FoodLookup,
): NeededIngredient[] {
  const acc = new Map<string, NeededIngredient>()
  for (const { recipe, servings } of items) {
    const factor = servings / recipe.servings
    for (const ing of recipe.ingredients) {
      const swap = SHOP_AS[ing.foodId]
      const food = lookup(swap ? swap[0] : ing.foodId)
      if (!food) continue
      const prev = acc.get(food.id)
      const grams = ing.grams * factor * (swap ? swap[1] : 1)
      if (prev) prev.grams += grams
      else acc.set(food.id, { foodId: food.id, name: food.name, category: food.category, grams })
    }
  }
  return [...acc.values()].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
}

export function planToIngredients(
  plan: PlanItem[],
  recipes: Map<string, Recipe>,
  lookup: FoodLookup,
): NeededIngredient[] {
  const items = plan.flatMap((p) => {
    const recipe = recipes.get(p.recipeId)
    return recipe ? [{ recipe, servings: p.servings }] : []
  })
  return ingredientsFor(items, lookup)
}

/** Redondea a una cantidad práctica para la compra. */
export function practicalGrams(g: number): number {
  if (g < 10) return Math.ceil(g)
  if (g < 100) return Math.ceil(g / 5) * 5
  return Math.ceil(g / 10) * 10
}

/**
 * Fusiona ingredientes nuevos en la lista existente: si ya hay un artículo sin marcar
 * con el mismo nombre, suma los gramos en lugar de duplicarlo.
 */
export function mergeIntoList(
  list: GroceryItem[],
  needed: NeededIngredient[],
  makeId: () => string,
  now = Date.now(),
): GroceryItem[] {
  const out: GroceryItem[] = []
  for (const n of needed) {
    const existing = list.find((i) => !i.checked && i.name.toLowerCase() === n.name.toLowerCase())
    if (existing) {
      out.push({ ...existing, grams: practicalGrams((existing.grams ?? 0) + n.grams) })
    } else {
      out.push({
        id: makeId(),
        name: n.name,
        grams: practicalGrams(n.grams),
        category: n.category,
        checked: false,
        createdAt: now,
      })
    }
  }
  return out
}
