'use server';
import { updateTag, revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { CATALOG_TAG } from '@/lib/catalog';
import { deriveCategories } from '@/lib/domain/categories';
import { METHODS, OCCASIONS } from '@/lib/domain/labels';
import { computeNutrition } from '@/lib/domain/nutrition';
import { normalize } from '@/lib/domain/text';
import { toGrams } from '@/lib/domain/units';
import { integrations } from '@/lib/env';
import { syncPreapprovalById } from '@/lib/payments/sync';
import { createClient, createServiceClient } from '@/lib/supabase/server';

export interface AdminState { error?: string; success?: string }

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
const num = (v: FormDataEntryValue | null) => {
  const s = String(v ?? '').trim().replace(',', '.');
  return s === '' ? null : Number(s);
};

function slugify(s: string) {
  return normalize(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
}

const recipeSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z.string().regex(/^[a-z0-9-]{3,80}$/, 'Slug inválido (use letras minúsculas, números e hífen).'),
  description: z.string().trim().min(10).max(400),
  servings: z.number().int().min(1).max(24),
  prep_minutes: z.number().int().min(0).max(600),
  cook_minutes: z.number().int().min(0).max(600),
  rest_minutes: z.number().int().min(0).max(2880),
  difficulty: z.enum(['facil', 'media', 'dificil']),
  taste: z.enum(['doce', 'salgado']),
  complexity: z.enum(['simples', 'elaboradas']),
  cover_tone: z.enum(['verde', 'limao', 'terra', 'tomate', 'cacau', 'creme', 'frutas']),
  occasions: z.array(z.enum(OCCASIONS.map((o) => o.id) as [string, ...string[]])).min(1, 'Escolha ao menos uma ocasião.'),
  methods: z.array(z.enum(METHODS.map((o) => o.id) as [string, ...string[]])).min(1, 'Escolha ao menos um modo de preparo.'),
  utensils: z.array(z.string().max(60)).min(1, 'Informe os utensílios.'),
  to_taste: z.array(z.string().max(60)),
  is_free: z.boolean(),
  featured: z.boolean(),
  status: z.enum(['draft', 'published']),
  image_alt: z.string().max(200).nullable(),
  image_credit: z.string().max(200).nullable(),
});

const lineSchema = z.object({
  ingredient_id: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  note: z.string().max(120).nullable(),
  optional: z.boolean(),
  group_name: z.string().max(60).nullable(),
});

/**
 * Salva receita completa: dados, ingredientes (gramas calculadas pelas unidades do ingrediente),
 * passos, detalhes, categorias (derivadas pelas mesmas regras do seed) e imagem.
 */
