import { ALLERGENS } from '../data/allergens'
import type { AllergenId, DiaryEntry, Diet, Food, GroceryItem, MealType, PlanItem, Settings } from '../data/types'
import { DEFAULT_SETTINGS, MAX_KCAL, MIN_KCAL } from './settings'
import type { WaterDay } from './db'

/**
 * Validación estricta de todo dato que entra desde fuera del código:
 * archivos importados, LocalStorage (que alguien podría manipular) y formularios.
 * Regla: se construyen objetos NUEVOS solo con los campos conocidos, con tipo, longitud y rango comprobados.
 * Nada se copia "tal cual" (evita campos inesperados y claves como __proto__).
 */

export class ValidationError extends Error {}

export const LIMITS = {
  importBytes: 5 * 1024 * 1024, // 5 MB: una copia real de varios años ocupa bastante menos
  diary: 50_000,
  customFoods: 2_000,
  water: 10_000,
  plan: 10_000,
  grocery: 2_000,
  name: 80,
  note: 300,
  id: 100,
  grams: 5_000,
  servings: 20,
  waterMl: 10_000,
  favorites: 500,
} as const

const ALLERGEN_IDS = new Set<string>(ALLERGENS.map((a) => a.id))
const MEALS = new Set<string>(['desayuno', 'comida', 'merienda', 'cena', 'snack'])
const DIETS = new Set<string>(['omnivora', 'vegetariana', 'vegana'])
const DATE_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
const ID_RE = /^[A-Za-z0-9_.:-]{1,100}$/
// Caracteres de control (salvo tabulador y saltos de línea) y marcas de dirección bidi usadas para engañar al lector.
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/g

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

export function cleanText(v: unknown, max: number = LIMITS.name): string {
  if (typeof v !== 'string') throw new ValidationError('texto no válido')
  const s = v.replace(CONTROL_RE, '').trim()
  if (s.length > max) throw new ValidationError(`texto demasiado largo (máx. ${max})`)
  return s
}

export function num(v: unknown, min: number, max: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) {
    throw new ValidationError(`número fuera de rango (${min}–${max})`)
  }
  return v
}

function id(v: unknown): string {
  if (typeof v !== 'string' || !ID_RE.test(v)) throw new ValidationError('identificador no válido')
  return v
}
function date(v: unknown): string {
  if (typeof v !== 'string' || !DATE_RE.test(v)) throw new ValidationError('fecha no válida')
  return v
}
function meal(v: unknown): MealType {
  if (typeof v !== 'string' || !MEALS.has(v)) throw new ValidationError('comida no válida')
  return v as MealType
}
function allergens(v: unknown): AllergenId[] {
  if (!Array.isArray(v) || v.length > ALLERGEN_IDS.size) throw new ValidationError('alérgenos no válidos')
  const out = new Set<AllergenId>()
  for (const a of v) {
    if (typeof a !== 'string' || !ALLERGEN_IDS.has(a)) throw new ValidationError('alérgeno desconocido')
    out.add(a as AllergenId)
  }
  return [...out]
}
const optional = <T>(v: unknown, f: (x: unknown) => T): T | undefined => (v === undefined || v === null ? undefined : f(v))

/** Nutrientes por 100 g de un alimento: rangos físicamente posibles. */
export function per100g(v: Record<string, unknown>) {
  const n = {
    kcal: num(v.kcal, 0, 900),
    protein: num(v.protein, 0, 100),
    carbs: num(v.carbs, 0, 100),
    fat: num(v.fat, 0, 100),
    fiber: num(v.fiber ?? 0, 0, 100),
  }
  if (n.protein + n.carbs + n.fat > 100.5) throw new ValidationError('los macronutrientes suman más de 100 g por 100 g')
  return n
}

/** Nutrientes ya calculados de un registro (pueden ser de varias raciones). */
function entryNutrients(v: Record<string, unknown>) {
  return {
    kcal: num(v.kcal, 0, 50_000),
    protein: num(v.protein, 0, 5_000),
    carbs: num(v.carbs, 0, 5_000),
    fat: num(v.fat, 0, 5_000),
    fiber: num(v.fiber ?? 0, 0, 5_000),
  }
}

export function validFood(v: unknown): Food {
  if (!isObj(v)) throw new ValidationError('alimento no válido')
  const portion = optional(v.portion, (p) => {
    if (!isObj(p)) throw new ValidationError('porción no válida')
    return { label: cleanText(p.label, 40), grams: num(p.grams, 0.1, LIMITS.grams) }
  })
  return {
    id: id(v.id),
    name: cleanText(v.name) || 'Sin nombre',
    category: 'Mis alimentos',
    ...per100g(v),
    allergens: allergens(v.allergens ?? []),
    portion,
    custom: true,
  }
}

