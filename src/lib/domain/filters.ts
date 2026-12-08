// Filtros avançados do catálogo. Todos são combinados (E lógico).
import { containsTerm, normalize } from './text';
import type { CatalogIngredient, CatalogRecipe } from './types';

export interface RecipeFilters {
  q?: string; // nome
  ingredient?: string; // texto ou id de ingrediente
  category?: string;
  occasion?: string;
  method?: string;
  difficulty?: string;
  maxKcal?: number;
  minProtein?: number;
  maxCost?: number;
  maxMinutes?: number;
  servings?: number; // rende pelo menos N porções
  sort?: 'relevancia' | 'compatibilidade' | 'kcal' | 'proteina' | 'custo' | 'tempo';
}

export function parseFilters(sp: Record<string, string | string[] | undefined>): RecipeFilters {
  const s = (k: string) => {
    const v = sp[k];
    return typeof v === 'string' && v.trim() ? v.trim() : undefined;
  };
  const n = (k: string) => {
    const v = s(k);
    if (v == null) return undefined;
    const x = Number(v.replace(',', '.'));
    return Number.isFinite(x) && x > 0 ? x : undefined;
  };
  const sort = s('ordem') as RecipeFilters['sort'];
  return {
    q: s('q'),
    ingredient: s('ingrediente'),
    category: s('categoria'),
    occasion: s('ocasiao'),
    method: s('metodo'),
    difficulty: s('dificuldade'),
    maxKcal: n('kcal'),
    minProtein: n('proteina'),
    maxCost: n('custo'),
    maxMinutes: n('tempo'),
    servings: n('porcoes'),
    sort: sort && ['relevancia', 'compatibilidade', 'kcal', 'proteina', 'custo', 'tempo'].includes(sort) ? sort : undefined,
  };
}

export function applyFilters(recipes: CatalogRecipe[], f: RecipeFilters, ingredients: Map<string, CatalogIngredient>): CatalogRecipe[] {
  return recipes.filter((r) => {
    if (f.q && !containsTerm(r.title, f.q) && !normalize(r.title).includes(normalize(f.q)) && !containsTerm(r.description, f.q)) return false;
    if (f.ingredient) {
      const term = f.ingredient;
      const has = r.lines.some((l) => {
        const ing = ingredients.get(l.ingredient_id);
        if (!ing) return false;
        if (ing.id === term) return true;
        return [ing.name, ...ing.aliases].some((name) => containsTerm(name, term) || containsTerm(term, name));
      });
      if (!has) return false;
    }
    if (f.category && !r.categories.includes(f.category)) return false;
    if (f.occasion && !r.occasions.includes(f.occasion)) return false;
    if (f.method && !r.methods.includes(f.method)) return false;
    if (f.difficulty && r.difficulty !== f.difficulty) return false;
    if (f.maxKcal != null && (!r.nutrition.complete || r.nutrition.kcal > f.maxKcal)) return false;
    if (f.minProtein != null && (!r.nutrition.complete || r.nutrition.protein_g < f.minProtein)) return false;
    if (f.maxCost != null && (!r.nutrition.costComplete || r.nutrition.cost > f.maxCost)) return false;
    if (f.maxMinutes != null && r.active_minutes > f.maxMinutes) return false;
    if (f.servings != null && r.servings < f.servings) return false;
    return true;
  });
}

export function sortRecipes(recipes: CatalogRecipe[], sort: RecipeFilters['sort']): CatalogRecipe[] {
  const list = [...recipes];
  switch (sort) {
    case 'kcal':
      return list.sort((a, b) => a.nutrition.kcal - b.nutrition.kcal);
    case 'proteina':
      return list.sort((a, b) => b.nutrition.protein_g - a.nutrition.protein_g);
    case 'custo':
      return list.sort((a, b) => a.nutrition.cost - b.nutrition.cost);
    case 'tempo':
      return list.sort((a, b) => a.active_minutes - b.active_minutes);
    default:
      return list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title, 'pt-BR'));
  }
}
