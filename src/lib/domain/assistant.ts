// Interpretação de perguntas e busca no catálogo real.
// O assistente NUNCA calcula ou inventa valores: tudo o que exibe vem das receitas do banco.

import { evaluateRecipe, type Evaluation } from './recommend';
import { GENERIC_SUBSTITUTIONS, type GenericSubstitution } from './substitutions';
import { containsTerm, normalize } from './text';
import type { CatalogIngredient, CatalogRecipe, UserPreferences } from './types';

/** Ingredientes que quase todo mundo tem em casa: não contam como "faltando". */
export const PANTRY_STAPLES = new Set(['azeite', 'oleo', 'alho', 'cebola', 'limao', 'canela', 'oregano', 'paprica', 'cominho', 'curcuma', 'fermento']);

export interface ParsedQuery {
  ingredients: string[]; // ids de ingredientes citados como disponíveis/desejados
  missing: string[]; // ids citados como "não tenho"
  maxKcal?: number;
  minProtein?: number;
  maxCost?: number;
  maxMinutes?: number;
  occasion?: string;
  taste?: 'doce' | 'salgado';
  wantsSubstitution: boolean;
  pantryMode: boolean;
}

const OCCASION_WORDS: [RegExp, string][] = [
  [/cafe da manha|desjejum/, 'cafe_manha'],
  [/pre[- ]?treino|antes do treino/, 'pre_treino'],
  [/pos[- ]?treino|depois do treino/, 'pos_treino'],
  [/almoco/, 'almoco'],
  [/jantar|janta/, 'jantar'],
  [/sobremesa|docinho/, 'sobremesa'],
  [/marmita|congelar|semana toda/, 'marmita'],
  [/ceia/, 'ceia'],
  [/lanche|lanchinho/, 'cafe_tarde'],
  [/levar (para|pro|ao) trabalho|lancheira/, 'levar_trabalho'],
];

export function parseQuery(text: string, ingredients: CatalogIngredient[]): ParsedQuery {
  const t = normalize(text);
  const found = new Set<string>();
  const missing = new Set<string>();

  // Trechos "não tenho X" / "sem X" / "no lugar de X" / "substituir X"
  const missingChunks: string[] = [];
  for (const m of t.matchAll(/(?:nao tenho|sem|no lugar d[eoa]s?|substituir|substituo|trocar)\s+([a-z0-9 ,-]+?)(?:[.?!]|\bo que\b|\bque\b|\bpor\b|$)/g)) {
    missingChunks.push(m[1]);
  }

  // Termos de ingrediente mais longos primeiro ("farinha de trigo" antes de "farinha")
  const terms: { id: string; term: string }[] = [];
  for (const ing of ingredients) {
    for (const name of [ing.name, ...ing.aliases]) terms.push({ id: ing.id, term: normalize(name.replace(/\(.*?\)/g, '')) });
  }
  terms.sort((a, b) => b.term.length - a.term.length);
  let rest = t;
  for (const { id, term } of terms) {
    if (term.length < 3) continue;
    if (containsTerm(rest, term)) {
      const inMissing = missingChunks.some((c) => containsTerm(c, term));
      (inMissing ? missing : found).add(id);
      rest = rest.replace(new RegExp(`\\b${term}s?\\b`, 'g'), ' ');
    }
  }

  const q: ParsedQuery = {
    ingredients: [...found].filter((id) => !missing.has(id)),
    missing: [...missing],
    wantsSubstitution: /nao tenho|no lugar|substitu|trocar|alternativa para/.test(t),
    pantryMode: /tenho|em casa|sobrou|geladeira|despensa/.test(t) && !/nao tenho/.test(t.replace(/tenho .* nao tenho/, '')),
  };

  const kcal = t.match(/(?:ate|menos de|no maximo|abaixo de)\s*(\d{2,4})\s*(?:kcal|calorias|cal)\b/) ?? t.match(/(\d{2,4})\s*(?:kcal|calorias)/);
  if (kcal) q.maxKcal = Number(kcal[1]);
  const prot = t.match(/(?:pelo menos|minimo de|mais de|acima de)?\s*(\d{1,3})\s*g(?:ramas)?\s*de\s*proteina/);
  if (prot) q.minProtein = Number(prot[1]);
  else if (/proteic|muita proteina|rica em proteina|mais proteina/.test(t)) q.minProtein = 20;
  const cost = t.match(/(?:ate|menos de|no maximo)\s*r?\$?\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:reais|r\$)?/);
  if (cost && /real|reais|r\$|custo|gastar|barat/.test(t)) q.maxCost = Number(cost[1].replace(',', '.'));
  else if (/economic|barat|gastar pouco|em conta/.test(t)) q.maxCost = 5;
  const mins = t.match(/(\d{1,3})\s*min/);
  if (mins) q.maxMinutes = Number(mins[1]);
  else if (/rapid|pratic|pouco tempo|corrid|pressa/.test(t)) q.maxMinutes = 20;
  for (const [re, occ] of OCCASION_WORDS) if (re.test(t)) { q.occasion = occ; break; }
  if (/doce|sobremesa/.test(t)) q.taste = 'doce';
  else if (/salgad/.test(t)) q.taste = 'salgado';

  return q;
}

