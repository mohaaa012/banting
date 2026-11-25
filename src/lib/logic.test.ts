import { describe, expect, it } from 'vitest'
import { FOODS } from '../data/foods'
import { RECIPES } from '../data/recipes'
import { ALLERGENS, conflicts } from '../data/allergens'
import type { DiaryEntry, GroceryItem } from '../data/types'
import { diaryToCSV, parseBackup } from './backup'
import { addDays, weekDays, weekStart } from './dates'
import { ingredientsFor, mergeIntoList, practicalGrams } from './grocery'
import {
  fitsDiet,
  forGrams,
  macroSplit,
  macroTargets,
  recipeAllergens,
  recipeDiet,
  recipePerServing,
  recipeTotal,
} from './nutrition'

const lookup = (id: string) => FOODS.find((f) => f.id === id)

describe('base de datos', () => {
  it('ids de alimentos únicos', () => {
    expect(new Set(FOODS.map((f) => f.id)).size).toBe(FOODS.length)
  })
  it('ids de recetas únicos', () => {
    expect(new Set(RECIPES.map((r) => r.id)).size).toBe(RECIPES.length)
  })
  it('todos los ingredientes de las recetas existen', () => {
    for (const r of RECIPES) for (const i of r.ingredients) expect(lookup(i.foodId), `${r.id}:${i.foodId}`).toBeDefined()
  })
  it('valores nutricionales coherentes (macros no superan la energía declarada de forma absurda)', () => {
    for (const f of FOODS) {
      const fromMacros = f.protein * 4 + f.carbs * 4 + f.fat * 9
      expect(f.protein + f.carbs + f.fat, f.id).toBeLessThanOrEqual(101)
      // Las bebidas alcohólicas aportan energía del alcohol (7 kcal/g), que no es un macro.
      const alcohol = ['cerveza', 'vino_tinto'].includes(f.id)
      if (f.kcal > 20 && !alcohol) {
        const ratio = fromMacros / f.kcal
        // Las verduras muy poco energéticas toleran más desvío (hidratos totales con fibra, ácidos orgánicos).
        const max = f.kcal < 50 ? 1.45 : 1.25
        expect(ratio, `${f.id} ratio ${ratio.toFixed(2)}`).toBeGreaterThan(0.85)
        expect(ratio, `${f.id} ratio ${ratio.toFixed(2)}`).toBeLessThan(max)
      }
    }
  })
  it('solo alérgenos UE válidos', () => {
    const valid = new Set(ALLERGENS.map((a) => a.id))
    for (const f of FOODS) for (const a of f.allergens) expect(valid.has(a)).toBe(true)
    expect(ALLERGENS).toHaveLength(14)
  })
})

describe('nutrición', () => {
  it('escala por gramos', () => {
    const n = forGrams({ kcal: 200, protein: 10, carbs: 20, fat: 5, fiber: 2 }, 50)
    expect(n).toEqual({ kcal: 100, protein: 5, carbs: 10, fat: 2.5, fiber: 1 })
  })
  it('receta: por ración = total / raciones', () => {
    const r = RECIPES.find((x) => x.id === 'lentejas-verduras')!
    expect(recipePerServing(r, lookup).kcal).toBeCloseTo(recipeTotal(r, lookup).kcal / 2)
  })
  it('alérgenos de receta', () => {
    const r = RECIPES.find((x) => x.id === 'pasta-tomate-atun')!
    expect(recipeAllergens(r, lookup).sort()).toEqual(['gluten', 'pescado'])
  })
  it('dieta de receta', () => {
    expect(recipeDiet(RECIPES.find((x) => x.id === 'bowl-quinoa-tofu')!, lookup)).toBe('vegana')
    expect(recipeDiet(RECIPES.find((x) => x.id === 'porridge-platano')!, lookup)).toBe('vegetariana')
    expect(recipeDiet(RECIPES.find((x) => x.id === 'pollo-arroz-brocoli')!, lookup)).toBe('omnivora')
    expect(fitsDiet('vegetariana', 'vegana')).toBe(false)
    expect(fitsDiet('vegana', 'vegetariana')).toBe(true)
  })
  it('objetivos de macros', () => {
    const t = macroTargets(2000, 20, 50, 30)
    expect(t.protein).toBe(100)
    expect(t.carbs).toBe(250)
    expect(t.fat).toBeCloseTo(66.67, 1)
  })
  it('reparto de macros suma 100', () => {
    const s = macroSplit({ kcal: 0, protein: 50, carbs: 100, fat: 30, fiber: 0 })
    expect(s.protein + s.carbs + s.fat).toBeCloseTo(100)
    expect(macroSplit({ kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 })).toEqual({ protein: 0, carbs: 0, fat: 0 })
  })
  it('detecta conflictos con alergias', () => {
    expect(conflicts(['gluten', 'lacteos'], ['lacteos', 'huevo'])).toEqual(['lacteos'])
  })
})

