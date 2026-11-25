import type { AllergenId, Food, FoodCategory, Origin } from './types'

/**
 * Base de datos de alimentos de BANTING.
 * Valores por 100 g, ESTIMADOS a partir de valores medios habituales de tablas de composición.
 * Pueden diferir del producto concreto: el usuario debe consultar siempre la etiqueta.
 * Orden del array de valores: [kcal, proteína, hidratos, grasa, fibra]
 */
type V = [number, number, number, number, number]

function f(
  id: string,
  name: string,
  category: FoodCategory,
  [kcal, protein, carbs, fat, fiber]: V,
  allergens: AllergenId[] = [],
  origin?: Origin,
  portion?: [string, number],
): Food {
  return {
    id,
    name,
    category,
    kcal,
    protein,
    carbs,
    fat,
    fiber,
    allergens,
    origin,
    portion: portion ? { label: portion[0], grams: portion[1] } : undefined,
  }
}

const FR: FoodCategory = 'Frutas'
const VE: FoodCategory = 'Verduras y hortalizas'
const CE: FoodCategory = 'Cereales y pan'
const LE: FoodCategory = 'Legumbres'
const CA: FoodCategory = 'Carnes'
const PE: FoodCategory = 'Pescados y mariscos'
const HL: FoodCategory = 'Huevos y lácteos'
const FS: FoodCategory = 'Frutos secos y semillas'
const AG: FoodCategory = 'Aceites y grasas'
const BE: FoodCategory = 'Bebidas'
const DS: FoodCategory = 'Dulces y snacks'
const PL: FoodCategory = 'Platos y salsas'

