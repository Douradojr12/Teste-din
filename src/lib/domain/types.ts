import type { NutritionResult } from './nutrition';

export interface CatalogIngredient {
  id: string;
  name: string;
  plural: string | null;
  shopping_section: string;
  source: 'taco' | 'usda' | 'rotulo';
  source_ref: string;
  kcal: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  fiber_g: number | null;
  unit_grams: Record<string, number>;
  price_per_kg: number | null;
  price_updated_at: string | null;
  allergens: string[];
  diet_flags: string[];
  aliases: string[];
}

export interface RecipeLine {
  ingredient_id: string;
  position: number;
  quantity: number;
  unit: string;
  grams: number;
  note: string | null;
  optional: boolean;
  group_name: string | null;
}

export interface CatalogRecipe {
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
  /** preparo + cozimento (tempo ativo/no fogo), sem descanso */
  active_minutes: number;
  total_minutes: number;
  difficulty: 'facil' | 'media' | 'dificil';
  occasions: string[];
  methods: string[];
  taste: 'doce' | 'salgado';
  complexity: 'simples' | 'elaboradas';
  utensils: string[];
  to_taste: string[];
  is_free: boolean;
  featured: boolean;
  status: 'draft' | 'published';
  categories: string[];
  lines: RecipeLine[];
  nutrition: NutritionResult;
  /** alérgenos de ingredientes obrigatórios */
  allergens: string[];
  /** alérgenos que aparecem só em ingredientes opcionais */
  optional_allergens: string[];
  diet_flags: string[];
  ingredient_ids: string[];
}

export interface UserPreferences {
  liked_ingredients: string[];
  disliked_ingredients: string[];
  avoid_ingredients: string[];
  custom_liked: string[];
  custom_avoid: string[];
  allergies: string[];
  restrictions: string[];
  taste: 'doce' | 'salgado' | 'ambos';
  complexity: 'simples' | 'elaboradas' | 'tanto_faz';
  goal: string;
  occasions: string[];
  portion_size: 'pequena' | 'media' | 'grande' | 'escolher';
  default_servings: number;
  budget_min: number | null;
  budget_max: number | null;
  max_minutes: number | null;
  methods: string[];
}

export const EMPTY_PREFERENCES: UserPreferences = {
  liked_ingredients: [],
  disliked_ingredients: [],
  avoid_ingredients: [],
  custom_liked: [],
  custom_avoid: [],
  allergies: [],
  restrictions: [],
  taste: 'ambos',
  complexity: 'tanto_faz',
  goal: 'equilibrio',
  occasions: [],
  portion_size: 'media',
  default_servings: 1,
  budget_min: null,
  budget_max: null,
  max_minutes: null,
  methods: [],
};
