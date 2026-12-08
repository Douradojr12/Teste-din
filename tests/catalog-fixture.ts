// Monta o catálogo real (content/) em memória, como o seed faz, para testar as regras de domínio
// contra todas as receitas de verdade. Nutrição usa valores fictícios: estes testes não verificam números da TACO.
import { INGREDIENTS } from '../content/ingredients';
import { RECIPES } from '../content/recipes';
import { buildRecipe } from '../src/lib/domain/catalog-core';
import type { CatalogIngredient, CatalogRecipe, RecipeLine } from '../src/lib/domain/types';
import { toGrams } from '../src/lib/domain/units';

export function loadCatalog() {
  const ingredients = new Map<string, CatalogIngredient>();
  for (const d of INGREDIENTS) {
    ingredients.set(d.id, {
      id: d.id,
      name: d.name,
      plural: d.plural ?? null,
      shopping_section: d.section,
      source: d.manual?.source ?? 'taco',
      source_ref: String(d.taco ?? d.manual?.ref ?? ''),
      kcal: 100,
      protein_g: 5,
      carbs_g: 10,
      fat_g: 3,
      fiber_g: 1,
      unit_grams: (d.units ?? {}) as Record<string, number>,
      price_per_kg: d.price,
      price_updated_at: null,
      allergens: [...(d.allergens ?? [])],
      diet_flags: [...(d.flags ?? [])],
      aliases: [...(d.aliases ?? [])],
    });
  }
  const recipes: CatalogRecipe[] = RECIPES.map((def, idx) => {
    const lines: RecipeLine[] = def.ingredients.map(([id, quantity, unit, note, opts], position) => ({
      ingredient_id: id,
      position,
      quantity,
      unit,
      grams: toGrams(quantity, unit, ingredients.get(id)!.unit_grams) ?? 0,
      note: note || null,
      optional: !!opts?.optional,
      group_name: opts?.group ?? null,
    }));
    return buildRecipe(
      {
        id: `r${idx}`, slug: def.slug, title: def.title, description: def.description, image_url: null, image_alt: null, image_credit: null,
        cover_tone: def.tone ?? 'verde', servings: def.servings, prep_minutes: def.prep, cook_minutes: def.cook, rest_minutes: def.rest ?? 0,
        difficulty: def.difficulty, occasions: [...def.occasions], methods: [...def.methods], taste: def.taste,
        complexity: 'simples', utensils: [...def.utensils], to_taste: [], is_free: false, featured: false, status: 'published',
      },
      lines,
      [],
      ingredients,
    );
  });
  return { ingredients, recipes };
}
