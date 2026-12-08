// Lista de compras consolidada a partir do planejamento semanal.
import { formatQuantity } from './units';
import type { CatalogIngredient, CatalogRecipe } from './types';

export interface PlanEntry {
  recipe: CatalogRecipe;
  servings: number;
}

export interface ShoppingItem {
  ingredientId: string;
  name: string;
  section: string;
  grams: number;
  /** Quantidade amigável: "6 unidades (300 g)" ou "1,2 kg" */
  display: string;
  cost: number | null;
  usedIn: string[];
}

export interface ShoppingList {
  sections: { section: string; items: ShoppingItem[] }[];
  toTaste: string[];
  optional: { name: string; usedIn: string[] }[];
  totalCost: number;
  costComplete: boolean;
}

const SECTION_ORDER = ['Hortifrúti', 'Carnes e aves', 'Peixes', 'Ovos e laticínios', 'Grãos e cereais', 'Mercearia', 'Temperos', 'Congelados'];

export function buildShoppingList(entries: PlanEntry[], ingredients: Map<string, CatalogIngredient>): ShoppingList {
  const acc = new Map<string, { grams: number; units: Map<string, number>; usedIn: Set<string> }>();
  const toTaste = new Set<string>();
  const optional = new Map<string, Set<string>>();

  for (const { recipe, servings } of entries) {
    const scale = servings / recipe.servings;
    for (const t of recipe.to_taste) toTaste.add(t);
    for (const line of recipe.lines) {
      const ing = ingredients.get(line.ingredient_id);
      if (!ing) continue;
      if (line.optional) {
        const s = optional.get(ing.name) ?? new Set<string>();
        s.add(recipe.title);
        optional.set(ing.name, s);
        continue;
      }
      const a = acc.get(ing.id) ?? { grams: 0, units: new Map(), usedIn: new Set() };
      a.grams += line.grams * scale;
      a.units.set(line.unit, (a.units.get(line.unit) ?? 0) + line.quantity * scale);
      a.usedIn.add(recipe.title);
      acc.set(ing.id, a);
    }
  }

  let totalCost = 0;
  let costComplete = true;
  const items: ShoppingItem[] = [];
  for (const [id, a] of acc) {
    const ing = ingredients.get(id)!;
    const grams = Math.round(a.grams);
    let display: string;
    // Se todas as ocorrências usam a mesma unidade contável (un, fatia, lata...), soma nessa unidade
    const unitKeys = [...a.units.keys()];
    const countable = unitKeys.length === 1 && ['un', 'fatia', 'lata', 'envelope', 'dente', 'maco'].includes(unitKeys[0]);
    if (countable) {
      const u = unitKeys[0];
      const qty = Math.ceil((a.units.get(u) ?? 0) * 2) / 2;
      display = `${formatQuantity(qty, u)} (≈ ${formatQuantity(grams, 'g')})`;
    } else {
      display = formatQuantity(grams, ing.unit_grams.ml && unitKeys.includes('ml') ? 'ml' : 'g');
    }
    let cost: number | null = null;
    if (ing.price_per_kg != null) {
      cost = Math.round(((a.grams * ing.price_per_kg) / 1000) * 100) / 100;
      totalCost += cost;
    } else costComplete = false;
    items.push({ ingredientId: id, name: ing.name, section: ing.shopping_section, grams, display, cost, usedIn: [...a.usedIn] });
  }

  const sectionsMap = new Map<string, ShoppingItem[]>();
  for (const it of items.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))) {
    const list = sectionsMap.get(it.section) ?? [];
    list.push(it);
    sectionsMap.set(it.section, list);
  }
  const sections = [...sectionsMap.entries()]
    .sort((a, b) => SECTION_ORDER.indexOf(a[0]) - SECTION_ORDER.indexOf(b[0]))
    .map(([section, items]) => ({ section, items }));

  return {
    sections,
    toTaste: [...toTaste].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    optional: [...optional.entries()].map(([name, used]) => ({ name, usedIn: [...used] })),
    totalCost: Math.round(totalCost * 100) / 100,
    costComplete,
  };
}

/** Quantidades de uma receita escaladas para N porções. */
export function scaleLines(recipe: CatalogRecipe, servings: number) {
  const k = servings / recipe.servings;
  return recipe.lines.map((l) => ({ ...l, quantity: l.quantity * k, grams: l.grams * k }));
}
