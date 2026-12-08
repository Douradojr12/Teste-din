// Cálculo nutricional e de custo a partir dos ingredientes.
// Mesma lógica do banco (view recipe_nutrition): soma(gramas × valor por 100 g) / porções.
// Regra de honestidade: se algum ingrediente obrigatório não tem dado de energia,
// a receita é marcada como incompleta e a interface não exibe número inventado.

export interface IngredientNutrients {
  kcal: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  fiber_g: number | null;
  price_per_kg: number | null;
}

export interface NutritionLine {
  grams: number;
  optional: boolean;
  ingredient: IngredientNutrients;
}

export interface NutritionResult {
  /** Valores por porção. */
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  cost: number;
  complete: boolean;
  fiberComplete: boolean;
  costComplete: boolean;
  /** Valores da receita inteira (todas as porções). */
  total: { kcal: number; protein_g: number; carbs_g: number; fat_g: number; fiber_g: number; cost: number };
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Calcula nutrição e custo.
 * @param servings porções da receita original
 * @param targetServings porções desejadas (escala proporcional); por porção, os valores
 *   não mudam ao escalar — só a receita inteira e as quantidades dos ingredientes.
 */
export function computeNutrition(lines: NutritionLine[], servings: number, targetServings = servings): NutritionResult {
  const scale = targetServings / servings;
  let kcal = 0, p = 0, c = 0, f = 0, fiber = 0, cost = 0;
  let complete = true, fiberComplete = true, costComplete = true;

  for (const line of lines) {
    if (line.optional) continue;
    const g = line.grams;
    const i = line.ingredient;
    if (i.kcal == null) complete = false;
    if (i.fiber_g == null) fiberComplete = false;
    if (i.price_per_kg == null) costComplete = false;
    kcal += (g * (i.kcal ?? 0)) / 100;
    p += (g * (i.protein_g ?? 0)) / 100;
    c += (g * (i.carbs_g ?? 0)) / 100;
    f += (g * (i.fat_g ?? 0)) / 100;
    fiber += (g * (i.fiber_g ?? 0)) / 100;
    cost += (g * (i.price_per_kg ?? 0)) / 1000;
  }

  return {
    kcal: round1(kcal / servings),
    protein_g: round1(p / servings),
    carbs_g: round1(c / servings),
    fat_g: round1(f / servings),
    fiber_g: round1(fiber / servings),
    cost: round2(cost / servings),
    complete,
    fiberComplete,
    costComplete,
    total: {
      kcal: round1(kcal * scale),
      protein_g: round1(p * scale),
      carbs_g: round1(c * scale),
      fat_g: round1(f * scale),
      fiber_g: round1(fiber * scale),
      cost: round2(cost * scale),
    },
  };
}

/** Percentual das calorias vindo de cada macronutriente (4/4/9 kcal por grama). */
export function macroSplit(n: { protein_g: number; carbs_g: number; fat_g: number }) {
  const pk = n.protein_g * 4, ck = n.carbs_g * 4, fk = n.fat_g * 9;
  const sum = pk + ck + fk || 1;
  return { protein: Math.round((pk / sum) * 100), carbs: Math.round((ck / sum) * 100), fat: Math.round((fk / sum) * 100) };
}
