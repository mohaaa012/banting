import type { AllergenId } from './types'

/** Los 14 alérgenos de declaración obligatoria en la UE (Reglamento (UE) 1169/2011, anexo II). */
export const ALLERGENS: { id: AllergenId; label: string; emoji: string }[] = [
  { id: 'gluten', label: 'Gluten', emoji: '🌾' },
  { id: 'crustaceos', label: 'Crustáceos', emoji: '🦐' },
  { id: 'huevo', label: 'Huevo', emoji: '🥚' },
  { id: 'pescado', label: 'Pescado', emoji: '🐟' },
  { id: 'cacahuete', label: 'Cacahuete', emoji: '🥜' },
  { id: 'soja', label: 'Soja', emoji: '🫘' },
  { id: 'lacteos', label: 'Leche y lactosa', emoji: '🥛' },
  { id: 'frutos_cascara', label: 'Frutos de cáscara', emoji: '🌰' },
  { id: 'apio', label: 'Apio', emoji: '🥬' },
  { id: 'mostaza', label: 'Mostaza', emoji: '🟡' },
  { id: 'sesamo', label: 'Sésamo', emoji: '⚪' },
  { id: 'sulfitos', label: 'Sulfitos', emoji: '🍷' },
  { id: 'altramuces', label: 'Altramuces', emoji: '🌼' },
  { id: 'moluscos', label: 'Moluscos', emoji: '🦑' },
]

const byId = new Map(ALLERGENS.map((a) => [a.id, a]))

export function allergenLabel(id: AllergenId): string {
  return byId.get(id)?.label ?? id
}

export function conflicts(foodAllergens: AllergenId[], userAllergies: AllergenId[]): AllergenId[] {
  return foodAllergens.filter((a) => userAllergies.includes(a))
}
