import { describe, expect, it } from 'vitest';
import { computeNutrition, macroSplit } from '../src/lib/domain/nutrition';
import { buildShoppingList } from '../src/lib/domain/shopping';
import { applyFilters, parseFilters } from '../src/lib/domain/filters';
import { parseQuery, searchCatalog } from '../src/lib/domain/assistant';
import { toGrams } from '../src/lib/domain/units';
import { addDays, mondayOf } from '../src/lib/domain/week';
import { EMPTY_PREFERENCES } from '../src/lib/domain/types';
import { loadCatalog } from './catalog-fixture';

const { ingredients, recipes } = loadCatalog();
const N = (kcal: number | null, p = 0, c = 0, f = 0, fiber: number | null = 0, price: number | null = 10) => ({ kcal, protein_g: p, carbs_g: c, fat_g: f, fiber_g: fiber, price_per_kg: price });

describe('computeNutrition', () => {
  it('soma gramas × valor por 100 g e divide pelas porções', () => {
    const r = computeNutrition([
      { grams: 200, optional: false, ingredient: N(100, 20, 0, 5, 0, 20) },
      { grams: 100, optional: false, ingredient: N(50, 1, 10, 0, 2, 5) },
    ], 2);
    expect(r.kcal).toBe(125); // (200 + 50) / 2
    expect(r.protein_g).toBe(20.5);
    expect(r.cost).toBe(2.25); // (4 + 0.5) / 2
    expect(r.complete).toBe(true);
  });

  it('ignora ingredientes opcionais', () => {
    const r = computeNutrition([
      { grams: 100, optional: false, ingredient: N(100) },
      { grams: 100, optional: true, ingredient: N(900) },
    ], 1);
    expect(r.kcal).toBe(100);
  });

  it('marca como incompleta quando falta dado (não inventa número)', () => {
    const r = computeNutrition([{ grams: 100, optional: false, ingredient: N(null, 0, 0, 0, null, null) }], 1);
    expect(r.complete).toBe(false);
    expect(r.fiberComplete).toBe(false);
    expect(r.costComplete).toBe(false);
  });

  it('escalar porções muda a receita inteira, não a porção', () => {
    const lines = [{ grams: 300, optional: false, ingredient: N(100) }];
    const a = computeNutrition(lines, 3, 3);
    const b = computeNutrition(lines, 3, 6);
    expect(b.kcal).toBe(a.kcal);
    expect(b.total.kcal).toBe(a.total.kcal * 2);
  });

  it('macroSplit soma ~100%', () => {
    const s = macroSplit({ protein_g: 30, carbs_g: 40, fat_g: 10 });
    expect(s.protein + s.carbs + s.fat).toBeGreaterThanOrEqual(99);
  });
});

describe('toGrams', () => {
  it('converte unidades caseiras e rejeita unidade desconhecida', () => {
    expect(toGrams(2, 'colher_sopa', { colher_sopa: 15 })).toBe(30);
    expect(toGrams(100, 'ml', { ml: 1.03 })).toBeCloseTo(103);
    expect(toGrams(1, 'xicara', {})).toBeNull();
  });
});

describe('lista de compras', () => {
  it('soma o mesmo ingrediente de receitas diferentes e escala porções', () => {
    const withEgg = recipes.filter((r) => r.lines.some((l) => l.ingredient_id === 'ovo' && !l.optional)).slice(0, 2);
    expect(withEgg.length).toBe(2);
    const eggGrams = (r: (typeof recipes)[number], s: number) => r.lines.filter((l) => l.ingredient_id === 'ovo' && !l.optional).reduce((t, l) => t + l.grams, 0) * (s / r.servings);
    const list = buildShoppingList([{ recipe: withEgg[0], servings: withEgg[0].servings * 2 }, { recipe: withEgg[1], servings: withEgg[1].servings }], ingredients);
    const egg = list.sections.flatMap((s) => s.items).find((i) => i.ingredientId === 'ovo')!;
    expect(egg.grams).toBeCloseTo(eggGrams(withEgg[0], withEgg[0].servings * 2) + eggGrams(withEgg[1], withEgg[1].servings), 1);
    expect(egg.usedIn).toEqual(expect.arrayContaining([withEgg[0].title, withEgg[1].title]));
    expect(list.totalCost).toBeGreaterThan(0);
  });

  it('opcionais vão para uma lista separada', () => {
    const r = recipes.find((x) => x.lines.some((l) => l.optional))!;
    const list = buildShoppingList([{ recipe: r, servings: r.servings }], ingredients);
    const optId = r.lines.find((l) => l.optional)!.ingredient_id;
    const requiredToo = r.lines.some((l) => !l.optional && l.ingredient_id === optId);
    expect(list.optional.length).toBeGreaterThan(0);
    if (!requiredToo) expect(list.sections.flatMap((s) => s.items).some((i) => i.ingredientId === optId)).toBe(false);
  });
});

describe('filtros', () => {
  it('lê parâmetros da URL e ignora valores inválidos', () => {
    const f = parseFilters({ kcal: '400', proteina: 'abc', ordem: 'hack', categoria: 'proteicas' });
    expect(f.maxKcal).toBe(400);
    expect(f.minProtein).toBeUndefined();
    expect(f.sort).toBeUndefined();
    expect(f.category).toBe('proteicas');
  });

  it('combina filtros com E lógico', () => {
    const out = applyFilters(recipes, { maxMinutes: 20, occasion: 'jantar' }, ingredients);
    expect(out.length).toBeGreaterThan(0);
    for (const r of out) {
      expect(r.occasions).toContain('jantar');
      expect(r.active_minutes).toBeLessThanOrEqual(20);
    }
  });
});

describe('assistente (busca determinística)', () => {
  const list = [...ingredients.values()];

  it('entende ingredientes, calorias e ocasião', () => {
    const q = parseQuery('Quero um jantar com frango, rápido e com menos de 500 calorias.', list);
    expect(q.occasion).toBe('jantar');
    expect(q.maxKcal).toBe(500);
    expect(q.ingredients.some((i) => i.startsWith('frango'))).toBe(true);
  });

  it('separa o que a pessoa não tem', () => {
    const q = parseQuery('Não tenho farinha de trigo. O que posso usar?', list);
    expect(q.missing).toContain('farinha-trigo');
    expect(q.wantsSubstitution).toBe(true);
  });

  it('só devolve receitas do catálogo e respeita alergias', () => {
    const s = searchCatalog('Tenho ovos, aveia e banana. O que posso fazer?', recipes, { ...EMPTY_PREFERENCES, allergies: ['leite'] }, ingredients);
    const slugs = new Set(recipes.map((r) => r.slug));
    const all = [...s.results.map((e) => e.recipe), ...s.pantry.map((p) => p.evaluation.recipe)];
    expect(all.length).toBeGreaterThan(0);
    for (const r of all) {
      expect(slugs.has(r.slug)).toBe(true);
      expect(r.allergens).not.toContain('leite');
    }
  });
});

describe('semana', () => {
  it('segunda-feira da semana e soma de dias', () => {
    expect(mondayOf('2026-12-10')).toBe('2026-12-07');
    expect(mondayOf('2026-12-13')).toBe('2026-12-07');
    expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
  });
});
