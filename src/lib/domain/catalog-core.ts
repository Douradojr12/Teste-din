// Monta o objeto de receita do catálogo a partir das linhas do banco (função pura).
import { computeNutrition } from './nutrition';
import type { CatalogIngredient, CatalogRecipe, RecipeLine } from './types';

export interface RecipeRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  image_url: string | null;
  image_alt: string | null;
  image_credit: string | null;
  cover_tone: string;
  servings: number;
  prep_minutes: number;
  cook_minutes: number;
  rest_minutes: number;
  difficulty: 'facil' | 'media' | 'dificil';
  occasions: string[];
  methods: string[];
  taste: string;
  complexity: string;
  utensils: string[];
  to_taste: string[];
  is_free: boolean;
  featured: boolean;
  status: 'draft' | 'published';
}

export function buildRecipe(
  row: RecipeRow,
  lines: RecipeLine[],
  categories: string[],
  ingredients: Map<string, CatalogIngredient>,
): CatalogRecipe {
  const sorted = [...lines].sort((a, b) => a.position - b.position);
  const nutrition = computeNutrition(
    sorted.map((l) => {
      const i = ingredients.get(l.ingredient_id);
      return {
        grams: Number(l.grams),
        optional: l.optional,
        ingredient: i ?? { kcal: null, protein_g: null, carbs_g: null, fat_g: null, fiber_g: null, price_per_kg: null },
      };
    }),
    row.servings,
  );
  const req = sorted.filter((l) => !l.optional).map((l) => ingredients.get(l.ingredient_id)).filter(Boolean) as CatalogIngredient[];
  const opt = sorted.filter((l) => l.optional).map((l) => ingredients.get(l.ingredient_id)).filter(Boolean) as CatalogIngredient[];
  const allergens = [...new Set(req.flatMap((i) => i.allergens))];
  return {
    ...row,
    taste: row.taste === 'doce' ? 'doce' : 'salgado',
    complexity: row.complexity === 'elaboradas' ? 'elaboradas' : 'simples',
    active_minutes: row.prep_minutes + row.cook_minutes,
    total_minutes: row.prep_minutes + row.cook_minutes + row.rest_minutes,
    categories,
    lines: sorted.map((l) => ({ ...l, quantity: Number(l.quantity), grams: Number(l.grams) })),
    nutrition,
    allergens,
    optional_allergens: [...new Set(opt.flatMap((i) => i.allergens))].filter((a) => !allergens.includes(a)),
    diet_flags: [...new Set(req.flatMap((i) => i.diet_flags))],
    ingredient_ids: [...new Set(sorted.map((l) => l.ingredient_id))],
  };
}

export function toIngredient(row: Record<string, unknown>): CatalogIngredient {
  const num = (v: unknown) => (v == null ? null : Number(v));
  return {
    id: String(row.id),
    name: String(row.name),
    plural: (row.plural as string) ?? null,
    shopping_section: String(row.shopping_section),
    source: row.source as CatalogIngredient['source'],
    source_ref: String(row.source_ref),
    kcal: num(row.kcal),
    protein_g: num(row.protein_g),
    carbs_g: num(row.carbs_g),
    fat_g: num(row.fat_g),
    fiber_g: num(row.fiber_g),
    unit_grams: (row.unit_grams as Record<string, number>) ?? {},
    price_per_kg: num(row.price_per_kg),
    price_updated_at: (row.price_updated_at as string) ?? null,
    allergens: (row.allergens as string[]) ?? [],
    diet_flags: (row.diet_flags as string[]) ?? [],
    aliases: (row.aliases as string[]) ?? [],
  };
}
