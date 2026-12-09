// Motor de recomendação.
//
// 1) Bloqueios obrigatórios (a receita NUNCA aparece): alergias em ingredientes obrigatórios,
//    restrições alimentares e ingredientes que o usuário pediu para evitar.
// 2) Pontuação transparente: cada critério aplicável tem um peso máximo; a compatibilidade é
//    pontos obtidos ÷ pontos possíveis. Critérios sem preferência informada não entram na conta.

import { ALLERGENS, PORTIONS, RESTRICTIONS } from './labels';
import { containsTerm } from './text';
import type { CatalogIngredient, CatalogRecipe, UserPreferences } from './types';

export interface Criterion {
  id: string;
  label: string;
  points: number;
  max: number;
  detail: string;
}

export interface Evaluation {
  recipe: CatalogRecipe;
  allowed: boolean;
  blockers: string[];
  warnings: string[];
  criteria: Criterion[];
  score: number; // 0–100
  /** quantos ingredientes obrigatórios a pessoa marcou que não gosta (ordena antes da pontuação) */
  dislikedCount: number;
  /** custo por porção ajustado ao tamanho de porção preferido */
  costPerServing: number;
  portionFactor: number;
}

export interface EvaluateOptions {
  /** ocasião pedida no contexto (ex.: filtro "Café da manhã"); vira critério obrigatório de pontuação */
  occasion?: string;
  /** ids de receitas preparadas recentemente (para objetivos de variedade) */
  recentlyCooked?: Set<string>;
}

const allergenIds = new Set<string>(ALLERGENS.map((a) => a.id));

function ingredientMatchesText(ing: CatalogIngredient, text: string): boolean {
  return [ing.name, ...(ing.aliases ?? [])].some((n) => containsTerm(n, text) || containsTerm(text, n));
}

export function portionFactorOf(prefs: UserPreferences): number {
  return PORTIONS.find((p) => p.id === prefs.portion_size)?.factor ?? 1;
}