export interface PantryMatch {
  evaluation: Evaluation;
  have: string[];
  missing: string[];
  coverage: number; // 0–1, considerando só ingredientes não básicos
}

/** Receitas que usam o que a pessoa tem em casa, sempre respeitando alergias e restrições. */
export function matchPantry(
  available: string[],
  recipes: CatalogRecipe[],
  prefs: UserPreferences,
  ingredients: Map<string, CatalogIngredient>,
): PantryMatch[] {
  const have = new Set(available);
  const out: PantryMatch[] = [];
  for (const r of recipes) {
    const ev = evaluateRecipe(r, prefs, ingredients);
    if (!ev.allowed) continue;
    const req = [...new Set(r.lines.filter((l) => !l.optional).map((l) => l.ingredient_id))].filter((id) => !PANTRY_STAPLES.has(id));
    if (!req.length) continue;
    const h = req.filter((id) => have.has(id));
    if (!h.length) continue;
    const m = req.filter((id) => !have.has(id));
    out.push({
      evaluation: ev,
      have: h.map((id) => ingredients.get(id)!.name),
      missing: m.map((id) => ingredients.get(id)!.name),
      coverage: h.length / req.length,
    });
  }
  return out.sort((a, b) => b.coverage - a.coverage || a.missing.length - b.missing.length || b.have.length - a.have.length);
}

export function findSubstitutions(ids: string[], text: string): GenericSubstitution[] {
  const t = normalize(text);
  return GENERIC_SUBSTITUTIONS.filter((s) => s.matches.some((m) => ids.includes(m)) || containsTerm(t, s.ingredient));
}

export interface AssistantSearch {
  parsed: ParsedQuery;
  results: Evaluation[];
  pantry: PantryMatch[];
  substitutions: GenericSubstitution[];
  summary: string;
}

/** Busca determinística: interpreta a pergunta e consulta o catálogo. */
export function searchCatalog(
  text: string,
  recipes: CatalogRecipe[],
  prefs: UserPreferences,
  ingredients: Map<string, CatalogIngredient>,
): AssistantSearch {
  const list = [...ingredients.values()];
  const parsed = parseQuery(text, list);
  const substitutions = parsed.wantsSubstitution ? findSubstitutions(parsed.missing.length ? parsed.missing : parsed.ingredients, text) : [];

  let pantry: PantryMatch[] = [];
  let results: Evaluation[] = [];

  const constraintsOk = (r: CatalogRecipe) =>
    (parsed.maxKcal == null || (r.nutrition.complete && r.nutrition.kcal <= parsed.maxKcal)) &&
    (parsed.minProtein == null || r.nutrition.protein_g >= parsed.minProtein) &&
    (parsed.maxCost == null || (r.nutrition.costComplete && r.nutrition.cost <= parsed.maxCost)) &&
    (parsed.maxMinutes == null || r.active_minutes <= parsed.maxMinutes) &&
    (parsed.occasion == null || r.occasions.includes(parsed.occasion)) &&
    (parsed.taste == null || r.taste === parsed.taste) &&
    !r.lines.some((l) => !l.optional && parsed.missing.includes(l.ingredient_id));

  const pool = recipes.filter(constraintsOk);

  if (parsed.pantryMode && parsed.ingredients.length) {
    pantry = matchPantry(parsed.ingredients, pool, prefs, ingredients).slice(0, 6);
  } else {
    const withIngredients = parsed.ingredients.length
      ? pool.filter((r) => parsed.ingredients.every((id) => r.ingredient_ids.includes(id)))
      : pool;
    const base = withIngredients.length ? withIngredients : pool.filter((r) => parsed.ingredients.some((id) => r.ingredient_ids.includes(id)));
    results = base
      .map((r) => evaluateRecipe(r, prefs, ingredients, { occasion: parsed.occasion }))
      .filter((e) => e.allowed)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }

  const parts: string[] = [];
  if (parsed.ingredients.length) parts.push(`com ${parsed.ingredients.map((id) => ingredients.get(id)!.name.toLowerCase()).join(', ')}`);
  if (parsed.missing.length) parts.push(`sem ${parsed.missing.map((id) => ingredients.get(id)!.name.toLowerCase()).join(', ')}`);
  if (parsed.maxKcal) parts.push(`até ${parsed.maxKcal} kcal por porção`);
  if (parsed.minProtein) parts.push(`com pelo menos ${parsed.minProtein} g de proteína`);
  if (parsed.maxCost) parts.push(`até R$ ${parsed.maxCost.toFixed(2).replace('.', ',')} por porção`);
  if (parsed.maxMinutes) parts.push(`em até ${parsed.maxMinutes} minutos`);
  const n = pantry.length || results.length;
  const summary = n
    ? `Encontrei ${n} receita${n > 1 ? 's' : ''}${parts.length ? ' ' + parts.join(', ') : ''}, respeitando suas alergias e restrições.`
    : substitutions.length
      ? 'Encontrei substituições que funcionam para esse ingrediente.'
      : `Não encontrei receitas no catálogo${parts.length ? ' ' + parts.join(', ') : ''} que sejam seguras para o seu perfil. Tente afrouxar um dos critérios.`;

  return { parsed, results, pantry, substitutions, summary };
}
