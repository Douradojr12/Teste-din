import 'server-only';
import { unstable_cache } from 'next/cache';
import { buildRecipe, toIngredient, type RecipeRow } from './domain/catalog-core';
import type { CatalogIngredient, CatalogRecipe, RecipeLine } from './domain/types';
import { createClient, createPublicClient } from './supabase/server';

export const CATALOG_TAG = 'catalog';

export interface Catalog {
  recipes: CatalogRecipe[];
  ingredients: CatalogIngredient[];
  categories: { id: string; name: string; description: string }[];
  plans: Plan[];
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  price_cents: number;
  interval_months: number;
  features: string[];
  highlight: boolean;
}

async function loadCatalog(): Promise<Catalog> {
  const db = createPublicClient();
  const [ing, rec, cats, plans] = await Promise.all([
    db.from('ingredients').select('*'),
    db
      .from('recipes')
      .select('*, recipe_ingredients(ingredient_id, position, quantity, unit, grams, note, optional, group_name), recipe_categories(category_id)')
      .eq('status', 'published'),
    db.from('categories').select('id, name, description').order('sort'),
    db.from('plans').select('id, name, description, price_cents, interval_months, features, highlight').eq('active', true).order('sort'),
  ]);
  for (const r of [ing, rec, cats, plans]) if (r.error) throw new Error(`Erro ao carregar catálogo: ${r.error.message}`);

  const ingredients = (ing.data ?? []).map((r) => toIngredient(r as Record<string, unknown>));
  const map = new Map(ingredients.map((i) => [i.id, i]));
  const recipes = (rec.data ?? []).map((r) => {
    const { recipe_ingredients, recipe_categories, ...row } = r as unknown as RecipeRow & {
      recipe_ingredients: RecipeLine[];
      recipe_categories: { category_id: string }[];
    };
    return buildRecipe(row, recipe_ingredients, recipe_categories.map((c) => c.category_id), map);
  });
  recipes.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  return { recipes, ingredients, categories: cats.data ?? [], plans: (plans.data ?? []) as Plan[] };
}

/** Catálogo público em cache (invalidado pelo admin com revalidateTag(CATALOG_TAG)). */
export const getCatalog = unstable_cache(loadCatalog, ['catalog-v1'], { tags: [CATALOG_TAG], revalidate: 3600 });

export async function getCatalogMaps() {
  const catalog = await getCatalog();
  return {
    ...catalog,
    ingredientMap: new Map(catalog.ingredients.map((i) => [i.id, i])),
    bySlug: new Map(catalog.recipes.map((r) => [r.slug, r])),
    byId: new Map(catalog.recipes.map((r) => [r.id, r])),
  };
}

/** Conteúdo exclusivo (passo a passo, dicas, substituições). O RLS devolve vazio para quem não pode ver. */
export async function getPremiumContent(recipeId: string) {
  const db = await createClient();
  const [steps, details] = await Promise.all([
    db.from('recipe_steps').select('position, text, timer_seconds').eq('recipe_id', recipeId).order('position'),
    db.from('recipe_details').select('tips, substitutions, storage, shelf_life').eq('recipe_id', recipeId).maybeSingle(),
  ]);
  if (!steps.data?.length || !details.data) return null;
  return {
    steps: steps.data,
    tips: details.data.tips,
    substitutions: details.data.substitutions as { from: string; to: string; note?: string }[],
    storage: details.data.storage,
    shelfLife: details.data.shelf_life,
  };
}

/** Média e quantidade de avaliações reais (sem cache longo, muda com frequência). */
export async function getRatings(recipeId?: string) {
  const db = createPublicClient();
  let q = db.from('recipe_rating_summary').select('recipe_id, ratings_count, ratings_avg');
  if (recipeId) q = q.eq('recipe_id', recipeId);
  const { data } = await q;
  return new Map((data ?? []).map((r) => [r.recipe_id!, { count: r.ratings_count ?? 0, avg: Number(r.ratings_avg ?? 0) }]));
}

export interface HomeContent {
  featuredSlugs: string[];
  announcement: string | null;
}

async function loadSiteContent(): Promise<HomeContent> {
  const db = createPublicClient();
  const { data } = await db.from('site_content').select('value').eq('key', 'home').maybeSingle();
  const v = (data?.value ?? {}) as Partial<HomeContent>;
  return { featuredSlugs: v.featuredSlugs ?? [], announcement: v.announcement ?? null };
}

export const getHomeContent = unstable_cache(loadSiteContent, ['site-home-v1'], { tags: [CATALOG_TAG], revalidate: 3600 });
