/** Ilustración de cada receta: emoji principal, acompañantes y degradado pastel. */
export const RECIPE_ART: Record<string, { emoji: string; side: string[]; from: string; to: string }> = {
  'porridge-platano': { emoji: '🥣', side: ['🍌', '🌾'], from: '#fff1d6', to: '#ffe0b2' },
  'tostada-aguacate-huevo': { emoji: '🥑', side: ['🍳', '🍞'], from: '#e6f7d9', to: '#c9edb0' },
  'yogur-frutos-rojos': { emoji: '🫐', side: ['🍓', '🥛'], from: '#ece6ff', to: '#d9cdff' },
  'ensalada-garbanzos': { emoji: '🥗', side: ['🍅', '🥒'], from: '#def7ea', to: '#bfeed5' },
  'pollo-arroz-brocoli': { emoji: '🍗', side: ['🥦', '🍚'], from: '#fff0dc', to: '#ffdcb0' },
  'lentejas-verduras': { emoji: '🍲', side: ['🥕', '🥔'], from: '#ffe8d9', to: '#ffd0b3' },
  'salmon-patata-judias': { emoji: '🐟', side: ['🥔', '🍋'], from: '#ffe4e6', to: '#ffc9cf' },
  'pasta-tomate-atun': { emoji: '🍝', side: ['🍅', '🧅'], from: '#ffe6dc', to: '#ffcbb8' },
  'tortilla-espinacas': { emoji: '🍳', side: ['🥬', '🧀'], from: '#fff7cf', to: '#ffec9e' },
  'gazpacho-casero': { emoji: '🍅', side: ['🥒', '🫑'], from: '#ffe1de', to: '#ffbfb8' },
  'bowl-quinoa-tofu': { emoji: '🥙', side: ['🥑', '🫘'], from: '#e3f5f0', to: '#c2eadf' },
  'merluza-papillote': { emoji: '🐠', side: ['🥕', '🍋'], from: '#e0f0ff', to: '#c4e1ff' },
  'batido-platano-cacahuete': { emoji: '🥤', side: ['🍌', '🥜'], from: '#fbe9d7', to: '#f5d3ae' },
  'hummus-crudites': { emoji: '🥕', side: ['🥒', '🫓'], from: '#fff0db', to: '#ffdcae' },
}

export const DEFAULT_ART = { emoji: '🍽️', side: [], from: '#eef0ec', to: '#dfe3df' }