export const FOODS: Food[] = [
  // Frutas
  f('manzana', 'Manzana', FR, [52, 0.3, 14, 0.2, 2.4], [], undefined, ['1 mediana', 180]),
  f('platano', 'Plátano', FR, [89, 1.1, 23, 0.3, 2.6], [], undefined, ['1 mediano', 120]),
  f('naranja', 'Naranja', FR, [47, 0.9, 12, 0.1, 2.4], [], undefined, ['1 mediana', 160]),
  f('fresas', 'Fresas', FR, [32, 0.7, 7.7, 0.3, 2], [], undefined, ['1 taza', 150]),
  f('pera', 'Pera', FR, [57, 0.4, 15, 0.1, 3.1], [], undefined, ['1 mediana', 170]),
  f('uvas', 'Uvas', FR, [69, 0.7, 18, 0.2, 0.9], [], undefined, ['1 racimo pequeño', 100]),
  f('sandia', 'Sandía', FR, [30, 0.6, 7.6, 0.2, 0.4], [], undefined, ['1 tajada', 300]),
  f('melon', 'Melón', FR, [34, 0.8, 8.2, 0.2, 0.9], [], undefined, ['1 tajada', 200]),
  f('kiwi', 'Kiwi', FR, [61, 1.1, 15, 0.5, 3], [], undefined, ['1 unidad', 75]),
  f('pina', 'Piña', FR, [50, 0.5, 13, 0.1, 1.4], [], undefined, ['1 rodaja', 120]),
  f('mango', 'Mango', FR, [60, 0.8, 15, 0.4, 1.6], [], undefined, ['1/2 mango', 150]),
  f('aguacate', 'Aguacate', FR, [160, 2, 8.5, 14.7, 6.7], [], undefined, ['1/2 aguacate', 100]),
  f('arandanos', 'Arándanos', FR, [57, 0.7, 14.5, 0.3, 2.4], [], undefined, ['1 puñado', 50]),
  f('melocoton', 'Melocotón', FR, [39, 0.9, 9.5, 0.3, 1.5], [], undefined, ['1 mediano', 150]),
  f('limon', 'Limón (zumo)', FR, [22, 0.4, 6.9, 0.2, 0.3], [], undefined, ['1 cucharada', 15]),
  f('frutos_rojos', 'Frutos rojos congelados', FR, [45, 0.9, 10, 0.3, 3.5], [], undefined, ['1 taza', 140]),

  // Verduras y hortalizas
  f('tomate', 'Tomate', VE, [18, 0.9, 3.9, 0.2, 1.2], [], undefined, ['1 mediano', 120]),
  f('lechuga', 'Lechuga', VE, [15, 1.4, 2.9, 0.2, 1.3], [], undefined, ['1 plato', 80]),
  f('espinacas', 'Espinacas', VE, [23, 2.9, 3.6, 0.4, 2.2], [], undefined, ['1 puñado', 30]),
  f('brocoli', 'Brócoli', VE, [34, 2.8, 6.6, 0.4, 2.6], [], undefined, ['1 ración', 150]),
  f('zanahoria', 'Zanahoria', VE, [41, 0.9, 9.6, 0.2, 2.8], [], undefined, ['1 mediana', 70]),
  f('cebolla', 'Cebolla', VE, [40, 1.1, 9.3, 0.1, 1.7], [], undefined, ['1 mediana', 110]),
  f('pimiento_rojo', 'Pimiento rojo', VE, [31, 1, 6, 0.3, 2.1], [], undefined, ['1 mediano', 150]),
  f('pimiento_verde', 'Pimiento verde', VE, [20, 0.9, 4.6, 0.2, 1.7], [], undefined, ['1 mediano', 150]),
  f('calabacin', 'Calabacín', VE, [17, 1.2, 3.1, 0.3, 1], [], undefined, ['1 mediano', 200]),
  f('pepino', 'Pepino', VE, [15, 0.7, 3.6, 0.1, 0.5], [], undefined, ['1/2 pepino', 150]),
  f('berenjena', 'Berenjena', VE, [25, 1, 5.9, 0.2, 3], [], undefined, ['1 mediana', 250]),
  f('patata', 'Patata', VE, [77, 2, 17, 0.1, 2.2], [], undefined, ['1 mediana', 170]),
  f('boniato', 'Boniato', VE, [86, 1.6, 20, 0.1, 3], [], undefined, ['1 mediano', 150]),
  f('champinones', 'Champiñones', VE, [22, 3.1, 3.3, 0.3, 1], [], undefined, ['1 taza', 70]),
  f('ajo', 'Ajo', VE, [149, 6.4, 33, 0.5, 2.1], [], undefined, ['1 diente', 4]),
  f('judias_verdes', 'Judías verdes', VE, [31, 1.8, 7, 0.2, 2.7], [], undefined, ['1 ración', 150]),
  f('coliflor', 'Coliflor', VE, [25, 1.9, 5, 0.3, 2], [], undefined, ['1 ración', 150]),
  f('apio', 'Apio', VE, [16, 0.7, 3, 0.2, 1.6], ['apio'], undefined, ['1 rama', 40]),
  f('calabaza', 'Calabaza', VE, [26, 1, 6.5, 0.1, 0.5], [], undefined, ['1 ración', 150]),
  f('guisantes', 'Guisantes', VE, [81, 5.4, 14.5, 0.4, 5.1], [], undefined, ['1 ración', 100]),
  f('maiz', 'Maíz dulce', VE, [86, 3.3, 19, 1.4, 2.7], [], undefined, ['1 lata pequeña', 140]),
  f('rucula', 'Rúcula', VE, [25, 2.6, 3.7, 0.7, 1.6], [], undefined, ['1 puñado', 20]),

  // Cereales y pan
  f('arroz_cocido', 'Arroz blanco (cocido)', CE, [130, 2.7, 28, 0.3, 0.4], [], undefined, ['1 plato', 200]),
  f('arroz_crudo', 'Arroz blanco (crudo)', CE, [360, 6.6, 79, 0.6, 1], [], undefined, ['1 ración', 80]),
  f('arroz_integral', 'Arroz integral (cocido)', CE, [112, 2.3, 23.5, 0.8, 1.8], [], undefined, ['1 plato', 200]),
  f('pasta_cocida', 'Pasta (cocida)', CE, [158, 5.8, 31, 0.9, 1.8], ['gluten'], undefined, ['1 plato', 200]),
  f('pasta_seca', 'Pasta (seca)', CE, [371, 13, 75, 1.5, 3.2], ['gluten'], undefined, ['1 ración', 80]),
  f('pan_blanco', 'Pan blanco (barra)', CE, [265, 9, 49, 3.2, 2.7], ['gluten'], undefined, ['1 rebanada', 40]),
  f('pan_integral', 'Pan integral', CE, [247, 13, 41, 3.4, 7], ['gluten'], undefined, ['1 rebanada', 40]),
  f('pan_molde', 'Pan de molde', CE, [265, 8, 49, 3.5, 2.5], ['gluten'], undefined, ['1 rebanada', 28]),
  f('avena', 'Copos de avena', CE, [389, 16.9, 66, 6.9, 10.6], ['gluten'], undefined, ['1 ración', 40]),
  f('quinoa', 'Quinoa (cocida)', CE, [120, 4.4, 21, 1.9, 2.8], [], undefined, ['1 ración', 150]),
  f('cuscus', 'Cuscús (cocido)', CE, [112, 3.8, 23, 0.2, 1.4], ['gluten'], undefined, ['1 ración', 150]),
  f('tortilla_trigo', 'Tortilla de trigo (wrap)', CE, [310, 8, 50, 8, 3], ['gluten'], undefined, ['1 unidad', 60]),
  f('copos_maiz', 'Cereales de maíz (copos)', CE, [357, 7.5, 84, 0.4, 3], ['gluten'], undefined, ['1 bol', 30]),
  f('harina_trigo', 'Harina de trigo', CE, [364, 10, 76, 1, 2.7], ['gluten'], undefined, ['1 cucharada', 10]),
  f('tortitas_arroz', 'Tortitas de arroz', CE, [387, 8, 81, 2.8, 4.2], [], undefined, ['1 unidad', 9]),

  // Legumbres
  f('lentejas_cocidas', 'Lentejas (cocidas)', LE, [116, 9, 20, 0.4, 7.9], [], undefined, ['1 plato', 250]),
  f('lentejas_secas', 'Lentejas (secas)', LE, [352, 24.6, 63, 1.1, 10.7], [], undefined, ['1 ración', 70]),
  f('garbanzos_cocidos', 'Garbanzos (cocidos)', LE, [164, 8.9, 27, 2.6, 7.6], [], undefined, ['1 plato', 250]),
  f('garbanzos_secos', 'Garbanzos (secos)', LE, [364, 19, 61, 6, 17], [], undefined, ['1 ración', 70]),
  f('alubias_cocidas', 'Alubias blancas (cocidas)', LE, [139, 9.7, 25, 0.4, 6.3], [], undefined, ['1 plato', 250]),
  f('tofu', 'Tofu firme', LE, [76, 8, 1.9, 4.8, 0.3], ['soja'], undefined, ['1 ración', 125]),
  f('edamame', 'Edamame', LE, [121, 11.9, 8.9, 5.2, 5.2], ['soja'], undefined, ['1 ración', 100]),
  f('hummus', 'Hummus', LE, [166, 7.9, 14.3, 9.6, 6], ['sesamo'], undefined, ['2 cucharadas', 30]),

  // Carnes
  f('pollo_plancha', 'Pechuga de pollo (a la plancha)', CA, [165, 31, 0, 3.6, 0], [], 'carne', ['1 filete', 150]),
  f('pollo_crudo', 'Pechuga de pollo (cruda)', CA, [120, 22.5, 0, 2.6, 0], [], 'carne', ['1 filete', 150]),
  f('muslo_pollo', 'Muslo de pollo (asado, sin piel)', CA, [177, 24, 0, 8.6, 0], [], 'carne', ['1 muslo', 100]),
  f('pavo', 'Pechuga de pavo', CA, [104, 24, 0, 1, 0], [], 'carne', ['1 filete', 150]),
  f('ternera', 'Ternera magra', CA, [158, 21, 0, 8, 0], [], 'carne', ['1 filete', 150]),
  f('carne_picada', 'Carne picada de ternera (15% grasa)', CA, [215, 18.6, 0, 15, 0], [], 'carne', ['1 ración', 125]),
  f('lomo_cerdo', 'Lomo de cerdo', CA, [143, 21, 0, 6, 0], [], 'carne', ['1 filete', 120]),
  f('jamon_serrano', 'Jamón serrano', CA, [241, 31, 0, 13, 0], [], 'carne', ['3 lonchas', 30]),
  f('jamon_cocido', 'Jamón cocido', CA, [107, 18, 1.5, 3.2, 0], [], 'carne', ['2 lonchas', 30]),
  f('pavo_fiambre', 'Fiambre de pavo', CA, [104, 18, 2, 2.5, 0], [], 'carne', ['2 lonchas', 30]),
  f('chorizo', 'Chorizo', CA, [455, 24, 2, 38, 0], [], 'carne', ['5 rodajas', 25]),
  f('hamburguesa', 'Hamburguesa de ternera', CA, [250, 17, 0, 20, 0], [], 'carne', ['1 unidad', 120]),
  f('salchichas', 'Salchichas tipo Frankfurt', CA, [290, 12, 2, 26, 0], [], 'carne', ['1 unidad', 50]),

  // Pescados y mariscos
  f('salmon', 'Salmón', PE, [208, 20, 0, 13, 0], ['pescado'], 'pescado', ['1 lomo', 150]),
  f('merluza', 'Merluza', PE, [86, 17, 0, 1.8, 0], ['pescado'], 'pescado', ['1 filete', 180]),
  f('atun_natural', 'Atún en lata al natural', PE, [116, 26, 0, 1, 0], ['pescado'], 'pescado', ['1 lata escurrida', 56]),
  f('atun_aceite', 'Atún en aceite (escurrido)', PE, [198, 29, 0, 8, 0], ['pescado'], 'pescado', ['1 lata escurrida', 56]),
  f('sardinas', 'Sardinas en aceite', PE, [208, 24.6, 0, 11.5, 0], ['pescado'], 'pescado', ['1 lata escurrida', 85]),
  f('bacalao', 'Bacalao fresco', PE, [82, 18, 0, 0.7, 0], ['pescado'], 'pescado', ['1 filete', 180]),
  f('gambas', 'Gambas', PE, [85, 20, 0.9, 0.5, 0], ['crustaceos'], 'pescado', ['1 ración', 100]),
  f('mejillones', 'Mejillones', PE, [86, 12, 3.7, 2.2, 0], ['moluscos'], 'pescado', ['1 ración', 100]),
  f('calamar', 'Calamar', PE, [92, 15.6, 3.1, 1.4, 0], ['moluscos'], 'pescado', ['1 ración', 120]),

  // Huevos y lácteos
  f('huevo', 'Huevo', HL, [143, 12.6, 0.7, 9.5, 0], ['huevo'], 'animal', ['1 huevo L', 55]),
  f('clara', 'Clara de huevo', HL, [52, 10.9, 0.7, 0.2, 0], ['huevo'], 'animal', ['1 clara', 33]),
  f('leche_entera', 'Leche entera', HL, [64, 3.2, 4.7, 3.6, 0], ['lacteos'], 'animal', ['1 vaso', 250]),
  f('leche_semi', 'Leche semidesnatada', HL, [46, 3.3, 4.8, 1.6, 0], ['lacteos'], 'animal', ['1 vaso', 250]),
  f('leche_desnatada', 'Leche desnatada', HL, [35, 3.4, 5, 0.1, 0], ['lacteos'], 'animal', ['1 vaso', 250]),
  f('leche_sin_lactosa', 'Leche semidesnatada sin lactosa', HL, [46, 3.3, 4.8, 1.6, 0], ['lacteos'], 'animal', ['1 vaso', 250]),
  f('bebida_soja', 'Bebida de soja (sin azúcar)', BE, [39, 3, 2.5, 1.8, 0.5], ['soja'], undefined, ['1 vaso', 250]),
  f('bebida_avena', 'Bebida de avena', BE, [45, 1, 7, 1.5, 0.8], ['gluten'], undefined, ['1 vaso', 250]),
  f('yogur_natural', 'Yogur natural', HL, [61, 3.5, 4.7, 3.3, 0], ['lacteos'], 'animal', ['1 unidad', 125]),
  f('yogur_desnatado', 'Yogur desnatado', HL, [41, 4.3, 5.5, 0.1, 0], ['lacteos'], 'animal', ['1 unidad', 125]),
  f('yogur_griego', 'Yogur griego', HL, [122, 5.5, 4, 9.4, 0], ['lacteos'], 'animal', ['1 unidad', 125]),
  f('queso_fresco', 'Queso fresco (tipo Burgos)', HL, [150, 12, 3, 10, 0], ['lacteos'], 'animal', ['1 tarrina', 60]),
  f('queso_curado', 'Queso curado', HL, [400, 26, 0.5, 33, 0], ['lacteos'], 'animal', ['1 cuña', 30]),
  f('mozzarella', 'Mozzarella fresca', HL, [254, 18, 2.2, 19.5, 0], ['lacteos'], 'animal', ['1/2 bola', 60]),
  f('requeson', 'Requesón', HL, [98, 11, 3.4, 4.3, 0], ['lacteos'], 'animal', ['1 ración', 100]),
  f('mantequilla', 'Mantequilla', AG, [717, 0.9, 0.1, 81, 0], ['lacteos'], 'animal', ['1 porción', 10]),
  f('nata', 'Nata para cocinar', HL, [195, 2.5, 3.8, 18, 0], ['lacteos'], 'animal', ['1 cucharada', 15]),
  f('kefir', 'Kéfir', HL, [55, 3.3, 4, 3, 0], ['lacteos'], 'animal', ['1 vaso', 200]),

  // Frutos secos y semillas
  f('almendras', 'Almendras', FS, [579, 21, 21.6, 49.9, 12.5], ['frutos_cascara'], undefined, ['1 puñado', 25]),
  f('nueces', 'Nueces', FS, [654, 15.2, 13.7, 65.2, 6.7], ['frutos_cascara'], undefined, ['1 puñado', 25]),
  f('anacardos', 'Anacardos', FS, [553, 18, 30, 44, 3.3], ['frutos_cascara'], undefined, ['1 puñado', 25]),
  f('pistachos', 'Pistachos', FS, [560, 20, 28, 45, 10], ['frutos_cascara'], undefined, ['1 puñado', 25]),
  f('cacahuetes', 'Cacahuetes', FS, [567, 25.8, 16, 49, 8.5], ['cacahuete'], undefined, ['1 puñado', 25]),
  f('crema_cacahuete', 'Crema de cacahuete', FS, [588, 25, 20, 50, 6], ['cacahuete'], undefined, ['1 cucharada', 15]),
  f('chia', 'Semillas de chía', FS, [486, 16.5, 42, 30.7, 34.4], [], undefined, ['1 cucharada', 12]),
  f('sesamo', 'Semillas de sésamo', FS, [573, 17.7, 23.4, 49.7, 11.8], ['sesamo'], undefined, ['1 cucharada', 9]),
  f('pipas', 'Pipas de girasol peladas', FS, [584, 20.8, 20, 51.5, 8.6], [], undefined, ['1 puñado', 25]),

  // Aceites y grasas
  f('aceite_oliva', 'Aceite de oliva', AG, [884, 0, 0, 100, 0], [], undefined, ['1 cucharada', 13]),
  f('aceite_girasol', 'Aceite de girasol', AG, [884, 0, 0, 100, 0], [], undefined, ['1 cucharada', 13]),
  f('mayonesa', 'Mayonesa', AG, [680, 1, 0.6, 75, 0], ['huevo'], 'animal', ['1 cucharada', 15]),
  f('margarina', 'Margarina', AG, [720, 0.2, 0.7, 80, 0], [], undefined, ['1 porción', 10]),

  // Bebidas
  f('agua', 'Agua', BE, [0, 0, 0, 0, 0], [], undefined, ['1 vaso', 250]),
  f('cafe', 'Café solo', BE, [2, 0.1, 0, 0, 0], [], undefined, ['1 taza', 60]),
  f('te', 'Té', BE, [1, 0, 0.2, 0, 0], [], undefined, ['1 taza', 250]),
  f('zumo_naranja', 'Zumo de naranja natural', BE, [45, 0.7, 10.4, 0.2, 0.2], [], undefined, ['1 vaso', 200]),
  f('refresco_cola', 'Refresco de cola', BE, [42, 0, 10.6, 0, 0], [], undefined, ['1 lata', 330]),
  f('refresco_zero', 'Refresco sin azúcar', BE, [1, 0, 0, 0, 0], [], undefined, ['1 lata', 330]),
  f('cerveza', 'Cerveza', BE, [43, 0.5, 3.6, 0, 0], ['gluten'], undefined, ['1 caña', 200]),
  f('cerveza_sin', 'Cerveza sin alcohol', BE, [26, 0.3, 5.5, 0, 0], ['gluten'], undefined, ['1 lata', 330]),
  f('vino_tinto', 'Vino tinto', BE, [85, 0.1, 2.6, 0, 0], ['sulfitos'], undefined, ['1 copa', 150]),
  f('isotonica', 'Bebida isotónica', BE, [24, 0, 6, 0, 0], [], undefined, ['1 botella', 500]),

  // Dulces y snacks
  f('chocolate_negro', 'Chocolate negro 70%', DS, [598, 7.8, 46, 43, 11], ['soja'], undefined, ['2 onzas', 20]),
  f('chocolate_leche', 'Chocolate con leche', DS, [535, 7.7, 59, 30, 3.4], ['lacteos', 'soja'], 'animal', ['2 onzas', 20]),
  f('galletas_maria', 'Galletas tipo María', DS, [440, 7, 74, 12, 2.5], ['gluten'], undefined, ['4 galletas', 24]),
  f('patatas_fritas', 'Patatas fritas de bolsa', DS, [536, 7, 53, 34, 4.8], [], undefined, ['1 bolsa pequeña', 40]),
  f('croissant', 'Croissant', DS, [406, 8.2, 45.8, 21, 2.6], ['gluten', 'lacteos', 'huevo'], 'animal', ['1 unidad', 60]),
  f('magdalena', 'Magdalena', DS, [430, 6, 52, 22, 1.2], ['gluten', 'huevo', 'lacteos'], 'animal', ['1 unidad', 30]),
  f('miel', 'Miel', DS, [304, 0.3, 82, 0, 0.2], [], 'animal', ['1 cucharada', 20]),
  f('azucar', 'Azúcar', DS, [387, 0, 100, 0, 0], [], undefined, ['1 cucharadita', 5]),
  f('mermelada', 'Mermelada', DS, [250, 0.4, 60, 0.1, 1], [], undefined, ['1 cucharada', 20]),
  f('helado', 'Helado de vainilla', DS, [207, 3.5, 24, 11, 0.7], ['lacteos', 'huevo'], 'animal', ['1 bola', 70]),
  f('palomitas', 'Palomitas (sin mantequilla)', DS, [387, 13, 78, 4.5, 14.5], [], undefined, ['1 bol', 25]),
  f('barrita_cereales', 'Barrita de cereales', DS, [410, 6, 70, 12, 4], ['gluten'], undefined, ['1 unidad', 25]),

  // Platos y salsas
  f('tortilla_patatas', 'Tortilla de patatas', PL, [165, 6.5, 13, 9.5, 1.2], ['huevo'], 'animal', ['1 pincho', 120]),
  f('pizza_margarita', 'Pizza margarita', PL, [266, 11, 33, 10, 2.3], ['gluten', 'lacteos'], 'animal', ['1 porción', 110]),
  f('gazpacho', 'Gazpacho', PL, [45, 0.9, 4.5, 2.7, 0.8], ['gluten'], undefined, ['1 vaso', 250]),
  f('paella_marisco', 'Paella de marisco', PL, [150, 8, 20, 4, 0.8], ['crustaceos', 'moluscos', 'pescado'], 'pescado', ['1 plato', 300]),
  f('croquetas', 'Croquetas de jamón', PL, [230, 7, 20, 13, 0.8], ['gluten', 'lacteos', 'huevo'], 'carne', ['1 unidad', 30]),
  f('tomate_frito', 'Tomate frito', PL, [80, 1.7, 10, 3.5, 1.5], [], undefined, ['2 cucharadas', 40]),
  f('ketchup', 'Kétchup', PL, [112, 1.2, 26, 0.1, 0.3], [], undefined, ['1 cucharada', 15]),
  f('mostaza', 'Mostaza', PL, [66, 4, 5.8, 3.3, 3.3], ['mostaza'], undefined, ['1 cucharadita', 5]),
  f('salsa_soja', 'Salsa de soja', PL, [53, 8, 4.9, 0.6, 0.8], ['soja', 'gluten'], undefined, ['1 cucharada', 15]),
  f('proteina_whey', 'Proteína de suero en polvo', PL, [390, 78, 7, 6, 0], ['lacteos'], 'animal', ['1 cacito', 30]),
  f('hamburguesa_vegetal', 'Hamburguesa vegetal', PL, [200, 15, 9, 11, 4], ['soja'], undefined, ['1 unidad', 100]),
]

export const CATEGORIES: FoodCategory[] = [FR, VE, CE, LE, CA, PE, HL, FS, AG, BE, DS, PL, 'Mis alimentos']