export function evaluateRecipe(
  recipe: CatalogRecipe,
  prefs: UserPreferences,
  ingredients: Map<string, CatalogIngredient>,
  opts: EvaluateOptions = {},
): Evaluation {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const required = recipe.lines.filter((l) => !l.optional).map((l) => ingredients.get(l.ingredient_id)!).filter(Boolean);
  const optional = recipe.lines.filter((l) => l.optional).map((l) => ingredients.get(l.ingredient_id)!).filter(Boolean);

  // ---------------- Alergias (obrigatório) ----------------
  const allergyCodes = prefs.allergies.filter((a) => allergenIds.has(a));
  const allergyTexts = prefs.allergies.filter((a) => !allergenIds.has(a));
  for (const code of allergyCodes) {
    const hits = required.filter((i) => i.allergens.includes(code));
    const label = ALLERGENS.find((a) => a.id === code)?.label ?? code;
    if (hits.length) blockers.push(`Contém ${hits.map((h) => h.name.toLowerCase()).join(', ')} (alergia: ${label.toLowerCase()}).`);
    const optHits = optional.filter((i) => i.allergens.includes(code));
    if (!hits.length && optHits.length)
      warnings.push(`Não use ${optHits.map((h) => h.name.toLowerCase()).join(', ')} (opcional): contém ${label.toLowerCase()}.`);
  }
  for (const text of allergyTexts) {
    const hits = required.filter((i) => ingredientMatchesText(i, text));
    if (hits.length) blockers.push(`Contém ${hits.map((h) => h.name.toLowerCase()).join(', ')} (alergia informada: ${text}).`);
    const optHits = optional.filter((i) => ingredientMatchesText(i, text));
    if (!hits.length && optHits.length) warnings.push(`Não use ${optHits.map((h) => h.name.toLowerCase()).join(', ')} (opcional): alergia informada.`);
  }

  // ---------------- Restrições (obrigatório) ----------------
  for (const rid of prefs.restrictions) {
    const r = RESTRICTIONS.find((x) => x.id === rid);
    if (!r) continue;
    const flags: readonly string[] = 'excludesFlags' in r ? r.excludesFlags : [];
    const alls: readonly string[] = 'excludesAllergens' in r ? r.excludesAllergens : [];
    const hits = required.filter((i) => i.diet_flags.some((f) => flags.includes(f)) || i.allergens.some((a) => alls.includes(a)));
    if (hits.length) blockers.push(`Não é ${r.label.toLowerCase()}: contém ${hits.map((h) => h.name.toLowerCase()).join(', ')}.`);
  }

  // ---------------- Ingredientes a evitar (obrigatório) ----------------
  const avoided = required.filter((i) => prefs.avoid_ingredients.includes(i.id) || prefs.custom_avoid.some((t) => ingredientMatchesText(i, t)));
  if (avoided.length) blockers.push(`Contém ${avoided.map((h) => h.name.toLowerCase()).join(', ')}, que você pediu para evitar.`);
  const avoidedOpt = optional.filter((i) => prefs.avoid_ingredients.includes(i.id) || prefs.custom_avoid.some((t) => ingredientMatchesText(i, t)));
  if (avoidedOpt.length) warnings.push(`Dispense ${avoidedOpt.map((h) => h.name.toLowerCase()).join(', ')} (opcional).`);

  // ---------------- Pontuação ----------------
  const criteria: Criterion[] = [];
  const portionFactor = portionFactorOf(prefs);
  const costPerServing = Math.round(recipe.nutrition.cost * portionFactor * 100) / 100;
  const all = [...required, ...optional];

  // Gosta
  const likedTerms = prefs.custom_liked;
  if (prefs.liked_ingredients.length || likedTerms.length) {
    const liked = all.filter((i) => prefs.liked_ingredients.includes(i.id) || likedTerms.some((t) => ingredientMatchesText(i, t)));
    const names = [...new Set(liked.map((i) => i.name.toLowerCase()))];
    const pts = Math.min(1, names.length / 2) * 25;
    criteria.push({
      id: 'gosta',
      label: 'Ingredientes que você gosta',
      points: pts,
      max: 25,
      detail: names.length ? `Tem ${names.join(', ')}.` : 'Nenhum dos ingredientes favoritos.',
    });
  }

  // Não gosta: pesa tanto quanto "gosta". Um ingrediente obrigatório que a pessoa não gosta zera o
  // critério (e a receita vai para depois de todas as que não levam nada disso, ver recommend()).
  const reqD = required.filter((i) => prefs.disliked_ingredients.includes(i.id));
  if (prefs.disliked_ingredients.length) {
    const optD = optional.filter((i) => prefs.disliked_ingredients.includes(i.id));
    const pts = reqD.length ? 0 : Math.max(15, 25 - optD.length * 5);
    criteria.push({
      id: 'nao_gosta',
      label: 'Sem ingredientes que você não gosta',
      points: pts,
      max: 25,
      detail: reqD.length || optD.length
        ? `Leva ${[...reqD, ...optD].map((i) => i.name.toLowerCase()).join(', ')}${optD.length && !reqD.length ? ' (opcional, pode tirar)' : ''}.`
        : 'Nenhum ingrediente que você não gosta.',
    });
    if (reqD.length) warnings.push(`Leva ${reqD.map((i) => i.name.toLowerCase()).join(', ')}, que você marcou que não gosta.`);
  }

  // Ocasião
  const wanted = opts.occasion ? [opts.occasion] : prefs.occasions;
  if (wanted.length) {
    const match = recipe.occasions.some((o) => wanted.includes(o));
    criteria.push({
      id: 'ocasiao',
      label: 'Ocasião',
      points: match ? 15 : 0,
      max: 15,
      detail: match ? 'Combina com o momento que você procura.' : 'Indicada para outros momentos do dia.',
    });
  }

  // Orçamento
  if (prefs.budget_max != null) {
    const b = prefs.budget_max;
    const pts = !recipe.nutrition.costComplete ? 0 : costPerServing <= b ? 15 : costPerServing <= b * 1.2 ? 7 : 0;
    criteria.push({
      id: 'orcamento',
      label: 'Orçamento por porção',
      points: pts,
      max: 15,
      detail: `Custo estimado de ${costPerServing.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} por porção (limite ${b.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}).`,
    });
  }

  // Tempo
  if (prefs.max_minutes) {
    const m = prefs.max_minutes;
    const t = recipe.active_minutes;
    const pts = t <= m ? 10 : t <= m * 1.5 ? 4 : 0;
    criteria.push({
      id: 'tempo',
      label: 'Tempo disponível',
      points: pts,
      max: 10,
      detail: `${t} min de preparo e cozimento${recipe.rest_minutes ? ` + ${recipe.rest_minutes} min de descanso` : ''} (você tem até ${m} min).`,
    });
  }

  // Método
  if (prefs.methods.length && !prefs.methods.includes('qualquer')) {
    const match = recipe.methods.some((x) => prefs.methods.includes(x));
    criteria.push({
      id: 'metodo',
      label: 'Forma de preparo',
      points: match ? 5 : 0,
      max: 5,
      detail: match ? 'Usa um método que você prefere.' : 'Usa um método diferente dos seus preferidos.',
    });
  }

  // Sabor
  if (prefs.taste !== 'ambos') {
    const match = recipe.taste === prefs.taste;
    criteria.push({ id: 'sabor', label: 'Doce ou salgado', points: match ? 5 : 0, max: 5, detail: match ? `É ${recipe.taste}, como você prefere.` : `É ${recipe.taste}.` });
  }

  // Complexidade
  if (prefs.complexity !== 'tanto_faz') {
    const match = recipe.complexity === prefs.complexity;
    criteria.push({
      id: 'complexidade',
      label: 'Simples ou elaborada',
      points: match ? 5 : 0,
      max: 5,
      detail: recipe.complexity === 'simples' ? 'Receita simples.' : 'Receita mais elaborada.',
    });
  }

  // Objetivo (critério nutricional/prático; sem promessas de resultado)
  const n = recipe.nutrition;
  const goal = prefs.goal;
  let goalPts = 0;
  let goalDetail = '';
  if (goal === 'proteina') {
    goalPts = n.protein_g >= 20 ? 5 : n.protein_g >= 12 ? 3 : 0;
    goalDetail = `${n.protein_g} g de proteína por porção.`;
  } else if (goal === 'economia') {
    goalPts = costPerServing <= 5 ? 5 : costPerServing <= 8 ? 3 : 0;
    goalDetail = `Custo estimado por porção: ${costPerServing.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.`;
  } else if (goal === 'praticidade') {
    goalPts = recipe.active_minutes <= 20 ? 5 : recipe.active_minutes <= 35 ? 3 : 0;
    goalDetail = `${recipe.active_minutes} min de preparo e cozimento.`;
  } else if (goal === 'diversificar' || goal === 'variedade') {
    const recent = opts.recentlyCooked?.has(recipe.id);
    goalPts = recent ? 0 : 5;
    goalDetail = recent ? 'Você preparou esta receita recentemente.' : 'Algo diferente do que você preparou nos últimos dias.';
  } else {
    // equilíbrio: proteína presente e fibras
    const fiberOk = n.fiberComplete ? n.fiber_g >= 3 : false;
    goalPts = (n.protein_g >= 10 ? 3 : 0) + (fiberOk ? 2 : 0);
    goalDetail = `${n.protein_g} g de proteína${n.fiberComplete ? ` e ${n.fiber_g} g de fibras` : ''} por porção.`;
  }
  criteria.push({ id: 'objetivo', label: 'Seu objetivo', points: goalPts, max: 5, detail: goalDetail });

  const max = criteria.reduce((s, c) => s + c.max, 0);
  const got = criteria.reduce((s, c) => s + c.points, 0);
  const score = max ? Math.round((got / max) * 100) : 0;

  return { recipe, allowed: blockers.length === 0, blockers, warnings, criteria, score, dislikedCount: reqD.length, costPerServing, portionFactor };
}