export async function saveRecipe(_: AdminState, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const db = await createClient();
  const id = String(form.get('id') ?? '') || null;
  const title = String(form.get('title') ?? '');
  const parsed = recipeSchema.safeParse({
    title,
    slug: String(form.get('slug') ?? '').trim() || slugify(title),
    description: form.get('description'),
    servings: num(form.get('servings')),
    prep_minutes: num(form.get('prep_minutes')) ?? 0,
    cook_minutes: num(form.get('cook_minutes')) ?? 0,
    rest_minutes: num(form.get('rest_minutes')) ?? 0,
    difficulty: form.get('difficulty'),
    taste: form.get('taste'),
    complexity: form.get('complexity'),
    cover_tone: form.get('cover_tone'),
    occasions: form.getAll('occasions').map(String),
    methods: form.getAll('methods').map(String),
    utensils: lines(form.get('utensils')),
    to_taste: lines(form.get('to_taste')),
    is_free: form.get('is_free') === 'on',
    featured: form.get('featured') === 'on',
    status: form.get('status'),
    image_alt: String(form.get('image_alt') ?? '').trim() || null,
    image_credit: String(form.get('image_credit') ?? '').trim() || null,
  });
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)[0] };
  const r = parsed.data;

  // Ingredientes
  let rawLines: unknown;
  try {
    rawLines = JSON.parse(String(form.get('lines') ?? '[]'));
  } catch {
    return { error: 'Lista de ingredientes inválida.' };
  }
  const ls = z.array(lineSchema).min(1, 'Adicione ingredientes.').safeParse(rawLines);
  if (!ls.success) return { error: `Ingredientes: ${ls.error.issues[0].message}` };
  const { data: ingRows } = await db.from('ingredients').select('id, name, unit_grams, kcal, protein_g, carbs_g, fat_g, fiber_g, price_per_kg, diet_flags').in('id', [...new Set(ls.data.map((l) => l.ingredient_id))]);
  const ingMap = new Map((ingRows ?? []).map((i) => [i.id, i]));
  const built = [];
  for (const [i, l] of ls.data.entries()) {
    const ing = ingMap.get(l.ingredient_id);
    if (!ing) return { error: `Ingrediente desconhecido: ${l.ingredient_id}` };
    const grams = toGrams(l.quantity, l.unit, (ing.unit_grams ?? {}) as Record<string, number>);
    if (grams == null) return { error: `A unidade "${l.unit}" não está cadastrada para ${ing.name}. Cadastre o peso dela em Ingredientes ou use gramas.` };
    built.push({ ...l, position: i + 1, grams: Math.round(grams * 100) / 100 });
  }

  const steps = lines(form.get('steps')).map((text, i) => {
    const m = text.match(/\[(\d+)\s*min\]\s*$/i);
    return { position: i + 1, text: m ? text.replace(m[0], '').trim() : text, timer_seconds: m ? Number(m[1]) * 60 : null };
  });
  if (!steps.length) return { error: 'Adicione o modo de preparo.' };
  const tips = lines(form.get('tips'));
  const substitutions = lines(form.get('substitutions')).map((s) => {
    const [from, rest = ''] = s.split('=>').map((x) => x.trim());
    const [to, note] = rest.split('|').map((x) => x.trim());
    return { from, to: to ?? '', ...(note ? { note } : {}) };
  }).filter((s) => s.from && s.to);
  const storage = String(form.get('storage') ?? '').trim();
  const shelfLife = String(form.get('shelf_life') ?? '').trim();
  if (!storage || !shelfLife) return { error: 'Informe armazenamento e validade.' };

  // Imagem (opcional)
  let image_url: string | null | undefined = undefined;
  const file = form.get('image');
  if (file instanceof File && file.size > 0) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return { error: 'Use imagem JPG, PNG ou WebP.' };
    if (file.size > 4 * 1024 * 1024) return { error: 'A imagem deve ter até 4 MB.' };
    const path = `${r.slug}-${Date.now()}.${file.type.split('/')[1]}`;
    const up = await db.storage.from('recipe-images').upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) return { error: `Falha ao enviar imagem: ${up.error.message}` };
    image_url = db.storage.from('recipe-images').getPublicUrl(path).data.publicUrl;
  }
  if (form.get('remove_image') === 'on') image_url = null;
  // Sem imagem não há crédito a exibir
  if (image_url === null) r.image_credit = null;

  const row = { ...r, ...(image_url !== undefined ? { image_url } : {}) };
  const saved = id
    ? await db.from('recipes').update(row).eq('id', id).select('id').single()
    : await db.from('recipes').insert(row).select('id').single();
  if (saved.error || !saved.data) return { error: saved.error?.code === '23505' ? 'Já existe uma receita com este slug.' : `Erro ao salvar: ${saved.error?.message}` };
  const rid = saved.data.id;

  const nutrition = computeNutrition(
    built.map((l) => {
      const ing = ingMap.get(l.ingredient_id)!;
      return { grams: l.grams, optional: l.optional, ingredient: { kcal: ing.kcal == null ? null : Number(ing.kcal), protein_g: Number(ing.protein_g ?? 0), carbs_g: Number(ing.carbs_g ?? 0), fat_g: Number(ing.fat_g ?? 0), fiber_g: ing.fiber_g == null ? null : Number(ing.fiber_g), price_per_kg: ing.price_per_kg == null ? null : Number(ing.price_per_kg) } };
    }),
    r.servings,
  );
  const categories = deriveCategories({
    occasions: r.occasions,
    totalMinutes: r.prep_minutes + r.cook_minutes + r.rest_minutes,
    requiredFlags: built.filter((l) => !l.optional).flatMap((l) => ingMap.get(l.ingredient_id)!.diet_flags ?? []),
    nutrition,
  });

  const ops = await Promise.all([
    db.from('recipe_ingredients').delete().eq('recipe_id', rid),
    db.from('recipe_steps').delete().eq('recipe_id', rid),
    db.from('recipe_categories').delete().eq('recipe_id', rid),
  ]);
  if (ops.some((o) => o.error)) return { error: 'Erro ao atualizar ingredientes/passos.' };
  const ins = await Promise.all([
    db.from('recipe_ingredients').insert(built.map((l) => ({ recipe_id: rid, ...l }))),
    db.from('recipe_steps').insert(steps.map((s) => ({ recipe_id: rid, ...s }))),
    db.from('recipe_categories').insert(categories.map((c) => ({ recipe_id: rid, category_id: c }))),
    db.from('recipe_details').upsert({ recipe_id: rid, tips, substitutions, storage, shelf_life: shelfLife }, { onConflict: 'recipe_id' }),
  ]);
  const err = ins.find((o) => o.error);
  if (err) return { error: `Erro ao salvar detalhes: ${err.error!.message}` };

  updateTag(CATALOG_TAG);
  revalidatePath('/admin/receitas');
  if (!id) redirect(`/admin/receitas/${rid}?salvo=1`);
  return { success: `Receita salva.${nutrition.complete ? '' : ' Atenção: nutrição incompleta (algum ingrediente sem dados).'}` };
}

