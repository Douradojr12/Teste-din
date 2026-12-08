// Categorias derivadas por regras explícitas (mesma regra no seed e no admin).
import type { NutritionResult } from './nutrition';

export const OCCASION_TO_CATEGORY: Record<string, string> = {
  cafe_manha: 'cafe-da-manha',
  almoco: 'almoco',
  jantar: 'jantar',
  lanche_manha: 'lanches',
  cafe_tarde: 'lanches',
  sobremesa: 'sobremesas',
  pre_treino: 'pre-treino',
  pos_treino: 'pos-treino',
  marmita: 'marmitas',
};

export const VEG_EXCLUDE = ['carne_vermelha', 'porco', 'aves', 'peixe', 'frutos_do_mar', 'gelatina'];

export function deriveCategories(input: { occasions: string[]; totalMinutes: number; requiredFlags: Iterable<string>; nutrition: NutritionResult }): string[] {
  const { occasions, totalMinutes, nutrition } = input;
  const flags = new Set(input.requiredFlags);
  const cats = new Set<string>();
  for (const o of occasions) if (OCCASION_TO_CATEGORY[o]) cats.add(OCCASION_TO_CATEGORY[o]);
  if (nutrition.complete && (nutrition.protein_g >= 20 || (nutrition.kcal > 0 && (nutrition.protein_g * 4) / nutrition.kcal >= 0.3 && nutrition.protein_g >= 12))) cats.add('proteicas');
  if (nutrition.costComplete && nutrition.cost <= 5) cats.add('economicas');
  if (totalMinutes <= 15) cats.add('rapidas');
  if (!VEG_EXCLUDE.some((f) => flags.has(f))) cats.add('vegetarianas');
  if (!flags.has('origem_animal')) cats.add('veganas');
  return [...cats];
}
