export type AllergenId =
  | 'gluten'
  | 'crustaceos'
  | 'huevo'
  | 'pescado'
  | 'cacahuete'
  | 'soja'
  | 'lacteos'
  | 'frutos_cascara'
  | 'apio'
  | 'mostaza'
  | 'sesamo'
  | 'sulfitos'
  | 'altramuces'
  | 'moluscos'

export type FoodCategory =
  | 'Frutas'
  | 'Verduras y hortalizas'
  | 'Cereales y pan'
  | 'Legumbres'
  | 'Carnes'
  | 'Pescados y mariscos'
  | 'Huevos y lácteos'
  | 'Frutos secos y semillas'
  | 'Aceites y grasas'
  | 'Bebidas'
  | 'Dulces y snacks'
  | 'Platos y salsas'
  | 'Mis alimentos'

/** Origen animal, para filtrar recetas por tipo de dieta. */
export type Origin = 'carne' | 'pescado' | 'animal'

/** Valores nutricionales por cada 100 g (estimados). */
export interface Nutrients {
  kcal: number
  protein: number
  carbs: number
  fat: number
  fiber: number
}

export interface Food extends Nutrients {
  id: string
  name: string
  category: FoodCategory
  allergens: AllergenId[]
  origin?: Origin
  portion?: { label: string; grams: number }
  custom?: boolean
}

export interface RecipeIngredient {
  foodId: string
  grams: number
}

export type MealType = 'desayuno' | 'comida' | 'merienda' | 'cena' | 'snack'

export interface Recipe {
  id: string
  name: string
  description: string
  servings: number
  minutes: number
  meals: MealType[]
  ingredients: RecipeIngredient[]
  extras?: string[] // condimentos no cuantificados (sal, especias…)
  steps: string[]
}

export interface DiaryEntry extends Nutrients {
  id: string
  date: string // YYYY-MM-DD
  meal: MealType
  name: string
  grams?: number
  servings?: number
  source: 'food' | 'recipe'
  refId: string
  allergens: AllergenId[]
  createdAt: number
}

export interface PlanItem {
  id: string
  date: string
  meal: MealType
  recipeId: string
  servings: number
}

export interface GroceryItem {
  id: string
  name: string
  grams?: number
  note?: string
  category: string
  checked: boolean
  createdAt: number
}

export type Diet = 'omnivora' | 'vegetariana' | 'vegana'

export interface Settings {
  onboarded: boolean
  ageConfirmed: boolean
  legalVersionAccepted: string | null
  /** Momento en que se aceptaron (casilla 16+ y políticas al iniciar sesión). */
  legalAcceptedAt: number | null
  goals: {
    kcal: number
    proteinPct: number
    carbsPct: number
    fatPct: number
    waterMl: number
  }
  allergies: AllergenId[]
  allergyNotes: string
  /** El usuario ya ha visto (y cerrado) la sugerencia de configurar alergias. */
  allergyPromptDone: boolean
  diet: Diet
  favorites: string[]
}