export async function setRecipeStatus(id: string, status: 'draft' | 'published') {
  await requireAdmin();
  const db = await createClient();
  await db.from('recipes').update({ status }).eq('id', id);
  updateTag(CATALOG_TAG);
}

export async function deleteRecipe(id: string) {
  await requireAdmin();
  const db = await createClient();
  const { error } = await db.from('recipes').delete().eq('id', id);
  if (error) return { error: error.message };
  updateTag(CATALOG_TAG);
  redirect('/admin/receitas');
}

export async function saveIngredient(_: AdminState, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const db = await createClient();
  const isNew = form.get('new') === '1';
  let unitGrams: Record<string, number>;
  try {
    unitGrams = JSON.parse(String(form.get('unit_grams') || '{}'));
    if (typeof unitGrams !== 'object' || Object.values(unitGrams).some((v) => typeof v !== 'number' || !(v > 0))) throw new Error();
  } catch {
    return { error: 'Unidades: use JSON como {"un": 50, "colher_sopa": 15}.' };
  }
  const parsed = z
    .object({
      id: z.string().regex(/^[a-z0-9-]{2,60}$/),
      name: z.string().trim().min(2).max(80),
      shopping_section: z.string().min(2),
      source: z.enum(['taco', 'usda', 'rotulo']),
      source_ref: z.string().trim().min(1).max(120),
      kcal: z.number().min(0).max(900).nullable(),
      protein_g: z.number().min(0).max(100).nullable(),
      carbs_g: z.number().min(0).max(100).nullable(),
      fat_g: z.number().min(0).max(100).nullable(),
      fiber_g: z.number().min(0).max(100).nullable(),
      price_per_kg: z.number().min(0).max(5000).nullable(),
      allergens: z.array(z.string()),
      diet_flags: z.array(z.string()),
      aliases: z.array(z.string()),
    })
    .safeParse({
      id: String(form.get('id') ?? '').trim(),
      name: form.get('name'),
      shopping_section: form.get('shopping_section'),
      source: form.get('source'),
      source_ref: form.get('source_ref'),
      kcal: num(form.get('kcal')),
      protein_g: num(form.get('protein_g')),
      carbs_g: num(form.get('carbs_g')),
      fat_g: num(form.get('fat_g')),
      fiber_g: num(form.get('fiber_g')),
      price_per_kg: num(form.get('price_per_kg')),
      allergens: form.getAll('allergens').map(String),
      diet_flags: String(form.get('diet_flags') ?? '').split(',').map((s) => s.trim()).filter(Boolean),
      aliases: String(form.get('aliases') ?? '').split(',').map((s) => s.trim()).filter(Boolean),
    });
  if (!parsed.success) return { error: `${parsed.error.issues[0].path.join('.')}: ${parsed.error.issues[0].message}` };
  const row = { ...parsed.data, unit_grams: unitGrams, ...(parsed.data.price_per_kg != null ? { price_updated_at: new Date().toISOString().slice(0, 10) } : {}) };
  const res = isNew ? await db.from('ingredients').insert(row) : await db.from('ingredients').update(row).eq('id', row.id);
  if (res.error) return { error: res.error.code === '23505' ? 'Já existe ingrediente com esse id.' : res.error.message };
  updateTag(CATALOG_TAG);
  revalidatePath('/admin/ingredientes');
  return { success: 'Ingrediente salvo. A nutrição e o custo das receitas foram recalculados.' };
}

