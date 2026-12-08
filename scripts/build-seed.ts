/**
 * Gera supabase/seed.sql a partir do conteúdo versionado:
 *   - data/taco/taco_composicao.csv (TACO 4ª ed.)
 *   - content/ingredients.ts
 *   - content/recipes/*.ts
 *
 * Valida o conteúdo e falha (exit 1) se encontrar qualquer problema.
 * Uso: npm run seed:build
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { INGREDIENTS } from '../content/ingredients';
import { RECIPES } from '../content/recipes';
import type { IngredientDef, RecipeDef } from '../content/types';
import { computeNutrition, type IngredientNutrients } from '../src/lib/domain/nutrition';
import { toGrams } from '../src/lib/domain/units';
import { CATEGORY_DEFS } from '../src/lib/domain/labels';
import { deriveCategories } from '../src/lib/domain/categories';

const ROOT = join(__dirname, '..');
const errors: string[] = [];
const warnings: string[] = [];

// ------------------------------------------------------------------ TACO
function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [header, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

const taco = new Map<number, Record<string, string>>();
for (const r of parseCsv(readFileSync(join(ROOT, 'data/taco/taco_composicao.csv'), 'utf8'))) {
  taco.set(Number(r.numero_alimento), r);
}

const num = (s: string | undefined): number | null => (s === undefined || s.trim() === '' ? null : Number(s));
const r2 = (n: number | null) => (n == null ? null : Math.round(n * 100) / 100);

interface ResolvedIngredient extends IngredientNutrients {
  def: IngredientDef;
  source: 'taco' | 'usda' | 'rotulo';
  sourceRef: string;
}

function resolve(def: IngredientDef): ResolvedIngredient {
  if (def.taco != null) {
    const row = taco.get(def.taco);
    if (!row) {
      errors.push(`Ingrediente ${def.id}: TACO #${def.taco} não existe.`);
      return { def, source: 'taco', sourceRef: '', kcal: null, protein_g: null, carbs_g: null, fat_g: null, fiber_g: null, price_per_kg: def.price };
    }
    const kcal = num(row.energia_kcal);
    if (kcal == null) warnings.push(`Ingrediente ${def.id}: TACO #${def.taco} sem energia — receitas que o usam ficam sem cálculo.`);
    const zeroIfMissing = (v: string) => (kcal == null ? null : num(v) ?? 0);
    const fiberRaw = num(row.fibra_g);
    return {
      def,
      source: 'taco',
      sourceRef: `TACO 4ª ed. #${def.taco} — ${row.descricao}`,
      kcal: r2(kcal),
      protein_g: r2(zeroIfMissing(row.proteina_g)),
      carbs_g: r2(zeroIfMissing(row.carboidrato_g)),
      fat_g: r2(zeroIfMissing(row.lipideos_g)),
      fiber_g: r2(fiberRaw ?? (def.noFiber ? 0 : null)),
      price_per_kg: def.price,
    };
  }
  if (def.manual) {
    const m = def.manual;
    return { def, source: m.source, sourceRef: m.ref, kcal: m.kcal, protein_g: m.p, carbs_g: m.c, fat_g: m.f, fiber_g: m.fiber, price_per_kg: def.price };
  }
  errors.push(`Ingrediente ${def.id}: sem fonte nutricional (taco ou manual).`);
  return { def, source: 'rotulo', sourceRef: '', kcal: null, protein_g: null, carbs_g: null, fat_g: null, fiber_g: null, price_per_kg: def.price };
}

const ingredients = new Map<string, ResolvedIngredient>();
for (const def of INGREDIENTS) {
  if (ingredients.has(def.id)) errors.push(`Ingrediente duplicado: ${def.id}`);
  ingredients.set(def.id, resolve(def));
}

// ------------------------------------------------------------------ Receitas
interface BuiltLine { ingredientId: string; quantity: number; unit: string; grams: number; note: string | null; optional: boolean; group: string | null }
interface BuiltRecipe { def: RecipeDef; id: string; lines: BuiltLine[]; categories: string[]; nutrition: ReturnType<typeof computeNutrition> }

function uuidFrom(seed: string): string {
  const h = createHash('md5').update(seed).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const slugs = new Set<string>();
const built: BuiltRecipe[] = [];

for (const def of RECIPES) {
  const where = `Receita ${def.slug}`;
  if (slugs.has(def.slug)) errors.push(`${where}: slug duplicado.`);
  slugs.add(def.slug);
  if (!/^[a-z0-9-]+$/.test(def.slug)) errors.push(`${where}: slug inválido.`);
  if (def.steps.length === 0) errors.push(`${where}: sem modo de preparo.`);
  if (def.utensils.length === 0) errors.push(`${where}: sem utensílios.`);
  if (def.ingredients.length === 0) errors.push(`${where}: sem ingredientes.`);
  if (!def.storage.trim() || !def.shelfLife.trim()) errors.push(`${where}: sem armazenamento/validade.`);
  if (def.tips.length === 0) errors.push(`${where}: sem dicas.`);
  if (def.substitutions.length === 0) errors.push(`${where}: sem substituições.`);
  if (def.occasions.length === 0 || def.methods.length === 0) errors.push(`${where}: sem ocasião ou método.`);
  if (def.servings < 1) errors.push(`${where}: porções inválidas.`);

  const lines: BuiltLine[] = [];
  for (const line of def.ingredients) {
    const [ingredientId, quantity, unit, note, opts] = line;
    const ing = ingredients.get(ingredientId);
    if (!ing) { errors.push(`${where}: ingrediente desconhecido "${ingredientId}".`); continue; }
    if (!(quantity > 0)) errors.push(`${where}: quantidade inválida para ${ingredientId}.`);
    const grams = toGrams(quantity, unit, (ing.def.units ?? {}) as Record<string, number>);
    if (grams == null) { errors.push(`${where}: unidade "${unit}" não definida para ${ingredientId}.`); continue; }
    lines.push({ ingredientId, quantity, unit, grams: Math.round(grams * 100) / 100, note: note || null, optional: !!opts?.optional, group: opts?.group ?? null });
  }

  const nutrition = computeNutrition(
    lines.map((l) => ({ grams: l.grams, optional: l.optional, ingredient: ingredients.get(l.ingredientId)! })),
    def.servings,
  );
  if (!nutrition.complete) warnings.push(`${where}: nutrição incompleta.`);

  // Categorias derivadas por regras explícitas (src/lib/domain/categories.ts)
  const required = lines.filter((l) => !l.optional).map((l) => ingredients.get(l.ingredientId)!.def);
  const cats = new Set(deriveCategories({ occasions: def.occasions, totalMinutes: def.prep + def.cook + (def.rest ?? 0), requiredFlags: required.flatMap((d) => d.flags ?? []), nutrition }));

  built.push({ def, id: uuidFrom(`recipe:${def.slug}`), lines, categories: [...cats], nutrition });
}

if (built.length < 100) warnings.push(`Catálogo com ${built.length} receitas (meta: 100).`);

// ------------------------------------------------------------------ SQL
const q = (v: string | null | undefined) => (v == null ? 'null' : `'${v.replace(/'/g, "''")}'`);
const n = (v: number | null | undefined) => (v == null ? 'null' : String(v));
const arr = (xs: readonly string[] | undefined) => (xs && xs.length ? `array[${xs.map(q).join(', ')}]::text[]` : `'{}'::text[]`);
const json = (v: unknown) => `${q(JSON.stringify(v))}::jsonb`;

// Imagens ilustrativas versionadas em public/fotos/receitas/<slug>.webp (geradas por IA; ver README)
const AI_CREDIT = 'Imagem ilustrativa gerada por IA. O prato preparado pode ter aparência diferente.';
function imageCols(d: RecipeDef): string[] {
  const file = `fotos/receitas/${d.slug}.webp`;
  if (!existsSync(join(ROOT, 'public', file))) return ['null', 'null', 'null'];
  return [q(`/${file}`), q(`${d.title} (ilustração)`), q(AI_CREDIT)];
}

const out: string[] = [];
out.push('-- Gerado por scripts/build-seed.ts — não edite à mão. Rode `npm run seed:build`.');
out.push(`-- ${INGREDIENTS.length} ingredientes, ${built.length} receitas.`);
out.push('begin;');

out.push('\n-- Categorias');
CATEGORY_DEFS.forEach((c, i) => {
  out.push(`insert into public.categories (id, name, description, sort) values (${q(c.id)}, ${q(c.name)}, ${q(c.description)}, ${i}) on conflict (id) do update set name = excluded.name, description = excluded.description, sort = excluded.sort;`);
});

out.push('\n-- Planos (valores iniciais; editáveis no painel administrativo)');
out.push(`insert into public.plans (id, name, description, price_cents, interval_months, features, highlight, sort) values
  ('mensal', 'Mensal', 'Flexibilidade para começar.', 2990, 1, array['Acesso a todas as receitas', 'Recomendações personalizadas', 'Filtros avançados e comparador', 'Favoritos, histórico e avaliações', 'Planejador semanal e lista de compras', 'Assistente de receitas'], false, 1),
  ('anual', 'Anual', 'O melhor custo: 12 meses pelo preço de 8.', 23900, 12, array['Tudo do plano mensal', 'Economia de 33% em relação ao mensal', 'Preço garantido por 12 meses'], true, 0)
on conflict (id) do nothing;`);

out.push('\n-- Ingredientes');
for (const r of ingredients.values()) {
  const d = r.def;
  out.push(
    `insert into public.ingredients (id, name, plural, shopping_section, source, source_ref, kcal, protein_g, carbs_g, fat_g, fiber_g, unit_grams, price_per_kg, price_updated_at, allergens, diet_flags, aliases) values (` +
      [q(d.id), q(d.name), q(d.plural ?? null), q(d.section), q(r.source), q(r.sourceRef), n(r.kcal), n(r.protein_g), n(r.carbs_g), n(r.fat_g), n(r.fiber_g), json(d.units ?? {}), n(d.price), `'2026-12-01'`, arr(d.allergens), arr(d.flags), arr(d.aliases)].join(', ') +
      `) on conflict (id) do update set name = excluded.name, plural = excluded.plural, shopping_section = excluded.shopping_section, source = excluded.source, source_ref = excluded.source_ref, kcal = excluded.kcal, protein_g = excluded.protein_g, carbs_g = excluded.carbs_g, fat_g = excluded.fat_g, fiber_g = excluded.fiber_g, unit_grams = excluded.unit_grams, allergens = excluded.allergens, diet_flags = excluded.diet_flags, aliases = excluded.aliases;`,
  );
}

out.push('\n-- Receitas');
for (const b of built) {
  const d = b.def;
  out.push(`\n-- ${d.title}`);
  out.push(`delete from public.recipes where slug = ${q(d.slug)} and id <> ${q(b.id)};`);
  out.push(
    `insert into public.recipes (id, slug, title, description, cover_tone, servings, prep_minutes, cook_minutes, rest_minutes, difficulty, occasions, methods, taste, complexity, utensils, to_taste, is_free, featured, status, image_url, image_alt, image_credit) values (` +
      [q(b.id), q(d.slug), q(d.title), q(d.description), q(d.tone ?? 'verde'), n(d.servings), n(d.prep), n(d.cook), n(d.rest ?? 0), q(d.difficulty), arr(d.occasions), arr(d.methods), q(d.taste), q(d.complexity ?? 'simples'), arr(d.utensils), arr(d.toTaste), String(!!d.free), String(!!d.featured), `'published'`, ...imageCols(d)].join(', ') +
      // Imagem: não sobrescreve uma imagem já enviada pelo admin
      `) on conflict (id) do update set image_credit = case when public.recipes.image_url is null then excluded.image_credit else public.recipes.image_credit end, image_alt = case when public.recipes.image_url is null then excluded.image_alt else public.recipes.image_alt end, image_url = coalesce(public.recipes.image_url, excluded.image_url), slug = excluded.slug, title = excluded.title, description = excluded.description, cover_tone = excluded.cover_tone, servings = excluded.servings, prep_minutes = excluded.prep_minutes, cook_minutes = excluded.cook_minutes, rest_minutes = excluded.rest_minutes, difficulty = excluded.difficulty, occasions = excluded.occasions, methods = excluded.methods, taste = excluded.taste, complexity = excluded.complexity, utensils = excluded.utensils, to_taste = excluded.to_taste, is_free = excluded.is_free;`,
  );
  out.push(`delete from public.recipe_ingredients where recipe_id = ${q(b.id)};`);
  b.lines.forEach((l, i) => {
    out.push(`insert into public.recipe_ingredients (recipe_id, ingredient_id, position, quantity, unit, grams, note, optional, group_name) values (${q(b.id)}, ${q(l.ingredientId)}, ${i}, ${n(l.quantity)}, ${q(l.unit)}, ${n(l.grams)}, ${q(l.note)}, ${l.optional}, ${q(l.group)});`);
  });
  out.push(`delete from public.recipe_steps where recipe_id = ${q(b.id)};`);
  d.steps.forEach((s, i) => {
    const [text, timer] = typeof s === 'string' ? [s, null] : s;
    out.push(`insert into public.recipe_steps (recipe_id, position, text, timer_seconds) values (${q(b.id)}, ${i}, ${q(text)}, ${n(timer)});`);
  });
  out.push(
    `insert into public.recipe_details (recipe_id, tips, substitutions, storage, shelf_life) values (${q(b.id)}, ${arr(d.tips)}, ${json(d.substitutions)}, ${q(d.storage)}, ${q(d.shelfLife)}) on conflict (recipe_id) do update set tips = excluded.tips, substitutions = excluded.substitutions, storage = excluded.storage, shelf_life = excluded.shelf_life;`,
  );
  out.push(`delete from public.recipe_categories where recipe_id = ${q(b.id)};`);
  for (const c of b.categories) out.push(`insert into public.recipe_categories (recipe_id, category_id) values (${q(b.id)}, ${q(c)});`);
}

out.push('\n-- Conteúdo editável da home');
out.push(`insert into public.site_content (key, value) values ('home', ${json({ featuredSlugs: built.filter((b) => b.def.featured).map((b) => b.def.slug), announcement: null })}) on conflict (key) do nothing;`);
out.push('commit;');

// ------------------------------------------------------------------ Relatório
for (const w of warnings) console.warn('aviso:', w);
if (errors.length) {
  for (const e of errors) console.error('erro:', e);
  console.error(`\n${errors.length} erro(s). Seed não gerado.`);
  process.exit(1);
}

writeFileSync(join(ROOT, 'supabase/seed.sql'), out.join('\n') + '\n');

const byCat: Record<string, number> = {};
for (const b of built) for (const c of b.categories) byCat[c] = (byCat[c] ?? 0) + 1;
const sources = { taco: 0, usda: 0, rotulo: 0 };
for (const r of ingredients.values()) sources[r.source]++;
console.log(`seed.sql gerado: ${built.length} receitas, ${ingredients.size} ingredientes.`);
console.log('Fontes dos ingredientes:', sources);
console.log('Receitas por categoria:', byCat);

if (process.argv.includes('--table')) {
  for (const b of built) {
    const x = b.nutrition;
    console.log(`${b.def.slug.padEnd(55)} ${String(x.kcal).padStart(6)} kcal  P ${String(x.protein_g).padStart(5)}  C ${String(x.carbs_g).padStart(5)}  G ${String(x.fat_g).padStart(5)}  F ${String(x.fiber_g).padStart(4)}  R$ ${x.cost.toFixed(2)}  [${b.categories.join(',')}]`);
  }
}