export function validDiaryEntry(v: unknown): DiaryEntry {
  if (!isObj(v)) throw new ValidationError('registro no válido')
  if (v.source !== 'food' && v.source !== 'recipe') throw new ValidationError('origen de registro no válido')
  return {
    id: id(v.id),
    date: date(v.date),
    meal: meal(v.meal),
    name: cleanText(v.name) || 'Sin nombre',
    grams: optional(v.grams, (g) => num(g, 0, LIMITS.grams)),
    servings: optional(v.servings, (s) => num(s, 0, LIMITS.servings)),
    source: v.source,
    refId: id(v.refId),
    allergens: allergens(v.allergens ?? []),
    createdAt: num(v.createdAt, 0, 8.64e15),
    ...entryNutrients(v),
  }
}

export function validWater(v: unknown): WaterDay {
  if (!isObj(v)) throw new ValidationError('agua no válida')
  return { date: date(v.date), ml: num(v.ml, 0, LIMITS.waterMl) }
}

export function validPlanItem(v: unknown): PlanItem {
  if (!isObj(v)) throw new ValidationError('plan no válido')
  return {
    id: id(v.id),
    date: date(v.date),
    meal: meal(v.meal),
    recipeId: id(v.recipeId),
    servings: num(v.servings, 0.5, LIMITS.servings),
  }
}

export function validGrocery(v: unknown): GroceryItem {
  if (!isObj(v)) throw new ValidationError('artículo no válido')
  return {
    id: id(v.id),
    name: cleanText(v.name) || 'Sin nombre',
    grams: optional(v.grams, (g) => num(g, 0, 100_000)),
    note: optional(v.note, (n) => cleanText(n, LIMITS.note)),
    category: cleanText(v.category ?? 'Otros', 40) || 'Otros',
    checked: v.checked === true,
    createdAt: num(v.createdAt ?? 0, 0, 8.64e15),
  }
}

/**
 * Ajustes: nunca lanza. Lo que no sea válido vuelve al valor por defecto,
 * para que un LocalStorage corrupto o manipulado no rompa la app ni salte los límites de seguridad.
 */
export function sanitizeSettings(v: unknown): Settings {
  const d = structuredClone(DEFAULT_SETTINGS)
  if (!isObj(v)) return d
  const pick = <T>(f: () => T, fallback: T): T => {
    try {
      return f()
    } catch {
      return fallback
    }
  }
  const g = isObj(v.goals) ? v.goals : {}
  const goals = {
    kcal: pick(() => Math.round(num(g.kcal, MIN_KCAL, MAX_KCAL)), d.goals.kcal),
    proteinPct: pick(() => num(g.proteinPct, 5, 80), d.goals.proteinPct),
    carbsPct: pick(() => num(g.carbsPct, 5, 80), d.goals.carbsPct),
    fatPct: pick(() => num(g.fatPct, 5, 80), d.goals.fatPct),
    waterMl: pick(() => num(g.waterMl, 500, 6000), d.goals.waterMl),
  }
  if (Math.round(goals.proteinPct + goals.carbsPct + goals.fatPct) !== 100) {
    goals.proteinPct = d.goals.proteinPct
    goals.carbsPct = d.goals.carbsPct
    goals.fatPct = d.goals.fatPct
  }
  return {
    onboarded: v.onboarded === true,
    ageConfirmed: v.ageConfirmed === true,
    legalVersionAccepted: pick(() => cleanText(v.legalVersionAccepted, 20) || null, null),
    legalAcceptedAt: pick(() => num(v.legalAcceptedAt, 0, 8.64e15), null),
    goals,
    allergies: pick(() => allergens(v.allergies), []),
    allergyNotes: pick(() => cleanText(v.allergyNotes, LIMITS.note), ''),
    allergyPromptDone: v.allergyPromptDone === true,
    diet: typeof v.diet === 'string' && DIETS.has(v.diet) ? (v.diet as Diet) : d.diet,
    favorites: pick(
      () => (Array.isArray(v.favorites) ? v.favorites.slice(0, LIMITS.favorites).filter((x) => typeof x === 'string' && ID_RE.test(x)) : []),
      [],
    ),
  }
}

/** Valida una lista completa: si un solo elemento es inválido, se rechaza el archivo entero (todo o nada). */
export function validList<T>(v: unknown, max: number, f: (x: unknown) => T, label: string): T[] {
  if (v === undefined) return []
  if (!Array.isArray(v)) throw new ValidationError(`La sección "${label}" no es una lista.`)
  if (v.length > max) throw new ValidationError(`La sección "${label}" tiene demasiados elementos.`)
  return v.map((x, i) => {
    try {
      return f(x)
    } catch (e) {
      throw new ValidationError(`Dato no válido en "${label}" (elemento ${i + 1}): ${(e as Error).message}.`)
    }
  })
}

/**
 * Celdas CSV: un texto que empieza por = + - @ (o tab/retorno) se ejecutaría como fórmula al abrirlo en
 * Excel o Sheets (inyección CSV). Se neutraliza anteponiendo una comilla simple.
 */
export function csvSafe(s: string): string {
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
}