export async function saveCategory(_: AdminState, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const db = await createClient();
  const parsed = z.object({ id: z.string().regex(/^[a-z0-9-]{2,40}$/), name: z.string().trim().min(2).max(60), description: z.string().trim().max(200), sort: z.number().int() }).safeParse({
    id: String(form.get('id') ?? '').trim(),
    name: form.get('name'),
    description: form.get('description') ?? '',
    sort: num(form.get('sort')) ?? 0,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { error } = await db.from('categories').upsert(parsed.data, { onConflict: 'id' });
  if (error) return { error: error.message };
  updateTag(CATALOG_TAG);
  revalidatePath('/admin/categorias');
  return { success: 'Categoria salva.' };
}

export async function savePlan(_: AdminState, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const db = await createClient();
  const parsed = z
    .object({ id: z.string().regex(/^[a-z0-9-]{2,30}$/), name: z.string().trim().min(2).max(40), description: z.string().trim().max(200), price_cents: z.number().int().min(100), interval_months: z.number().int().min(1).max(12), features: z.array(z.string()), highlight: z.boolean(), active: z.boolean(), sort: z.number().int() })
    .safeParse({
      id: String(form.get('id') ?? '').trim(),
      name: form.get('name'),
      description: form.get('description') ?? '',
      price_cents: Math.round((num(form.get('price')) ?? 0) * 100),
      interval_months: num(form.get('interval_months')),
      features: lines(form.get('features')),
      highlight: form.get('highlight') === 'on',
      active: form.get('active') === 'on',
      sort: num(form.get('sort')) ?? 0,
    });
  if (!parsed.success) return { error: `${parsed.error.issues[0].path.join('.')}: ${parsed.error.issues[0].message}` };
  const { error } = await db.from('plans').upsert(parsed.data, { onConflict: 'id' });
  if (error) return { error: error.message };
  updateTag(CATALOG_TAG);
  revalidatePath('/admin/planos');
  return { success: 'Plano salvo. Novos valores valem para novas assinaturas; assinaturas existentes mantêm o valor contratado no Mercado Pago.' };
}

export async function saveHomeContent(_: AdminState, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const db = await createClient();
  const featuredSlugs = form.getAll('featured').map(String).slice(0, 12);
  const announcement = String(form.get('announcement') ?? '').trim().slice(0, 200) || null;
  const { error } = await db.from('site_content').upsert({ key: 'home', value: { featuredSlugs, announcement } }, { onConflict: 'key' });
  if (error) return { error: error.message };
  updateTag(CATALOG_TAG);
  return { success: 'Destaques atualizados.' };
}

export async function setUserRole(userId: string, role: 'user' | 'admin') {
  const me = await requireAdmin();
  if (userId === me.id && role !== 'admin') return { error: 'Você não pode remover o seu próprio acesso de administrador.' };
  // Coluna "role" não é editável pelo cliente (grant de coluna); usa service role após checar admin
  const { error } = await createServiceClient().from('profiles').update({ role }).eq('id', userId);
  revalidatePath('/admin/usuarios');
  return error ? { error: error.message } : { ok: true };
}

export async function resyncSubscription(providerId: string) {
  await requireAdmin();
  if (!integrations.payments) return { error: 'Pagamentos não configurados.' };
  try {
    const r = await syncPreapprovalById(providerId);
    revalidatePath('/admin/assinaturas');
    return { ok: true, status: r.status };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Falha ao consultar o Mercado Pago.' };
  }
}

export async function deleteRating(userId: string, recipeId: string) {
  await requireAdmin();
  const db = await createClient();
  await db.from('ratings').delete().eq('user_id', userId).eq('recipe_id', recipeId);
  revalidatePath('/admin/avaliacoes');
}

/** Usado pelo painel: mantém status coerentes (expira períodos vencidos). */
export async function runExpire() {
  await requireAdmin();
  await createServiceClient().rpc('expire_subscriptions');
}
