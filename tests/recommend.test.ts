import { describe, expect, it } from 'vitest';
import { evaluateRecipe, recommend, surprise } from '../src/lib/domain/recommend';
import { ALLERGENS, RESTRICTIONS } from '../src/lib/domain/labels';
import { EMPTY_PREFERENCES, type UserPreferences } from '../src/lib/domain/types';
import { loadCatalog } from './catalog-fixture';

const { ingredients, recipes } = loadCatalog();
const prefs = (p: Partial<UserPreferences>): UserPreferences => ({ ...EMPTY_PREFERENCES, ...p });
const requiredIngs = (r: (typeof recipes)[number]) => r.lines.filter((l) => !l.optional).map((l) => ingredients.get(l.ingredient_id)!);

describe('catálogo', () => {
  it('tem pelo menos 100 receitas', () => {
    expect(recipes.length).toBeGreaterThanOrEqual(100);
  });
});

describe('alergias (regra obrigatória)', () => {
  for (const a of ALLERGENS) {
    it(`nunca recomenda receita com ${a.label.toLowerCase()} para quem tem essa alergia`, () => {
      const { items } = recommend(recipes, prefs({ allergies: [a.id] }), ingredients);
      for (const e of items) expect(requiredIngs(e.recipe).some((i) => i.allergens.includes(a.id))).toBe(false);
      // e o filtro realmente remove algo quando o alérgeno existe no catálogo
      const containing = recipes.filter((r) => requiredIngs(r).some((i) => i.allergens.includes(a.id)));
      expect(items.length).toBe(recipes.length - containing.length);
    });
  }

  it('várias alergias combinadas e surpreenda-me também respeitam a regra', () => {
    const p = prefs({ allergies: ['leite', 'ovo', 'gluten', 'amendoim'] });
    for (let i = 0; i < 50; i++) {
      const s = surprise(recipes, p, ingredients, () => i / 50);
      if (!s) continue;
      expect(requiredIngs(s.recipe).some((x) => x.allergens.some((al) => p.allergies.includes(al)))).toBe(false);
    }
  });

  it('alergia digitada em texto livre bloqueia pelo nome do ingrediente', () => {
    const { items } = recommend(recipes, prefs({ allergies: ['camarão'] }), ingredients);
    expect(items.some((e) => e.recipe.ingredient_ids.includes('camarao'))).toBe(false);
  });

  it('ingrediente opcional com alérgeno gera aviso em vez de bloquear', () => {
    const r = recipes.find((x) => x.lines.some((l) => l.optional && ingredients.get(l.ingredient_id)!.allergens.includes('leite')) && !x.allergens.includes('leite'));
    expect(r).toBeDefined();
    const e = evaluateRecipe(r!, prefs({ allergies: ['leite'] }), ingredients);
    expect(e.allowed).toBe(true);
    expect(e.warnings.join(' ')).toMatch(/opcional/);
  });
});

describe('restrições e ingredientes a evitar', () => {
  for (const r of RESTRICTIONS) {
    it(`respeita ${r.label.toLowerCase()}`, () => {
      const flags: readonly string[] = 'excludesFlags' in r ? r.excludesFlags : [];
      const alls: readonly string[] = 'excludesAllergens' in r ? r.excludesAllergens : [];
      const { items } = recommend(recipes, prefs({ restrictions: [r.id] }), ingredients);
      expect(items.length).toBeGreaterThan(0);
      for (const e of items) {
        for (const i of requiredIngs(e.recipe)) {
          expect(i.diet_flags.some((f) => flags.includes(f))).toBe(false);
          expect(i.allergens.some((a) => alls.includes(a))).toBe(false);
        }
      }
    });
  }

  it('nunca recomenda ingrediente marcado como "evitar"', () => {
    const { items } = recommend(recipes, prefs({ avoid_ingredients: ['frango-peito', 'ovo'] }), ingredients);
    for (const e of items) expect(requiredIngs(e.recipe).some((i) => ['frango-peito', 'ovo'].includes(i.id))).toBe(false);
  });
});

describe('pontuação', () => {
  it('fica entre 0 e 100 e explica cada critério', () => {
    const p = prefs({ liked_ingredients: ['frango-peito'], occasions: ['jantar'], max_minutes: 20, budget_max: 8, taste: 'salgado', goal: 'proteina' });
    for (const r of recipes) {
      const e = evaluateRecipe(r, p, ingredients);
      expect(e.score).toBeGreaterThanOrEqual(0);
      expect(e.score).toBeLessThanOrEqual(100);
      for (const c of e.criteria) {
        expect(c.points).toBeLessThanOrEqual(c.max);
        expect(c.detail.length).toBeGreaterThan(0);
      }
    }
  });

  it('receitas com ingredientes que a pessoa gosta ficam à frente', () => {
    const { items } = recommend(recipes, prefs({ liked_ingredients: ['frango-peito'], custom_liked: ['brócolis'] }), ingredients, { limit: 5 });
    expect(items[0].recipe.ingredient_ids).toContain('frango-peito');
  });

  it('explica quando nenhuma receita bate bem com o perfil', () => {
    const r = recommend(recipes, prefs({ max_minutes: 1, budget_max: 0.5, liked_ingredients: ['camarao'], taste: 'doce' }), ingredients);
    expect(r.explanation).toBeTruthy();
  });
});

describe('ingredientes que a pessoa não gosta', () => {
  const disliked = ['tofu', 'tilapia', 'pescada', 'salmao', 'atum-agua', 'alho', 'cebola', 'tomate'];
  const p = prefs({ disliked_ingredients: disliked, liked_ingredients: ['batata', 'cenoura'] });
  const dislikedIn = (r: (typeof recipes)[number]) => requiredIngs(r).filter((i) => disliked.includes(i.id)).length;

  it('receitas sem nenhum deles vêm antes de todas as que levam algum', () => {
    const { items } = recommend(recipes, p, ingredients);
    const counts = items.map((e) => dislikedIn(e.recipe));
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
    expect(counts[0]).toBe(0);
  });

  it('receita que leva um deles não ganha pontos nesse critério e avisa qual é', () => {
    const r = recipes.find((x) => x.ingredient_ids.includes('tofu') && requiredIngs(x).some((i) => i.id === 'tofu'))!;
    const e = evaluateRecipe(r, p, ingredients);
    expect(e.criteria.find((c) => c.id === 'nao_gosta')!.points).toBe(0);
    expect(e.warnings.some((w) => w.includes('tofu'))).toBe(true);
  });

  it('com muitas receitas sem esses ingredientes, as 8 primeiras sugestões não levam nenhum', () => {
    const { items } = recommend(recipes, p, ingredients, { limit: 8 });
    for (const e of items) expect(dislikedIn(e.recipe)).toBe(0);
  });
});