describe('fechas', () => {
  it('semana empieza en lunes', () => {
    expect(weekStart('2026-11-26')).toBe('2026-11-23') // jueves → lunes
    expect(weekStart('2026-11-29')).toBe('2026-11-23') // domingo → lunes
    expect(weekDays('2026-11-23')[6]).toBe('2026-11-29')
  })
  it('suma días cruzando mes y año', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('lista de la compra', () => {
  it('agrega ingredientes según raciones', () => {
    const r = RECIPES.find((x) => x.id === 'lentejas-verduras')! // 2 raciones
    const need = ingredientsFor([{ recipe: r, servings: 4 }], lookup)
    expect(need.find((n) => n.foodId === 'lentejas_secas')!.grams).toBe(320)
  })
  it('suma ingredientes repetidos entre recetas', () => {
    const a = RECIPES.find((x) => x.id === 'porridge-platano')!
    const b = RECIPES.find((x) => x.id === 'batido-platano-cacahuete')!
    const need = ingredientsFor([{ recipe: a, servings: 1 }, { recipe: b, servings: 1 }], lookup)
    expect(need.find((n) => n.foodId === 'platano')!.grams).toBe(240)
  })
  it('fusiona con artículos existentes sin duplicar', () => {
    const list: GroceryItem[] = [{ id: 'x', name: 'Plátano', grams: 100, category: 'Frutas', checked: false, createdAt: 0 }]
    const out = mergeIntoList(list, [{ foodId: 'platano', name: 'Plátano', category: 'Frutas', grams: 120 }], () => 'n')
    expect(out).toHaveLength(1)
    expect(out[0].id).toBe('x')
    expect(out[0].grams).toBe(220)
  })
  it('convierte ingredientes cocinados a peso de compra', () => {
    const r = RECIPES.find((x) => x.id === 'pollo-arroz-brocoli')!
    const need = ingredientsFor([{ recipe: r, servings: 1 }], lookup)
    expect(need.find((n) => n.foodId === 'arroz_crudo')!.grams).toBeCloseTo(55.5)
    expect(need.find((n) => n.foodId === 'pollo_crudo')!.grams).toBeCloseTo(202.5)
    expect(need.find((n) => n.foodId === 'arroz_cocido')).toBeUndefined()
  })
  it('redondeo práctico', () => {
    expect(practicalGrams(6.2)).toBe(7)
    expect(practicalGrams(42)).toBe(45)
    expect(practicalGrams(321)).toBe(330)
  })
})

describe('copia de seguridad', () => {
  it('rechaza archivos que no son de BANTING', () => {
    expect(() => parseBackup('{"app":"otra"}')).toThrow()
    expect(() => parseBackup('no json')).toThrow()
  })
  it('acepta copia válida', () => {
    const b = parseBackup(JSON.stringify({ app: 'BANTING', format: 1, exportedAt: '', settings: {}, data: { diary: [] } }))
    expect(b.app).toBe('BANTING')
  })
  it('CSV escapa comas y comillas', () => {
    const e: DiaryEntry = {
      id: '1', date: '2026-11-23', meal: 'comida', name: 'Pasta, "casera"', grams: 100, source: 'food', refId: 'x',
      allergens: [], createdAt: 1, kcal: 158, protein: 5.8, carbs: 31, fat: 0.9, fiber: 1.8,
    }
    const csv = diaryToCSV([e]).split('\n')
    expect(csv[1]).toContain('"Pasta, ""casera"""')
  })
})