/** Ordem padrão: menos ingredientes que a pessoa não gosta primeiro, depois maior compatibilidade. */
export function byFit(a: Pick<Evaluation, 'dislikedCount' | 'score'>, b: Pick<Evaluation, 'dislikedCount' | 'score'>): number {
  return a.dislikedCount - b.dislikedCount || b.score - a.score;
}

/** Aviso curto para o card quando a receita leva algo que a pessoa não gosta. */
export function dislikeNote(e: Evaluation): string | undefined {
  return e.dislikedCount ? e.warnings.find((w) => w.endsWith('que você marcou que não gosta.')) : undefined;
}

export interface RecommendResult {
  items: Evaluation[];
  blockedCount: number;
  /** Quando não há boas correspondências: explicação dos critérios que mais pesaram. */
  explanation: string | null;
}

/**
 * Ordena receitas permitidas: primeiro as que não levam nenhum ingrediente que a pessoa não gosta
 * (depois as com 1, 2...), e dentro de cada grupo pela compatibilidade. Receitas bloqueadas nunca aparecem.
 * Se nenhuma passar de `goodScore`, devolve as melhores alternativas seguras com uma explicação.
 */
export function recommend(
  recipes: CatalogRecipe[],
  prefs: UserPreferences,
  ingredients: Map<string, CatalogIngredient>,
  opts: EvaluateOptions & { limit?: number; goodScore?: number } = {},
): RecommendResult {
  const evals = recipes.map((r) => evaluateRecipe(r, prefs, ingredients, opts));
  const allowed = evals.filter((e) => e.allowed);
  allowed.sort((a, b) => byFit(a, b) || a.recipe.active_minutes - b.recipe.active_minutes || a.recipe.title.localeCompare(b.recipe.title));
  const limit = opts.limit ?? allowed.length;
  const goodScore = opts.goodScore ?? 70;
  const items = allowed.slice(0, limit);

  let explanation: string | null = null;
  if (!allowed.length) {
    explanation = 'Nenhuma receita do catálogo é segura para as suas alergias e restrições com estes filtros. Revise os filtros ou fale com a gente para sugerir novas receitas.';
  } else if (prefs.disliked_ingredients.length && items.some((e) => e.dislikedCount > 0) && items.filter((e) => e.dislikedCount === 0).length < Math.min(6, items.length)) {
    const clean = allowed.filter((e) => e.dislikedCount === 0).length;
    explanation = `${clean === 0 ? 'Nenhuma receita' : clean === 1 ? 'Só 1 receita' : `Só ${clean} receitas`} do catálogo ${clean === 1 ? 'combina' : 'combinam'} com as suas restrições sem levar algum ingrediente que você marcou que não gosta. As outras sugestões levam o mínimo possível deles, e cada uma mostra qual é.`;
  } else if (items.length && items[0].score < goodScore) {
    // Quais critérios mais falharam entre as melhores opções
    const fails = new Map<string, { label: string; count: number }>();
    for (const e of items.slice(0, 10)) {
      for (const c of e.criteria) {
        if (c.points < c.max / 2) {
          const f = fails.get(c.id) ?? { label: c.label, count: 0 };
          f.count++;
          fails.set(c.id, f);
        }
      }
    }
    const top = [...fails.values()].sort((a, b) => b.count - a.count).slice(0, 2).map((f) => f.label.toLowerCase());
    explanation = `Não encontramos uma correspondência perfeita${top.length ? `: o que mais limita é ${top.join(' e ')}` : ''}. Estas são as alternativas mais próximas, todas seguras para as suas alergias e restrições.`;
  }

  return { items, blockedCount: evals.length - allowed.length, explanation };
}

/** Sorteia uma receita segura entre as mais compatíveis. */
export function surprise(
  recipes: CatalogRecipe[],
  prefs: UserPreferences,
  ingredients: Map<string, CatalogIngredient>,
  random: () => number = Math.random,
  opts: EvaluateOptions = {},
): Evaluation | null {
  const { items } = recommend(recipes, prefs, ingredients, opts);
  if (!items.length) return null;
  const pool = items.filter((e) => e.score >= 60);
  const candidates = pool.length >= 3 ? pool : items.slice(0, Math.max(3, Math.ceil(items.length / 4)));
  return candidates[Math.floor(random() * candidates.length)];
}
